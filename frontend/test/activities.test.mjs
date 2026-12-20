import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  cards,
  subjects,
  fromNotes,
  roundFor,
  afterRound,
  sourcePath,
  validHistory,
  subjectFor,
} from "../src/activities.ts";
import { initial, paperData } from "../src/data.ts";
test("Each short prompt points to a supplied paper and has a unique answer", () => {
  assert.equal(cards.length, 100);
  assert.equal(subjects.length, 11);
  for (const field of ["id", "answer", "clue"])
    assert.equal(new Set(cards.map((c) => c[field])).size, cards.length);
  for (const c of cards) {
    assert.ok(paperData[c.source.paper - 1]);
    assert.ok(
      existsSync(
        new URL(
          "../../backend/private" + sourcePath(c.source).split("#")[0],
          import.meta.url,
        ),
      ),
    );
    assert.equal(new Set([c.answer, ...c.alternatives]).size, 4);
    assert.ok(
      c.source.page > 0 && c.source.question > 0 && c.source.question <= 100,
    );
  }
});
test("No pair starts beside its answer. Choices and prompt counts stay valid for every subject.", () => {
  for (const s of subjects)
    for (let i = 0; i < 50; i++) {
      const deck = cards.filter((c) => c.subject === s);
      const round = roundFor(deck, "pairs", {});
      assert.equal(round.selected.length, 4);
      assert.ok(round.right.every((c, i) => c !== round.selected[i]));
      assert.deepEqual(new Set(round.right), new Set(round.selected));
      const quiz = roundFor(deck, "word", {});
      assert.ok(quiz.selected.length <= 5);
      quiz.options.forEach((opts, i) =>
        assert.ok(opts.includes(quiz.selected[i].answer)),
      );
    }
});
test("Review keeps misses until remembered and handles a one-card deck", () => {
  const deck = fromNotes(
    [{ id: "a", title: "Where?", content: "കേരളം" }],
    [
      { id: "a", question: "Two plus two?", correct: "4" },
      { id: "b", question: "Incomplete" },
    ],
  );
  assert.equal(deck.length, 2);
  assert.notEqual(deck[0].id, deck[1].id);
  const id = deck[0].id;
  const missed = afterRound({}, [{ id, known: false }]);
  const next = afterRound(missed, [{ id, known: true }]);
  assert.equal(missed[id].known, false);
  assert.deepEqual(next[id], { known: true, attempts: 2 });
  assert.equal(roundFor(deck.slice(0, 1), "flash", missed).selected.length, 1);
  assert.ok(validHistory(JSON.parse(JSON.stringify(next))));
  assert.equal(validHistory({ bad: { known: "yes", attempts: 0 } }), false);
  assert.equal(roundFor(deck, "flash", next).selected[0].id, deck[1].id);
});
test("Plan, timetable totals and scores are independent of activity results", () => {
  const plan = initial(),
    before = JSON.stringify(plan);
  const monday = plan.tasks.filter((t) => t.date === "2026-12-21");
  assert.equal(new Set(plan.tasks.map((t) => t.date)).size, 154);
  assert.equal(
    monday.reduce((v, t) => v + t.duration, 0),
    270,
  );
  assert.equal(
    plan.tasks
      .filter((t) => t.date === "2026-12-27")
      .reduce((v, t) => v + t.duration, 0),
    420,
  );
  const chosen = cards.filter((c) =>
    monday.some((t) => subjectFor(t.subject) === c.subject),
  );
  assert.ok(chosen.length >= 17);
  const first = roundFor(chosen, "flash", {}).selected;
  const history = afterRound(
    {},
    first.map((c) => ({ id: c.id, known: true })),
  );
  assert.ok(
    roundFor(chosen, "word", history).selected.every((c) => !history[c.id]),
  );
  assert.equal(JSON.stringify(plan), before);
});
