import { test } from "node:test";
import assert from "node:assert/strict";
import {
  series,
  grade,
  makePaper,
  cards,
  parsePoints,
  fromNotes,
  roundFor,
  isMCQ,
  uniqueCards,
} from "../src/activities.ts";
import { createHash } from "node:crypto";

test("Five fixed papers match the distributed PDF option order and cover all source cards once", () => {
  assert.equal(series.length, 5);
  const taken = new Set();
  for (const { items } of series) {
    assert.equal(items.length, 20);
    const balance = [0, 0, 0, 0];
    for (const { card, options } of items) {
      assert.equal(isMCQ(card), true);
      assert.equal(taken.has(card.id), false);
      assert.doesNotMatch(card.id, /[.$\0]/);
      taken.add(card.id);
      assert.deepEqual(
        new Set(options),
        new Set([card.answer, ...card.alternatives]),
      );
      balance[options.indexOf(card.answer)]++;
    }
    assert.deepEqual(balance, [5, 5, 5, 5]);
    const picks = Object.fromEntries(
      items.map((it, i) => [i, it.options.indexOf(it.card.answer)]),
    );
    assert.equal(grade(items, picks).correct, 20);
    delete picks[0];
    picks[1] = (picks[1] + 1) % 4;
    const g = grade(items, picks);
    assert.equal(g.correct, 18);
    assert.equal(g.incorrect, 1);
    assert.equal(g.unattempted, 1);
    assert.equal(g.results.length, 19);
  }
  assert.equal(taken.size, cards.length);
  // Change this fixture when replacing the printable sets.
  assert.equal(
    createHash("sha256").update(JSON.stringify(series)).digest("hex"),
    "af2b25baf998baa5a3b0b3ae2c57b6d80175474b4cd233e512a7206786570737",
  );
});
test("Personal notes keep only valid distinct choices and use written questions by default", () => {
  const { accepted, skipped } = parsePoints(
    "Clock? | 7.5°\nclock? | duplicate\nNo answer\nYear | 1741 | date | 1800 | 1791 | 1700\nCapital?\tTest\nbad|yes|hint|Yes|no|other\nKnown|saved",
    [{ title: "Known" }],
  );
  assert.equal(accepted.length, 3);
  assert.deepEqual(skipped, [2, 3, 6, 7]);
  const deck = fromNotes(
    accepted.map((v, i) => ({ ...v, id: String(i) })),
    [],
  );
  const paper = makePaper(deck, 100, "Notes");
  assert.equal(paper.items.length, 3);
  assert.equal(paper.items.filter((i) => !i.options.length).length, 2);
  assert.deepEqual(grade([{ card: deck[0], options: [] }], { 0: 1 }).results, [
    { id: deck[0].id, known: true },
  ]);
  assert.equal(makePaper([...deck, ...deck], 20, "Repeated").items.length, 3);
});
test("Custom rounds avoid previous questions and prevent duplicate pairs", () => {
  const first = makePaper(cards, 20, "mixed").items.map((i) => i.card.id);
  const second = makePaper(cards, 20, "mixed", first);
  assert.equal(
    second.items.some((i) => first.includes(i.card.id)),
    false,
  );
  assert.equal(makePaper([], 20, "Empty").items.length, 0);
  assert.equal(
    uniqueCards([cards[0], { ...cards[0], clue: "other" }]).length,
    1,
  );
  for (const mode of ["flip", "type", "verify"]) {
    const r = roundFor(cards, mode, {});
    assert.equal(r.selected.length, mode === "flip" ? 4 : 5);
    assert.equal(new Set(r.selected.map((c) => c.id)).size, r.selected.length);
  }
});
