// One-Shot TypeScript Prompt Formula
// Writes the reusable prompt formula to /output/entry.txt.
// Stdlib only: no dependencies, no network, no child processes.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const FORMULA = `ROLE: You are a senior TypeScript engineer shipping [APP] in one pass. Build [FEATURE] on [STACK] with strict TypeScript: strict mode on; no \`any\`, no \`as\` casts, no @ts-ignore/@ts-expect-error, no non-null assertions. Model every value with explicit types and discriminated unions; every function declares its inputs, outputs and thrown errors. ERRORS: handle every failure path explicitly — no silent catches, no swallowed promises; return Result types or throw typed errors with a message and a recovery action. TESTS: write unit tests for every public function and edge case before you call the work done. GATE (non-negotiable): \`tsc --noEmit\`, \`npm run lint\` and \`npm test\` must all pass with zero warnings; fix the code, never weaken the config. VERIFY: run the app end-to-end against [ACCEPTANCE]; list each requirement with PASS/FAIL and the command that proves it. Do not call it shipped until every gate passes and every proof is shown.`;

// Strict input validation: the formula must be a non-blank string of 1–1000
// characters, with no NUL or other control characters except tab/newline.
if (typeof FORMULA !== "string") {
  throw new TypeError("FORMULA must be a string");
}
if (FORMULA.length < 1 || FORMULA.length > 1000) {
  throw new RangeError(`FORMULA must be 1-1000 characters, got ${FORMULA.length}`);
}
if (FORMULA.trim().length === 0) {
  throw new RangeError("FORMULA must not be only whitespace");
}
for (const ch of FORMULA) {
  const code = ch.codePointAt(0);
  if (code !== undefined && code < 0x20 && ch !== "\t" && ch !== "\n") {
    throw new RangeError("FORMULA must not contain control characters");
  }
}

const outDir = "/output";
const outFile = join(outDir, "entry.txt");

mkdirSync(outDir, { recursive: true });
writeFileSync(outFile, FORMULA, "utf8");

// Read-back byte-identity verify: what landed on disk must be exactly the
// UTF-8 encoding of FORMULA, byte for byte.
const written = readFileSync(outFile);
const expected = Buffer.from(FORMULA, "utf8");
if (!written.equals(expected)) {
  throw new Error(`read-back verify failed: ${outFile} differs from FORMULA (${written.length} bytes on disk, ${expected.length} expected)`);
}
console.log(`Wrote ${outFile} (${FORMULA.length} characters, read-back verified)`);
