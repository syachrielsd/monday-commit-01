// The Monday Morning Commit Message — u-carbon-forge-the-monday-morning-commit-message-e1c0ff59
//
// Writes the winning single-sentence commit message to /output/entry.txt
// (or $MAKEFUN_OUTPUT_DIR/entry.txt). The line is the deliverable itself:
// it was chosen by an internal pairwise tournament over 30 generated
// candidates, judged on the brief's criteria in order (reads as a real
// commit message explaining a Monday-morning production break first,
// then laugh, plausibility, speed, freshness).
//
// Winning line (141 chars, one sentence, starts with fix(scope):):
//   fix(auth): the token refresh worked for 6 days, then Monday 9:04am
//   it expired mid-standup and locked out 2,300 people while I was
//   still muted

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ENTRY_LINE =
  "fix(auth): the token refresh worked for 6 days, then Monday 9:04am it expired mid-standup and locked out 2,300 people while I was still muted";

// The gate: /output/entry.txt must be UTF-8 text of 1 to 200 characters,
// one sentence, no headings.
const MIN_CHARS = 1;
const MAX_CHARS = 200;

function validateEntry(line: string): void {
  const chars = [...line].length;
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    throw new Error(
      `entry must be ${MIN_CHARS}-${MAX_CHARS} characters, got ${chars}`,
    );
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  // Must read as a real commit message: fix: or fix(scope): prefix.
  if (!/^fix(\([a-z0-9-]+\))?: /.test(line)) {
    throw new Error("entry must start with fix: or fix(scope):");
  }
  // Must be valid UTF-8 when encoded (round-trip check).
  const encoded = new TextEncoder().encode(line);
  const decoded = new TextDecoder("utf-8", { fatal: true }).decode(encoded);
  if (decoded !== line) {
    throw new Error("entry is not valid UTF-8 text");
  }
}

function main(): void {
  validateEntry(ENTRY_LINE);

  // Honor MAKEFUN_OUTPUT_DIR; the grader's default is /output/entry.txt.
  const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");
  const outPath = join(outDir, "entry.txt");
  const payload = ENTRY_LINE + "\n";

  mkdirSync(outDir, { recursive: true });
  writeFileSync(outPath, payload, "utf8");

  // Read back what landed on disk and refuse to report success unless the
  // bytes match exactly: a partial or mangled write must fail loudly here,
  // not surface later as a gated-out entry.
  const onDisk = readFileSync(outPath, "utf8");
  if (onDisk !== payload) {
    throw new Error(
      `read-back mismatch: wrote ${payload.length} chars, disk holds ${onDisk.length}`,
    );
  }
  // The gate counts the file's characters: line plus one trailing newline.
  validateEntry(onDisk.replace(/\n$/, ""));

  console.log(`wrote ${outPath} (${[...ENTRY_LINE].length} chars)`);
}

main();
