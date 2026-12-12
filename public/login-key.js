// Signing in with a Gmail address and a password, for places where Google's own button is blocked. Shared by the
// browser and the server (src/account.js).
//
// Neither the address nor the password ever leaves the browser. The address becomes an id that cannot be turned back
// (mailId), and the password is stretched with it into a key (passKey): slow work that a Worker has no time for, and
// that anybody who got hold of the database would have to do for every single guess. The server keeps only a salted
// hash of that key.
const ROUNDS = 600000;
const bytes = (s) => new TextEncoder().encode(s);
const hex = (b) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');

// Gmail ignores dots and anything after a +, and so do we; a bare name means @gmail.com.
export function plainMail(mail) {
  let [name, host = 'gmail.com'] = String(mail || '').trim().toLowerCase().split('@');
  if (host === 'googlemail.com') host = 'gmail.com';
  if (host === 'gmail.com') name = name.split('+')[0].replace(/\./g, '');
  return name ? `${name}@${host}` : '';
}
export async function mailId(mail) {
  const plain = plainMail(mail);
  return plain ? hex(await crypto.subtle.digest('SHA-256', bytes('login ' + plain))) : '';
}
export async function passKey(id, password) {
  const key = await crypto.subtle.importKey('raw', bytes(password.normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(id), iterations: ROUNDS }, key, 256));
}
export const MIN = 8; // letters a password needs
