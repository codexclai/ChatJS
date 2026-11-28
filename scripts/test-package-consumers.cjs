'use strict';

const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { gunzipSync } = require('node:zlib');
const { createRequire } = require('node:module');
const { includedFiles } = require('./build-module-archive.cjs');

const root = path.resolve(__dirname, '..');
const archivePath = path.join(root, 'dist', 'ChatJS.tar.gz');
const packageMetadata = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

function readCString(buffer, start, length) {
  const field = buffer.subarray(start, start + length);
  const terminator = field.indexOf(0);
  return field.subarray(0, terminator === -1 ? field.length : terminator).toString('utf8');
}

function readOctal(buffer, start, length) {
  const value = readCString(buffer, start, length).trim();
  return value === '' ? 0 : Number.parseInt(value, 8);
}

function readArchiveEntries(archive) {
  const tar = gunzipSync(archive);
  const entries = new Map();
  let offset = 0;

  while (offset + 512 <= tar.length) {
    const header = tar.subarray(offset, offset + 512);
    if (header.every((byte) => byte === 0)) {
      break;
    }

    const name = readCString(header, 0, 100);
    const prefix = readCString(header, 345, 155);
    const archiveName = prefix ? prefix + '/' + name : name;
    const size = readOctal(header, 124, 12);
    const type = header[156];
    const dataStart = offset + 512;
    const dataEnd = dataStart + size;

    if (dataEnd > tar.length) {
      throw new Error('Truncated tar entry: ' + archiveName);
    }

    if (type === 0 || type === 48) {
      if (entries.has(archiveName)) {
        throw new Error('Duplicate tar entry: ' + archiveName);
      }
      entries.set(archiveName, tar.subarray(dataStart, dataEnd));
    }

    offset = dataStart + Math.ceil(size / 512) * 512;
  }

  return entries;
}

function collectSourceModules(directory, relativeDirectory = 'src') {
  const modules = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    const relative = relativeDirectory + '/' + entry.name;
    if (entry.isDirectory()) {
      modules.push(...collectSourceModules(absolute, relative));
    } else if (entry.isFile() && /\\.(?:cjs|mjs)$/.test(entry.name)) {
      modules.push(relative);
    }
  }
  return modules;
}

function collectExportTargets(value, output = []) {
  if (typeof value === 'string' && value.startsWith('./')) {
    output.push(value.slice(2));
  } else if (value && typeof value === 'object') {
    for (const child of Object.values(value)) {
      collectExportTargets(child, output);
    }
  }
  return output;
}

function extractEntries(entries, destination) {
  for (const [archiveName, bytes] of entries) {
    if (!archiveName.startsWith('ChatJS/')) {
      throw new Error('Unexpected archive root: ' + archiveName);
    }
    const relative = archiveName.slice('ChatJS/'.length);
    const target = path.resolve(destination, relative);
    if (!relative || !target.startsWith(destination + path.sep)) {
      throw new Error('Unsafe archive path: ' + archiveName);
    }
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, bytes);
  }
}

function compileTypeScriptConsumers(configPath) {
  const ts = require('typescript');
  const configResult = ts.readConfigFile(configPath, ts.sys.readFile);

  if (configResult.error) {
    throw new Error(ts.flattenDiagnosticMessageText(configResult.error.messageText, '\\n'));
  }

  const parsed = ts.parseJsonConfigFileContent(
    configResult.config,
    ts.sys,
    path.dirname(configPath),
    undefined,
    configPath
  );

  if (parsed.errors.length > 0) {
    throw new Error(ts.formatDiagnosticsWithColorAndContext(parsed.errors, {
      getCanonicalFileName: (fileName) => fileName,
      getCurrentDirectory: ts.sys.getCurrentDirectory,
      getNewLine: () => ts.sys.newLine
    }));
  }

  const program = ts.createProgram(parsed.fileNames, parsed.options);
  const diagnostics = ts.getPreEmitDiagnostics(program);

  if (diagnostics.length > 0) {
    throw new Error(ts.formatDiagnosticsWithColorAndContext(diagnostics, {
      getCanonicalFileName: (fileName) => fileName,
      getCurrentDirectory: ts.sys.getCurrentDirectory,
      getNewLine: () => ts.sys.newLine
    }));
  }

  return Object.freeze({
    compilerVersion: ts.version,
    compiledFiles: parsed.fileNames.length
  });
}

async function runConsumers() {
  assert.equal(fs.existsSync(archivePath), true, 'Build the module archive before package checks.');
  const entries = readArchiveEntries(fs.readFileSync(archivePath));
  const expectedArchiveNames = includedFiles.map((name) => 'ChatJS/' + name).sort();
  const actualArchiveNames = Array.from(entries.keys()).sort();

  assert.deepEqual(actualArchiveNames, expectedArchiveNames, 'Archive entries must exactly match the documented file manifest.');

  const sourceModules = collectSourceModules(path.join(root, 'src'));
  for (const relative of sourceModules) {
    assert.ok(includedFiles.includes(relative), 'Source module missing from archive: ' + relative);
  }

  const exportTargets = [
    packageMetadata.main,
    packageMetadata.module,
    packageMetadata.types,
    ...collectExportTargets(packageMetadata.exports)
  ].filter(Boolean).map((name) => name.replace(/^\\.\\//, ''));

  for (const relative of exportTargets) {
    assert.ok(entries.has('ChatJS/' + relative), 'Package export target missing from archive: ' + relative);
  }

  const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'chatjs-package-consumers-'));
  try {
    const packageDirectory = path.join(temporaryRoot, 'node_modules', packageMetadata.name);
    extractEntries(entries, packageDirectory);

    const consumerRequire = createRequire(path.join(temporaryRoot, 'consumer.cjs'));
    const commonJS = consumerRequire(packageMetadata.name);
    assert.equal(typeof commonJS.create, 'function');
    assert.equal(typeof commonJS.Client, 'function');
    assert.equal(typeof commonJS.ServerSentEventError, 'function');

    const cjsClient = commonJS.create();
    assert.equal(cjsClient.getStatus().state, 'initialized');
    cjsClient.close();

    const typeFixtureDirectory = path.join(temporaryRoot, 'tests', 'types');
    fs.cpSync(path.join(root, 'tests', 'types'), typeFixtureDirectory, { recursive: true });

    const typecheck = compileTypeScriptConsumers(path.join(typeFixtureDirectory, 'tsconfig.json'));

    const esmScript = `
      import assert from 'node:assert/strict';
      import ChatJS, {
        ChatJS as namedChatJS,
        ChatJSClient,
        ChatJSError,
        ServerSentEventError,
        createChatJS,
        parseServerSentEvents
      } from 'ChatJS';

      assert.strictEqual(namedChatJS, ChatJS);
      assert.strictEqual(ChatJS.ChatJSClient, ChatJSClient);
      assert.strictEqual(ChatJS.ChatJSError, ChatJSError);
      assert.strictEqual(ChatJS.create, createChatJS);
      assert.strictEqual(ChatJS.ServerSentEventError, ServerSentEventError);
      assert.strictEqual(ChatJS.parseServerSentEvents, parseServerSentEvents);

      const client = createChatJS();
      assert.equal(client.getStatus().state, 'initialized');
      client.close();

      const stream = async function* () {
        yield new TextEncoder().encode('data: from archive\\n\\n');
      };
      const events = [];
      for await (const event of parseServerSentEvents(stream())) events.push(event);
      assert.equal(events[0].data, 'from archive');
    `;

    const esmConsumerPath = path.join(temporaryRoot, 'consumer.mjs');
    fs.writeFileSync(esmConsumerPath, esmScript, 'utf8');
    await import(pathToFileURL(esmConsumerPath).href);

    process.stdout.write(
      'Verified ChatJS archive manifest, installed CommonJS/ESM parity, and ' +
      'NodeNext TypeScript consumers (' + typecheck.compiledFiles +
      ' files, TypeScript ' + typecheck.compilerVersion + ').\\n'
    );
  } finally {
    fs.rmSync(temporaryRoot, { recursive: true, force: true });
  }
}

if (require.main === module) {
  runConsumers().catch((error) => {
    process.stderr.write('ChatJS package consumer verification failed: ' + (error && error.stack ? error.stack : String(error)) + '\\n');
    process.exitCode = 1;
  });
}

module.exports = Object.freeze({
  compileTypeScriptConsumers,
  runConsumers
});
