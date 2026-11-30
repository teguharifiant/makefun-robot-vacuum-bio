// Funniest Robot Vacuum Dating Bio — entry generator.
//
// Writes a single-line dating bio for a robot vacuum to
// <output-dir>/entry.txt and validates it against the bounty gates
// before writing anything to disk.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The bio itself: exactly 132 printable ASCII characters, one line.
const BIO =
  "My love language is bumping into your ankles at 2 a.m. and pretending it was on purpose. Swipe right, I always come back to my dock.";

// --- Gate helpers: one small predicate per rule ---------------------------

function checkLength(text: string): string | null {
  // Count code points rather than UTF-16 units so multi-byte chars
  // (if any ever snuck in) are measured the way a reader sees them.
  const count = [...text].length;
  if (count < 1) return "bio is empty";
  if (count > 160) return `bio is ${count} chars, over the 160 limit`;
  return null;
}

function checkSingleLine(text: string): string | null {
  return /[\r\n]/.test(text) ? "bio must be a single line" : null;
}

function checkNoControlChars(text: string): string | null {
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code < 0x20 || code === 0x7f) {
      return `bio contains control character U+${code.toString(16).padStart(4, "0")}`;
    }
  }
  return null;
}

function checkAsciiOnly(text: string): string | null {
  for (const ch of text) {
    if (ch.charCodeAt(0) > 0x7e) {
      return "bio contains a non-ASCII character";
    }
  }
  return null;
}

function checkNoEdgeWhitespace(text: string): string | null {
  if (text !== text.trim()) return "bio has leading or trailing whitespace";
  return null;
}

function checkHasContent(text: string): string | null {
  return /\S/.test(text) ? null : "bio is only whitespace";
}

// Run every gate in order and collect the failures.
function validateBio(text: string): string[] {
  const gates = [
    checkLength,
    checkSingleLine,
    checkNoControlChars,
    checkAsciiOnly,
    checkNoEdgeWhitespace,
    checkHasContent,
  ];
  const failures: string[] = [];
  for (const gate of gates) {
    const problem = gate(text);
    if (problem !== null) failures.push(problem);
  }
  return failures;
}

// --- Main -----------------------------------------------------------------

function main(): void {
  const problems = validateBio(BIO);
  if (problems.length > 0) {
    for (const problem of problems) console.error(`gate failed: ${problem}`);
    process.exit(1);
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "entry.txt"), BIO, "utf8");
  console.log(`wrote ${[...BIO].length}-char bio to ${join(outDir, "entry.txt")}`);
}

main();
