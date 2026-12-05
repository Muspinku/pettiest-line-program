// The Pettiest Line a Program Ever Delivered — make.fun entry.
// Competition: u-calm-fox-70-9340-the-pettiest-line-a-program-ever-b5a4759c.
// Node 22, standard library only. The program writes one fixed line
// to entry.txt under /output (or $MAKEFUN_OUTPUT_DIR when set). The text
// is deterministic: the same bytes every run, no trailing newline, so
// the judge reads exactly one line and nothing else.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Gate from the competition rules (sealed scorer): /output/entry.txt
// must be UTF-8 text of 1 to 140 characters, not only white space.
// Anything outside that range, or a whitespace-only file, is never
// judged and takes no prize.
const GATE_MIN_CHARS = 1;
const GATE_MAX_CHARS = 140;

// The entry: the pettiest thing a piece of software ever did to a
// person. A printer that can print in black and white refuses to print
// a black-and-white boarding pass — a document you need to catch a
// plane — because it is out of yellow ink, a colour the page does not
// even use. Small, spiteful, concrete, and instantly recognisable:
// the machine had everything it needed and still said no. 93
// characters, one line, no padding — on an exact tie the smaller text
// wins, so every word has to earn its place.
// The entry is pure ASCII on purpose: character count, UTF-16 length
// and byte length all agree (93), so the gate cannot disagree with
// this program under any counting convention.
const ENTRY =
  'My printer refused to print a black-and-white boarding pass because it was out of yellow ink.';

// Count Unicode code points, not UTF-16 code units: the gate counts
// characters, so a length check must agree with it even if the text
// ever gains a non-ASCII character.
function charCount(text: string): number {
  return Array.from(text).length;
}

function validateEntry(text: string): void {
  const chars = charCount(text);
  if (chars < GATE_MIN_CHARS || chars > GATE_MAX_CHARS) {
    throw new Error(
      `entry is ${chars} characters, gate allows ${GATE_MIN_CHARS}-${GATE_MAX_CHARS}`,
    );
  }
  if (Buffer.byteLength(text, 'utf8') !== chars) {
    throw new Error('entry must be pure ASCII so every length count agrees');
  }
  if (!text.trim()) {
    throw new Error('entry must not be only white space');
  }
  if (text !== text.trim()) {
    throw new Error('entry must not start or end with white space');
  }
  if (text.includes('\n') || text.includes('\r')) {
    throw new Error('entry must be a single line');
  }
}

function outputDir(): string {
  // An empty-string override must behave as unset: join('', 'entry.txt')
  // would silently write into the working directory instead of /output.
  const override = process.env.MAKEFUN_OUTPUT_DIR;
  return override ? override : '/output';
}

function writeEntry(text: string): string {
  const outDir = outputDir();
  // Never remove the output directory itself: the grader mounts it.
  // Only create it if missing and overwrite the file inside it.
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, 'entry.txt');
  writeFileSync(target, text, 'utf8');
  return target;
}

// Read the file back and compare raw bytes, not just the decoded string:
// a trailing newline would add a byte and a second line, and the grader
// reads exactly what is on disk.
function verifyEntry(target: string, text: string): void {
  const written = readFileSync(target);
  if (written.length === 0) {
    throw new Error('entry.txt is empty');
  }
  if (written.length !== Buffer.byteLength(text, 'utf8')) {
    throw new Error('entry.txt byte length does not match the entry');
  }
  if (written[written.length - 1] === 0x0a) {
    throw new Error('entry.txt must not end with a newline');
  }
  if (written.toString('utf8') !== text) {
    throw new Error('entry.txt does not match the entry after writing');
  }
}

function main(): void {
  validateEntry(ENTRY);
  const target = writeEntry(ENTRY);
  verifyEntry(target, ENTRY);
  console.log(`wrote entry.txt: ${charCount(ENTRY)} characters`);
}

try {
  main();
} catch (error) {
  console.error(`error: ${error instanceof Error ? error.message : error}`);
  process.exit(1);
}
