'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { gunzipSync } = require('node:zlib');

const root = path.resolve(__dirname, '..');
const archivePath = path.join(root, 'dist', 'ChatJS.tar.gz');

const expectedFiles = [
  'ChatJS/package.json',
  'ChatJS/ChatJS.md',
  'ChatJS/README.md',
  'ChatJS/LICENSE',
  'ChatJS/src/index.cjs',
  'ChatJS/src/index.mjs',
  'ChatJS/src/sse.cjs',
  'ChatJS/src/chatgpt/file-upload-policy.cjs',
  'ChatJS/src/chatgpt/android-conversation-api-schema.cjs',
  'ChatJS/src/chatgpt/android-conversation-event-decoder.cjs',
  'ChatJS/src/chatgpt/android-http-transport.cjs',
  'ChatJS/src/chatgpt/android-auth-validation.cjs',
  'ChatJS/src/chatgpt/android-authentication-api-schema.cjs',
  'ChatJS/src/chatgpt/android-auth-credential-record.cjs',
  'ChatJS/src/chatgpt/android-request-credential-recovery.cjs',
  'ChatJS/src/chatgpt/android-authenticated-request-policy.cjs',
  'ChatJS/src/chatgpt/android-es256-signature.cjs',
  'ChatJS/src/chatgpt/android-p256-jwk.cjs',
  'ChatJS/src/chatgpt/android-dpop-jws.cjs',
  'ChatJS/src/chatgpt/android-login-auth-response-schema.cjs',
  'ChatJS/types/index.d.ts',
  'ChatJS/types/index.d.cts',
  'ChatJS/types/index.d.mts'
];

test('ChatJS distribution archive contains only the documented module files', () => {
  execFileSync(process.execPath, [
    path.join(root, 'scripts', 'build-module-archive.cjs')
  ]);

  const compressedArchive = fs.readFileSync(archivePath);
  assert.equal(compressedArchive[9], 255, 'gzip OS marker is normalized across platforms');
  const archive = gunzipSync(compressedArchive);
  const entries = new Map();
  let offset = 0;

  while (offset + 512 <= archive.length) {
    const header = archive.subarray(offset, offset + 512);

    if (header.every((byte) => byte === 0)) {
      break;
    }

    const name = header.subarray(0, 100).toString('utf8').replace(/\0.*$/, '');
    const sizeText = header.subarray(124, 136).toString('ascii').replace(/\0.*$/, '').trim();
    const size = Number.parseInt(sizeText, 8);
    const type = header[156];

    assert.ok(Number.isSafeInteger(size) && size >= 0, 'archive entry size is valid');

    const contentStart = offset + 512;

    if (type === '5'.charCodeAt(0)) {
      assert.equal(size, 0, 'directory entries contain no file data');
      offset = contentStart;
      continue;
    }

    assert.ok(!entries.has(name), 'archive has no duplicate file paths');

    const contentEnd = contentStart + size;
    entries.set(name, archive.subarray(contentStart, contentEnd));
    offset = contentStart + Math.ceil(size / 512) * 512;
  }

  assert.deepEqual([...entries.keys()].sort(), [...expectedFiles].sort());

  for (const archivePathName of expectedFiles) {
    const relativePath = archivePathName.slice('ChatJS/'.length);
    const source = fs.readFileSync(path.join(root, relativePath));

    assert.deepEqual(
      entries.get(archivePathName),
      source,
      archivePathName + ' matches its repository source'
    );
  }
});
