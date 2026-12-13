// The wallet was there for the ticket purchase and the rent talk,
// so it files the review itself: one star, first person, and the
// late-fee reminders it now receives on the owner's behalf.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const review =
  "★ He bought festival tickets before rent, then told his landlord I'm the responsible one. Now the late-fee reminders come to me, and I'm the one sitting on the tickets.";

const LIMIT = 199;
if (review.length < 1 || review.length > LIMIT) {
  throw new Error(`review is ${review.length} chars, gate allows 1-${LIMIT}`);
}
if (/[\r\n]/.test(review)) throw new Error("review must be one line");
if (review.trim() !== review) throw new Error("stray outer whitespace");
if (/\s{2,}/.test(review)) throw new Error("doubled whitespace inside review");

// Brief voice: star-rating energy up front, wallet speaking as "I",
// and the spending evidence (tickets before rent) before the cost.
if (!review.startsWith("★ ")) throw new Error("must open with star rating");
if (!/\bI'm\b/.test(review)) throw new Error("wallet must speak first person");
const beats = ["festival tickets before rent", "landlord", "responsible one", "late-fee reminders", "sitting on the tickets"];
for (const beat of beats) {
  if (!review.includes(beat)) throw new Error(`review lost beat: ${beat}`);
}
if (review.indexOf("tickets before rent") > review.indexOf("late-fee")) {
  throw new Error("spending must precede its consequence");
}
if (!review.endsWith("tickets.")) throw new Error("closer must land on tickets");

// Encoding guard: the star is multibyte, so chars and bytes differ
// by design; verify the exact byte count the gate will measure and
// reject control characters that could hide a second line.
const bytes = Buffer.byteLength(review, "utf8");
const expectedBytes = review.length + 2; // one ★ = 3 bytes, 1 char
if (bytes !== expectedBytes) {
  throw new Error(`review is ${bytes} bytes, expected ${expectedBytes}`);
}
if (/[\u0000-\u001f\u007f]/.test(review)) {
  throw new Error("review carries control characters");
}
const words = review.split(/\s+/).filter(Boolean).length;
if (words < 20 || words > 40) {
  throw new Error(`review has ${words} words, expected a full one-liner`);
}
const sentences = review.split(". ").length;
if (sentences !== 2) {
  throw new Error(`review has ${sentences} sentences, expected setup + cost`);
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", review, "utf8");
const written = readFileSync("/output/entry.txt", "utf8");
if (written !== review) throw new Error("read-back mismatch");
console.log(`wrote and verified ${review.length}/${LIMIT} chars`);
