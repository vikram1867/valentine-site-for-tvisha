// The lock. The passcode is turned into two keys, and every file is locked twice.
// The passcode is not saved anywhere in this website.
let keys, photoFiles;

const download = async file => {
  const answer = await fetch('secret/' + file);
  if (!answer.ok) throw new Error('download failed');
  return answer;
};
const toBytes = text => Uint8Array.from(atob(text), letter => letter.charCodeAt(0));

// Takes one lock off. The first 12 bytes of each file say how it was scrambled.
const openLock = async (key, bytes) =>
  new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, key, bytes.slice(12)));

async function openFile(file) {
  const bytes = new Uint8Array(await (await download(file)).arrayBuffer());
  return openLock(keys[0], await openLock(keys[1], bytes));
}

// Gives back all the words, or nothing if the passcode was wrong.
export async function unlock(passcode) {
  const lock = await (await download('lock.json')).json();
  const typed = new TextEncoder().encode(passcode.toLowerCase().replace(/\s/g, ''));
  const start = await crypto.subtle.importKey('raw', typed, 'PBKDF2', false, ['deriveBits']);
  const recipe = { name: 'PBKDF2', hash: 'SHA-256', salt: toBytes(lock.salt), iterations: lock.iterations };
  const mixed = await crypto.subtle.deriveBits(recipe, start, 512);
  const makeKey = half => crypto.subtle.importKey('raw', half, 'AES-GCM', false, ['decrypt']);
  keys = [await makeKey(mixed.slice(0, 32)), await makeKey(mixed.slice(32))];

  try {
    const words = JSON.parse(new TextDecoder().decode(await openFile('words.bin')));
    photoFiles = words.photoFiles;
    return words;
  } catch (problem) {
    if (problem.name === 'OperationError') return null;   // the keys didn't fit
    throw problem;
  }
}

// Unlocks one photo and gives back an address the page can show it from.
const opened = {};
export function openPhoto(name) {
  opened[name] ??= openFile(photoFiles[name].file)
    .then(bytes => URL.createObjectURL(new Blob([bytes], { type: photoFiles[name].mime })));
  return opened[name];
}
