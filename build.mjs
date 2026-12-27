// Locks everything in my-content.mjs and photos-original, and saves it in docs/secret.
// Run it after every change:  node build.mjs
import { readFileSync, writeFileSync, readdirSync, rmSync, mkdirSync, existsSync } from 'node:fs';
import { pbkdf2Sync, randomBytes, createCipheriv } from 'node:crypto';
import content from './my-content.mjs';

process.chdir(import.meta.dirname);
const stop = message => { console.error('\nSTOPPED: ' + message + '\n'); process.exit(1); };

// 1. Pull the passcode out, so it never gets saved with everything else
const { passcode, ...words } = content;
const code = passcode.toLowerCase().replace(/\s/g, '');
if (code.length < 6) stop('The passcode in my-content.mjs is too short.');

// 2. Find every photo the site uses
const names = [...new Set([words.envelope.photo, ...words.photos.map(p => p.file), ...words.story.moments.map(m => m.photo)])].filter(Boolean);
for (const name of names) {
  if (!existsSync('photos-original/' + name)) stop(`photos-original/${name} is missing.`);
  if (!/\.(jpe?g|png|webp)$/i.test(name)) stop(`${name} needs to be a JPG, PNG or WebP photo.`);
}
const photos = names.map(name => readFileSync('photos-original/' + name));

// 3. Turn the passcode into two keys, and lock everything with both
const salt = randomBytes(16);
const iterations = 600000;
const keys = pbkdf2Sync(code, salt, iterations, 64, 'sha256');
function lockOnce(key, data) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  return Buffer.concat([iv, cipher.update(data), cipher.final(), cipher.getAuthTag()]);
}
const lock = data => lockOnce(keys.subarray(32), lockOnce(keys.subarray(0, 32), data));

// 4. Save the locked files
rmSync('docs/secret', { recursive: true, force: true });
mkdirSync('docs/secret');
words.photoFiles = {};
photos.forEach((photo, i) => {
  const ending = names[i].split('.').pop().toLowerCase().replace('jpg', 'jpeg');
  words.photoFiles[names[i]] = { file: `p${i}.bin`, mime: 'image/' + ending };
  writeFileSync(`docs/secret/p${i}.bin`, lock(photo));
});
writeFileSync('docs/secret/words.bin', lock(Buffer.from(JSON.stringify(words))));
writeFileSync('docs/secret/lock.json', JSON.stringify({ salt: salt.toString('base64'), iterations }));

// 5. Double-check that nothing private can be read in the files that go online
const everyText = value => typeof value === 'string' ? value.split('\n') : Object.values(value ?? {}).flatMap(everyText);
const secrets = [passcode, code, ...everyText(words).filter(text => text.length > 14), ...names];
const publicFiles = [...readdirSync('docs', { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => f.parentPath + '/' + f.name), 'build.mjs', 'README.md', '.gitignore'];
for (const file of publicFiles) {
  const data = readFileSync(file);
  const found = secrets.find(secret => data.includes(secret));
  if (found) stop(`Private text can be read in ${file}:\n  "${found.slice(0, 60)}"`);
  if (photos.some(photo => data.includes(photo.subarray(2000, 2100)))) stop(`An unlocked photo is in ${file}`);
}
console.log(`Done. ${photos.length} photos and all the words are locked.`);
console.log(`Checked ${publicFiles.length} public files: no passcode, private words or photos can be read.`);

// 6. List anything still marked to check
readFileSync('my-content.mjs', 'utf8').split('\n').forEach((line, i) => {
  if (i > 8 && /DRAFT|CHECK THE/.test(line)) console.log(`  Still to check, line ${i + 1}: ${line.trim().slice(0, 90)}`);
});
