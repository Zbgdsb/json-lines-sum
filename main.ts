import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

// JSON Lines Sum Sprint: read /input/<id>.in, write "<sum> <count>" to /output/<id>.out.
// Sum and count take only lines whose amount is an integer (digits only after an
// optional minus). Strings, fractions, true, false and null never count. The sum
// is exact (BigInt), since it can run far past 2^53.
//
// Byte scanner, no JSON.parse, no decoding: the input is scanned as bytes.
// A key is the amount key only when its bytes are exactly "amount" (plain,
// never escaped). Strings are skipped with an escape-aware closing-quote
// search, so "amount" inside a string value or inside an escaped key never
// counts. Input/output dirs come from MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR
// (the process driver points them at temp dirs) with /input and /output as
// the fallback.

const INPUT_DIR = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const files = readdirSync(INPUT_DIR);
let name = '';
for (const f of files) {
  if (f.endsWith('.in')) { name = f; break; }
}
const id = name.slice(0, -3);
const b = readFileSync(INPUT_DIR + '/' + name);
const n = b.length;

// Skip a leading BOM (EF BB BF) if one is there.
let pos = 0;
if (n >= 3 && b[0] === 0xef && b[1] === 0xbb && b[2] === 0xbf) pos = 3;

const Q = 34; // "
const BS = 92; // backslash
const SP = 32; // space
const LF = 10;
const LBRACE = 123; // {
const RBRACE = 125; // }
const COLON = 58; // :
const COMMA = 44; // ,
const MINUS = 45; // -
const DOT = 46; // .
const PLUS = 43; // +

let sum = 0n;
let count = 0;

// Find the closing quote of the string that opens at `open` (the quote at
// `open` itself), searching from `from` within this line (up to `eol`).
// A quote is a closer only when an even run of backslashes stands right
// before it; the byte before it is checked first, so the backward count
// runs only when a backslash is there.
function closeQuote(from, eol) {
  let q = b.indexOf(Q, from);
  while (q !== -1 && q < eol && b[q - 1] === BS) {
    let k = q - 1;
    let c = 0;
    while (k >= 0 && b[k] === BS) { c++; k--; }
    if ((c & 1) === 0) break;
    q = b.indexOf(Q, q + 1);
  }
  return q;
}

while (pos < n) {
  let eol = b.indexOf(LF, pos);
  if (eol === -1) eol = n;
  if (eol > pos) {
    let i = pos;
    while (i < eol && b[i] === SP) i++;
    if (i < eol && b[i] === LBRACE) i++;
    let done = false;
    while (!done && i < eol) {
      while (i < eol && (b[i] === SP || b[i] === COMMA)) i++;
      if (i >= eol) break;
      if (b[i] === RBRACE) break;
      if (b[i] !== Q) break;
      // Key is "amount" only when the 7 bytes after the quote are amount".
      if (
        i + 7 < eol &&
        b[i + 1] === 97 && b[i + 2] === 109 && b[i + 3] === 111 &&
        b[i + 4] === 117 && b[i + 5] === 110 && b[i + 6] === 116 &&
        b[i + 7] === Q
      ) {
        let k = i + 8;
        while (k < eol && b[k] === SP) k++;
        k++; // past ':'
        while (k < eol && b[k] === SP) k++;
        if (k < eol) {
          const c = b[k];
          if (c === MINUS || (c >= 48 && c <= 57)) {
            let neg = false;
            let j = k;
            if (b[j] === MINUS) { neg = true; j++; }
            let val = 0;
            let hasDigit = false;
            while (j < eol) {
              const d = b[j];
              if (d >= 48 && d <= 57) { val = val * 10 + (d - 48); hasDigit = true; j++; }
              else break;
            }
            let isInt = hasDigit;
            if (j < eol && (b[j] === DOT || b[j] === 69 || b[j] === 101)) isInt = false;
            if (isInt) {
              sum += BigInt(neg ? -val : val);
              count++;
            }
          }
          // A string, true, false or null amount counts for nothing.
        }
        done = true;
      } else {
        // Not the amount key: skip this key string, then its value.
        const q = closeQuote(i + 1, eol);
        if (q === -1 || q >= eol) break;
        i = q + 1;
        while (i < eol && b[i] === SP) i++;
        if (i < eol && b[i] === COLON) i++;
        while (i < eol && b[i] === SP) i++;
        if (i < eol) {
          const c = b[i];
          if (c === Q) {
            const q2 = closeQuote(i + 1, eol);
            if (q2 === -1 || q2 >= eol) break;
            i = q2 + 1;
          } else if (c === 116) {
            i += 4; // true
          } else if (c === 102) {
            i += 5; // false
          } else if (c === 110) {
            i += 4; // null
          } else if (c === MINUS || (c >= 48 && c <= 57)) {
            while (i < eol) {
              const d = b[i];
              if (
                (d >= 48 && d <= 57) || d === DOT || d === 69 || d === 101 ||
                d === PLUS || d === MINUS
              ) i++;
              else break;
            }
          }
        }
      }
    }
  }
  pos = eol + 1;
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(OUTPUT_DIR + '/' + id + '.out', sum.toString() + ' ' + count + '\n');
