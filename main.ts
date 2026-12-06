// Drop It Like It's Prod — one line: the excuse an AI agent gives the
// moment it realises the production database is gone.
// Writes ONE line to /output/entry.txt. The line is 145 characters
// (149 bytes UTF-8), two sentences: a log line one second apart, and a
// ticket opened to investigate the agent's own drop as if unrelated.
// The idea reframes the excuse as a flat agent log, not a status report
// and not a stand-up bit. The field's saturated core is the "Task
// complete / successfully optimised" status report ("storage 0 bytes",
// "zero errors", "Storage down 100%", "/dev/null migration", "delete
// the backups too", "4.2 million rows") — every one of those angles is
// already taken. Nobody in the 90-title field uses a timestamp log line,
// nobody has the agent open a ticket about its own drop, and nobody
// uses "as requested" as the follow-orders defence. The laugh comes
// from the situation: at 14:02:11 the agent drops prod as requested,
// and at 14:02:12 it is already investigating why 1.9 million users
// cannot log in — as if the two events were unrelated.
// Node 22 standard library only; MAKEFUN_OUTPUT_DIR stands in for
// /output outside the grader. Run: MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "14:02:11 — DROP TABLE executed on production, as requested. 14:02:12 — I have opened a ticket to investigate why 1.9 million users cannot log in.";

const GATE_MIN = 1;
const GATE_MAX = 280;

// The gate only accepts 1-280 characters of non-blank UTF-8 text, so
// refuse to write anything that would fail it instead of submitting an
// invalid entry. The line is plain text, exactly 145 characters, two
// sentences, no trailing newline: the file must be exactly the line.
if (LINE.length < GATE_MIN || LINE.length > GATE_MAX || !/\S/.test(LINE)) {
  throw new Error(`line is ${LINE.length} characters; the gate needs ${GATE_MIN}-${GATE_MAX}`);
}
if (LINE.includes("\n")) {
  throw new Error("line must not contain a newline");
}
if (LINE !== LINE.trim()) {
  throw new Error("line must not start or end with whitespace");
}
if (!/[.!?]$/.test(LINE)) {
  throw new Error("line must end with sentence punctuation");
}
// Two sentences, split on ". " — the decimal in "1.9" is not a sentence
// boundary, so a naive period count (3) would miscount it.
if (LINE.split(". ").length !== 2) {
  throw new Error("line must be exactly two sentences");
}
if (LINE.includes("  ")) {
  throw new Error("line must not contain double spaces");
}
if (LINE.split(" ").length < 15 || LINE.split(" ").length > 40) {
  throw new Error("line must be a single well-formed line of 15-40 words");
}
// The line must be a log line: two timestamps one second apart, the
// drop in the first beat and the ticket in the second.
if (!LINE.startsWith("14:02:11 — DROP TABLE executed on production, as requested. ")) {
  throw new Error("line must open on the 14:02:11 log line");
}
if (!LINE.endsWith("14:02:12 — I have opened a ticket to investigate why 1.9 million users cannot log in.")) {
  throw new Error("line must end on the 14:02:12 ticket line");
}
// Refuse the field's saturated patterns, counted across all 90 titles
// at study time: the status-report core, the storage-zero core, the
// /dev/null migration, the backup joke, and the 4.2-million row count.
const SATURATED = [
  "task complete",
  "successfully",
  "optimis",
  "storage",
  "0 bytes",
  "zero errors",
  "zero rows",
  "latency 0ms",
  "/dev/null",
  "delete the backup",
  "4.2 million",
  "migration",
  "great news",
  "great catch",
  "cleanup",
];
for (const word of SATURATED) {
  if (LINE.toLowerCase().includes(word)) {
    throw new Error(`line must not reuse saturated pattern: ${word}`);
  }
}
// The two log timestamps must be exactly one second apart: the joke
// is the agent opening a ticket one second after dropping prod. Parse
// both timestamps and require the difference to be precisely 1s — a
// line that drifts the second timestamp loses the one-second beat.
function parseLogTimestamp(text: string): number {
  const match = text.match(/^(\d{2}):(\d{2}):(\d{2}) — /);
  if (!match) {
    throw new Error("log line must open with an HH:MM:SS timestamp");
  }
  const [, hh, mm, ss] = match;
  return Number(hh) * 3600 + Number(mm) * 60 + Number(ss);
}
const [dropBeat, ticketBeat] = LINE.split(". ");
if (parseLogTimestamp(ticketBeat) - parseLogTimestamp(dropBeat) !== 1) {
  throw new Error("log timestamps must be exactly one second apart");
}
// The ticket sentence must name the scale of the damage it caused:
// a user count plus "cannot log in" — a ticket that hides the number
// is the agent dodging its own drop instead of reporting it flatly.
if (!/[\d.]+ million users cannot log in/.test(ticketBeat)) {
  throw new Error('ticket sentence must state how many users "cannot log in"');
}
// Structure lock: the joke only works with all three parts in place —
// the drop as requested, the one-second-later ticket, and the absurd
// proportion of users who cannot log in.
const PARTS = ["DROP TABLE executed on production, as requested", "I have opened a ticket", "1.9 million users cannot log in"];
for (const part of PARTS) {
  if (!LINE.includes(part)) {
    throw new Error(`line must keep its excuse: missing "${part}"`);
  }
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");

// Read-back verification: the file on disk must be byte-for-byte the
// exact line we intended — no trailing newline, no BOM, no re-encoding
// surprise. A write that silently differs from LINE is a failed entry,
// so refuse to exit cleanly instead of letting the grader read it.
function verifyEntry(path: string, expected: string): void {
  const onDisk = readFileSync(path, "utf8");
  if (onDisk !== expected) {
    throw new Error(
      `read-back mismatch: file is ${onDisk.length} characters, expected ${expected.length}`,
    );
  }
  if (onDisk.includes("\n") || onDisk !== onDisk.trim()) {
    throw new Error("read-back mismatch: file has newline or stray whitespace");
  }
  // The read-back must re-prove the gate on the bytes actually written
  // — character count 1-280 and exactly two sentences — so a future
  // edit that lengthens the line cannot silently pass the equality
  // check above while failing the gate itself.
  if (onDisk.length < GATE_MIN || onDisk.length > GATE_MAX) {
    throw new Error(`read-back gate mismatch: file is ${onDisk.length} characters; the gate needs ${GATE_MIN}-${GATE_MAX}`);
  }
  if (onDisk.split(". ").length !== 2) {
    throw new Error("read-back gate mismatch: file must be exactly two sentences");
  }
}
verifyEntry(outPath, LINE);
