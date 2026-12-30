import { appendFileSync } from 'node:fs';

const payloadText = process.env.INPUT_PAYLOAD;
const outputPath = process.env.GITHUB_OUTPUT;

if (typeof payloadText !== 'string') throw new Error('Invalid input');
if (typeof outputPath !== 'string' || outputPath.length === 0) throw new Error('Invalid output');

let payload;
try {
  payload = JSON.parse(payloadText);
} catch {
  throw new Error('Invalid input');
}

if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new Error('Invalid input');
if (!Object.prototype.hasOwnProperty.call(payload, 'value') || !Object.prototype.hasOwnProperty.call(payload, 'path')) throw new Error('Invalid input');

const { value, path } = payload;

const isPlainObject = (v) => {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
};

if (!isPlainObject(value)) throw new Error('Invalid input');
if (typeof path !== 'string' || path.length === 0) throw new Error('Invalid input');

const segments = path.split('.');
if (segments.length === 0) throw new Error('Invalid input');

const segRe = /^[A-Za-z0-9_-]+$/;
for (const s of segments) {
  if (!segRe.test(s)) throw new Error('Invalid input');
}

let cur = value;
let exists = true;

for (const s of segments) {
  if (!cur || (typeof cur !== 'object' && typeof cur !== 'function') || !Object.prototype.hasOwnProperty.call(cur, s)) {
    exists = false;
    break;
  }
  cur = cur[s];
}

const out = exists ? { exists: true, value: cur } : { exists: false, value: null };
appendFileSync(outputPath, `result=${JSON.stringify(out)}\n`);