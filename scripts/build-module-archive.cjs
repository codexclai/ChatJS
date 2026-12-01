'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { gzipSync } = require('node:zlib');

const root = path.resolve(__dirname, '..');
const outputDirectory = path.join(root, 'dist');
const outputPath = path.join(outputDirectory, 'ChatJS.tar.gz');

const includedFiles = [
  'package.json',
  'ChatJS.md',
  'README.md',
  'LICENSE',
  'src/index.cjs',
  'src/index.mjs',
  'src/sse.cjs',
  'src/chatgpt/file-upload-policy.cjs',
  'src/chatgpt/android-conversation-api-schema.cjs',
  'src/chatgpt/android-conversation-event-decoder.cjs',
  'src/chatgpt/android-http-transport.cjs',
  'src/chatgpt/android-auth-validation.cjs',
  'src/chatgpt/android-authentication-api-schema.cjs',
  'src/chatgpt/android-auth-credential-record.cjs',
  'src/chatgpt/android-request-credential-recovery.cjs',
  'src/chatgpt/android-authenticated-request-policy.cjs',
  'src/chatgpt/android-es256-signature.cjs',
  'src/chatgpt/android-p256-jwk.cjs',
  'src/chatgpt/android-dpop-jws.cjs',
  'src/chatgpt/android-login-auth-response-schema.cjs',
  'types/index.d.ts',
  'types/index.d.mts',
  'types/index.d.cts'
];

function writeOctal(header, offset, length, value) {
  const field = value.toString(8).padStart(length - 1, '0') + '\0';
  header.write(field, offset, length, 'ascii');
}

function createTarHeader(name, size, type = '0', mode = 0o644) {
  const header = Buffer.alloc(512, 0);
  const nameBytes = Buffer.from(name, 'utf8');

  if (nameBytes.length > 100) {
    throw new Error('Archive path is too long: ' + name);
  }

  nameBytes.copy(header, 0);
  writeOctal(header, 100, 8, mode);
  writeOctal(header, 108, 8, 0);
  writeOctal(header, 116, 8, 0);
  writeOctal(header, 124, 12, size);
  writeOctal(header, 136, 12, 0);
  header.fill(0x20, 148, 156);
  header[156] = type.charCodeAt(0);
  header.write('ustar\0', 257, 6, 'ascii');
  header.write('00', 263, 2, 'ascii');
  header.write('root', 265, 4, 'ascii');
  header.write('root', 297, 4, 'ascii');

  let checksum = 0;
  for (const byte of header) {
    checksum += byte;
  }

  header.write(checksum.toString(8).padStart(6, '0') + '\0 ', 148, 8, 'ascii');
  return header;
}

function createArchive() {
  const chunks = [];
  chunks.push(createTarHeader('ChatJS/', 0, '5', 0o755));

  for (const relativePath of includedFiles) {
    const absolutePath = path.join(root, relativePath);

    if (!fs.statSync(absolutePath).isFile()) {
      throw new Error('Expected a regular file: ' + relativePath);
    }

    const contents = fs.readFileSync(absolutePath);
    chunks.push(createTarHeader('ChatJS/' + relativePath, contents.length));
    chunks.push(contents);

    const padding = (512 - (contents.length % 512)) % 512;
    if (padding > 0) {
      chunks.push(Buffer.alloc(padding));
    }
  }

  chunks.push(Buffer.alloc(1024));
  const archive = gzipSync(Buffer.concat(chunks), { level: 9 });
  // Normalize gzip's platform-specific OS marker for byte-identical archives.
  archive[9] = 255;

  fs.mkdirSync(outputDirectory, { recursive: true });
  fs.writeFileSync(outputPath, archive);

  process.stdout.write('Created dist/ChatJS.tar.gz with ' + includedFiles.length + ' module files.\n');
}

if (require.main === module) {
  try {
    createArchive();
  } catch (error) {
    process.stderr.write('Unable to build the ChatJS module archive: ' + error.message + '\n');
    process.exitCode = 1;
  }
}

module.exports = Object.freeze({
  includedFiles: Object.freeze(includedFiles.slice()),
  createArchive
});
