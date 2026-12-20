"use client";
import { PaperLink } from "./components/account";
import { useRef, useState, useEffect } from "react";
import {
  BookOpen,
  Brain,
  Keyboard,
  CircleHelp,
  Check,
  ChevronDown,
  CircleCheck,
  FileText,
  Layers,
  Lightbulb,
  Link2,
  ListRestart,
  Plus,
  RotateCcw,
  Shuffle,
  SpellCheck,
  X,
} from "lucide-react";
import {
  cards,
  uniqueCards,
  isMCQ,
  shuffle,
  normalize,
  fromNotes,
  roundFor,
  sourcePath,
  subjects,
  subjectFor,
} from "./activities";
import type { Card, History, Mode, Result, Round } from "./activities";
import { niceDate, paperData } from "./data";
import type { State } from "./data";

const modes = [
  {
    mode: "flash",
    label: "Flashcards",
    description: "ഓർത്തുനോക്കാം",
    Icon: Layers,
  },
  {
    mode: "word",
    label: "Short answers",
    description: "ഉത്തരം കണ്ടെത്താം",
    Icon: SpellCheck,
  },
  {
    mode: "pairs",
    label: "Match pairs",
    description: "ജോടി ചേർക്കാം",
    Icon: Link2,
  },
  {
    mode: "flip",
    label: "Memory flip",
    description: "നോക്കി, മറച്ച്, കണ്ടെത്താം",
    Icon: Brain,
  },
  {
    mode: "verify",
    label: "True or false",
    description: "ശരിയോ തെറ്റോ?",
    Icon: CircleHelp,
  },
  {
    mode: "type",
    label: "Type it",
    description: "ഉത്തരം എഴുതി നോക്കാം",
    Icon: Keyboard,
  },
] as const;
export type Launch = { mode?: Mode; filter?: string };
const code = (c: Card) =>
  c.source
    ? String(paperData[c.source.paper - 1][0]) + " · Q" + c.source.question
    : "";
const caption = (c: Card) =>
  c.source ? (
    <PaperLink
      className="qs-source"
      href={sourcePath(c.source)}
      target="_blank"
      rel="noopener noreferrer"
    >
      <FileText size={15} /> {code(c)}
    </PaperLink>
  ) : null;
function eligible(pool: Card[], mode: Mode) {
  if (mode === "word" || mode === "verify") return pool.filter(isMCQ);
  if (mode === "flip" || mode === "pairs") return uniqueCards(pool);
  return pool;
}
function canStart(pool: Card[], mode: Mode) {
  return (
    eligible(pool, mode).length >= (mode === "pairs" || mode === "flip" ? 2 : 1)
  );
}
function ModeButtons({
  start,
  pool,
}: {
  start: (mode: Mode) => void;
  pool: Card[];
}) {
  return (
    <div className="qs-grid">
      {modes.map(({ mode, label, description, Icon }) => {
        const isPair = mode === "pairs" || mode === "flip";
        const size = eligible(pool, mode).length;
        if (size < (isPair ? 2 : 1)) return null;
        return (
          <button
            type="button"
            key={mode}
            className={"qs-tile qs-" + mode}
            onClick={() => start(mode)}
          >
            <span className="qs-icon">
              <Icon size={23} strokeWidth={1.9} />
            </span>
            <span className="qs-tile-text">
              <strong>{label}</strong>
              <span lang="ml">{description}</span>
            </span>
            <span className="qs-count">
              {Math.min(size, isPair ? 4 : 5)}{" "}
              {isPair ? "pairs" : size === 1 ? "card" : "cards"}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function QuickStart({
  launch,
  review,
}: {
  launch: (item: Launch) => void;
  review: number;
}) {
  return (
    <section className="qs-strip" aria-label="Quick study">
      <div className="qs-row">
        <div className="quick-intro">
          <Layers size={21} />
          <div>
            <h3>Quick study</h3>
            <p lang="ml">അഞ്ച് ചോദ്യങ്ങൾ ഓർത്തുനോക്കാം</p>
          </div>
        </div>
        <div className="qs-actions">
          {review > 0 && (
            <button
              className="text-button"
              onClick={() => launch({ filter: "review", mode: "flash" })}
            >
              Review {review}
            </button>
          )}
          <button
            className="button primary"
            onClick={() => launch({ mode: "flash" })}
          >
            Start flashcards
          </button>
          <button className="text-button" onClick={() => launch({})}>
            All activities
          </button>
        </div>
      </div>
    </section>
  );
}

export function ActivitiesPanel({
  data,
  start,
  date,
  history,
  record,
  addPoint,
  ready,
}: {
  data: State;
  start: Launch;
  date: string;
  history: History;
  record: (results: Result[]) => void;
  addPoint: () => void;
  ready: boolean;
}) {
  const [filter, setFilter] = useState(start.filter || "plan");
  const own = fromNotes(data.points, data.mistakes);
  const planned = new Set(
    data.tasks
      .filter((t) => t.date === date)
      .map((t) => subjectFor(t.subject))
      .filter(Boolean),
  );
  const review = [...cards, ...own].filter(
    (c) => history[c.id]?.known === false,
  );
  const pool =
    filter === "review"
      ? review
      : filter === "mine"
        ? own
        : filter === "plan" && planned.size
          ? cards.filter((c) => planned.has(c.subject))
          : subjects.includes(filter)
            ? cards.filter((c) => c.subject === filter)
            : cards;
  const [round, setRound] = useState<Round | null>(() =>
    start.mode && canStart(pool, start.mode)
      ? roundFor(eligible(pool, start.mode), start.mode, history)
      : null,
  );
  const [result, setResult] = useState<Result[] | null>(null);
  const [version, setVersion] = useState(0);
  const active = round && modes.find((m) => m.mode === round.mode);
  const [term, setTerm] = useState("");
  const shown = pool.filter((c) =>
    normalize(c.clue + " " + c.answer + " " + c.cue).includes(normalize(term)),
  );

  const setName =
    filter === "plan" && planned.size
      ? "Plan · " + niceDate(date)
      : filter === "mine"
        ? "My cards"
        : filter === "review"
          ? "Review"
          : subjects.includes(filter)
            ? filter
            : "All subjects";
  function change(next: Round | null) {
    setRound(next);
    setResult(null);
    setVersion((v) => v + 1);
    window.scrollTo({ top: 0 });
  }
  function startRound(mode: Mode, list = pool) {
    if (canStart(list, mode))
      change(
        roundFor(
          eligible(list, mode),
          mode,
          history,
          round?.selected.map((c) => c.id),
        ),
      );
  }
  function finish(items: Result[]) {
    if (result) return;
    record(items);
    setResult(items);
    window.scrollTo({ top: 0 });
  }
  const misses =
    round?.selected.filter((c) =>
      result?.some((r) => r.id === c.id && !r.known),
    ) || [];
  if (round && active)
    return (
      <section className="qs-page qs-playing">
        <div className="qs-row">
          <div className="qs-mode-title">
            <span className={"qs-icon qs-" + active.mode}>
              <active.Icon size={23} />
            </span>
            <div>
              <h1>{active.label}</h1>
              <p>{setName}</p>
            </div>
          </div>
          <button className="button" onClick={() => change(null)}>
            <X size={17} /> Close
          </button>
        </div>
        {result ? (
          <div className="qs-results panel">
            <div className="qs-score">
              <CircleCheck size={32} />
              <h2 lang="ml">
                {misses.length ? "ഒന്നുകൂടി ഓർത്തുനോക്കാം" : "എല്ലാം ശരിയായി!"}
              </h2>
              <p>
                {result.length - misses.length} of {result.length}{" "}
                {round.mode === "flash"
                  ? "remembered"
                  : "right on the first try"}
              </p>
            </div>
            <div className="qs-result-list">
              {round.selected.map((c) => (
                <div key={c.id} className="qs-result">
                  {misses.includes(c) ? (
                    <RotateCcw
                      size={19}
                      aria-label="Review"
                      className="qs-retry"
                    />
                  ) : (
                    <Check size={20} aria-label="Correct" />
                  )}
                  <div className="grow">
                    <span lang="ml">{c.clue}</span>
                    <strong lang="ml">{c.answer}</strong>
                  </div>
                  {caption(c)}
                </div>
              ))}
            </div>
            <div className="qs-actions">
              {misses.length > 0 && (
                <button
                  className="button primary"
                  onClick={() => startRound("flash", misses)}
                >
                  <ListRestart size={17} /> Retry {misses.length} with cards
                </button>
              )}
              {canStart(pool, round.mode) && (
                <button
                  className={"button " + (misses.length ? "" : "primary")}
                  onClick={() => startRound(round.mode)}
                >
                  <Shuffle size={17} />{" "}
                  {pool.length > round.selected.length
                    ? "Next round"
                    : "Play again"}
                </button>
              )}
              <button className="button" onClick={() => change(null)}>
                All activities
              </button>
            </div>
          </div>
        ) : round.mode === "flip" ? (
          <MemoryFlip key={version} round={round} finish={finish} />
        ) : round.mode === "verify" || round.mode === "type" ? (
          <Challenge key={version} round={round} finish={finish} />
        ) : round.mode === "pairs" ? (
          <Match key={version} round={round} finish={finish} />
        ) : (
          <Recall key={version} round={round} finish={finish} />
        )}
        <p className="qs-foot">
          {!ready
            ? "Practice only. Sign in to save finished rounds."
            : "Finished rounds update your recall history. Missed cards go to Review missed."}
        </p>
      </section>
    );

  return (
    <section className="qs-page">
      <div className="page-head">
        <div>
          <h1>Activities</h1>
          <p lang="ml">ചുരുങ്ങിയ സമയം കൊണ്ട് പ്രധാന കാര്യങ്ങൾ ഓർത്തുനോക്കാം.</p>
        </div>
        <div className="qs-select">
          <select
            value={filter === "plan" && !planned.size ? "all" : filter}
            aria-label="Activity subject"
            onChange={(e) => {
              setFilter(e.target.value);
              setTerm("");
            }}
          >
            {planned.size > 0 && (
              <option value="plan">Plan · {niceDate(date)}</option>
            )}
            <option value="all">All subjects</option>
            {subjects.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
            <option value="review">Review ({review.length})</option>
            <option value="mine">My cards ({own.length})</option>
          </select>
          <ChevronDown size={18} />
        </div>
      </div>
      <div className="qs-choice">
        <div className="qs-row">
          <h3>Choose an activity</h3>
          <span className="qs-meta">
            {pool.length} {pool.length === 1 ? "card" : "cards"}
          </span>
        </div>
        {filter === "plan" && planned.size > 0 && (
          <p className="qs-meta">{[...planned].join(" · ")}</p>
        )}
        {pool.length ? (
          <ModeButtons pool={pool} start={(mode) => startRound(mode)} />
        ) : (
          <p lang="ml" className="qs-personal">
            {filter === "mine"
              ? "Key Points ൽ ചോദ്യവും ഉത്തരവും ചേർക്കൂ."
              : "തെറ്റിയ ചോദ്യങ്ങൾ ഇവിടെ കാണാം."}
          </p>
        )}
        {filter === "mine" && (
          <div className="qs-actions">
            <button className="button" onClick={addPoint}>
              <Plus size={17} />
              Add key point
            </button>
            <p className="qs-meta">
              Three alternate answers unlock multiple choice and true or false.
            </p>
          </div>
        )}
      </div>
      <div className="practice-links">
        <button
          className="button"
          onClick={() => {
            setFilter("review");
            setTerm("");
            if (review.length) startRound("flash", review);
          }}
        >
          <RotateCcw size={18} />
          <span>Review missed</span>
          <b>{review.length}</b>
        </button>
        <button
          className="button"
          onClick={() => {
            setFilter("mine");
            setTerm("");
            if (own.length) startRound("flash", own);
          }}
        >
          <BookOpen size={18} />
          <span>My key points &amp; mistakes</span>
          <b>{own.length}</b>
        </button>
      </div>
      {pool.length > 0 && (
        <section className="panel pad compact-notes">
          <div className="qs-row">
            <div>
              <h3>One-line revision</h3>
              <p className="qs-meta" lang="ml">
                ചോദ്യം വായിക്കൂ. ഉത്തരം ഓർത്തശേഷം തുറക്കൂ.
              </p>
            </div>
            <input
              type="search"
              aria-label="Search revision notes"
              placeholder="Search a term or answer"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
            />
          </div>
          {shown.length === 0 ? (
            <p className="muted">No matching cards.</p>
          ) : (
            shown.map((c) => (
              <details key={c.id}>
                <summary>
                  <span lang="ml">{c.clue}</span>
                  <small>{c.subject}</small>
                </summary>
                <div>
                  <strong lang="ml">{c.answer}</strong>
                  <p lang="ml">{c.cue}</p>
                  {caption(c)}
                </div>
              </details>
            ))
          )}
        </section>
      )}
    </section>
  );
}
function Meter({
  done,
  total,
  label,
}: {
  done: number;
  total: number;
  label: string;
}) {
  return (
    <div className="qs-meter">
      <div className="qs-row">
        <strong>{label}</strong>
        <span>
          {done} / {total}
        </span>
      </div>
      <div className="qs-steps">
        {Array.from({ length: total }, (_, i) => (
          <i key={i} className={i < done ? "filled" : ""} />
        ))}
      </div>
    </div>
  );
}

function Recall({
  round,
  finish,
}: {
  round: Round;
  finish: (items: Result[]) => void;
}) {
  const [items, setItems] = useState<Result[]>([]);
  const [choice, setChoice] = useState<string | null>(null);
  const [hint, setHint] = useState(false);
  const focus = useRef<HTMLHeadingElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const i = items.length,
    card = round.selected[i],
    flash = round.mode === "flash",
    open = choice !== null;
  const letters = [
    ...new Intl.Segmenter("ml", { granularity: "grapheme" }).segment(
      card.answer,
    ),
  ];
  const next = (known: boolean) => {
    const all = [...items, { id: card.id, known }];
    if (all.length === round.selected.length) return finish(all);
    setItems(all);
    setChoice(null);
    setHint(false);
  };
  useEffect(() => {
    focus.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [i]);
  useEffect(() => {
    if (open) controls.current?.scrollIntoView({ block: "nearest" });
  }, [open]);
  return (
    <div className="panel qs-exercise">
      <Meter label={card.subject} done={i + 1} total={round.selected.length} />
      <div className="qs-question" key={card.id}>
        <h2
          ref={focus}
          tabIndex={-1}
          lang={card.subject === "English" ? "en" : "ml"}
        >
          {card.clue}
        </h2>
        {!open && letters.length > 1 && (
          <button
            className="qs-hint"
            onClick={() => setHint(!hint)}
            aria-expanded={hint}
          >
            <Lightbulb size={16} />
            {hint ? "ആദ്യ ഭാഗം · " + letters[0].segment + "…" : "സൂചന"}
          </button>
        )}
      </div>
      {!flash && (
        <div className="qs-answers">
          {round.options[i].map((option, index) => {
            const right = option === card.answer;
            return (
              <button
                key={option}
                disabled={open}
                onClick={() => setChoice(option)}
                className={
                  open
                    ? right
                      ? "is-correct"
                      : choice === option
                        ? "is-wrong"
                        : ""
                    : ""
                }
              >
                <span className="qs-letter">
                  {String.fromCharCode(65 + index)}
                </span>
                {option}
                {open &&
                  (right ? (
                    <Check className="push" size={19} />
                  ) : (
                    choice === option && <X className="push" size={19} />
                  ))}
              </button>
            );
          })}
        </div>
      )}
      <div aria-live="polite">
        {open && (
          <div className="qs-reveal">
            <span lang="ml">
              {flash
                ? "ഉത്തരം"
                : choice === card.answer
                  ? "ശരിയാണ്!"
                  : "ശരിയുത്തരം"}
            </span>
            <strong lang={card.subject === "English" ? "en" : "ml"}>
              {card.answer}
            </strong>
            <p>{card.cue}</p>
            {caption(card)}
          </div>
        )}
      </div>
      <div className="qs-actions" ref={controls}>
        {flash && !open && (
          <button
            className="button primary qs-big"
            onClick={() => setChoice(card.answer)}
          >
            <Layers size={18} /> ഉത്തരം കാണാം
          </button>
        )}
        {flash && open && (
          <>
            <button className="button" onClick={() => next(false)}>
              <RotateCcw size={17} /> വീണ്ടും
            </button>
            <button className="button primary" onClick={() => next(true)}>
              <Check size={18} /> ഓർമയുണ്ട്
            </button>
          </>
        )}
        {!flash && open && (
          <button
            className="button primary qs-big"
            onClick={() => next(choice === card.answer)}
          >
            {i + 1 === round.selected.length ? "ഫലം കാണാം" : "അടുത്ത ചോദ്യം"}
          </button>
        )}
      </div>
    </div>
  );
}

function Match({
  round,
  finish,
}: {
  round: Round;
  finish: (items: Result[]) => void;
}) {
  const [pick, setPick] = useState<{ left: boolean; id: string } | null>(null);
  const [miss, setMiss] = useState<string[]>([]);
  const [wrong, setWrong] = useState<[string, string] | null>(null);
  const [items, setItems] = useState<Result[]>([]);
  const total = round.selected.length;
  function select(id: string, left: boolean) {
    setWrong(null);
    if (!pick || pick.left === left) {
      setPick(pick?.id === id ? null : { id, left });
      return;
    }
    const clue = left ? id : pick.id,
      answer = left ? pick.id : id;
    setPick(null);
    if (clue !== answer) {
      setMiss((prev) => (prev.includes(clue) ? prev : [...prev, clue]));
      setWrong([clue, answer]);
      return;
    }
    setItems((prev) => [...prev, { id: clue, known: !miss.includes(clue) }]);
  }
  function tile(card: Card, left: boolean) {
    const done = items.some((i) => i.id === card.id);
    const selected = pick?.left === left && pick.id === card.id;
    const error = wrong?.[left ? 0 : 1] === card.id;
    return (
      <button
        key={card.id}
        aria-pressed={selected}
        disabled={done}
        className={
          done
            ? "is-correct"
            : error
              ? "is-wrong"
              : selected
                ? "is-selected"
                : ""
        }
        onClick={() => select(card.id, left)}
      >
        <span>{left ? card.clue : card.answer}</span>
        {done && <Check size={16} />}
      </button>
    );
  }
  return (
    <div className="panel qs-exercise">
      <Meter label="Matched" done={items.length} total={total} />
      <p className="qs-instruction" lang="ml" role="status">
        {wrong
          ? "ചേരുന്നില്ല. വീണ്ടും ശ്രമിക്കൂ."
          : items.length === total
            ? "എല്ലാം ചേർത്തു!"
            : pick
              ? pick.left
                ? "ഇനി ഉത്തരം തൊടൂ."
                : "ഇനി ചോദ്യം തൊടൂ."
              : "ചോദ്യവും ചേരുന്ന ഉത്തരവും തൊടൂ."}
      </p>
      <div className="qs-board">
        {round.selected.map((card, i) => (
          <div className="qs-pair" key={card.id}>
            {tile(card, true)}
            {tile(round.right[i], false)}
          </div>
        ))}
      </div>
      {total === items.length && (
        <div className="qs-actions">
          <button
            className="button primary qs-big"
            onClick={() => finish(items)}
          >
            ഫലം കാണാം
          </button>
        </div>
      )}
    </div>
  );
}
type PlayProps = { round: Round; finish: (items: Result[]) => void };

function MemoryFlip({ round, finish }: PlayProps) {
  const [answers] = useState(() => shuffle(round.selected));
  const [preview, setPreview] = useState(true);
  const [left, setLeft] = useState(""),
    [right, setRight] = useState("");
  const [miss, setMiss] = useState<string[]>([]),
    [items, setItems] = useState<Result[]>([]);
  const [moves, setMoves] = useState(0);
  const wrong = !!left && !!right;
  const total = round.selected.length;
  function open(id: string, isClue: boolean) {
    if (preview || wrong) return;
    const a = isClue ? id : left,
      b = isClue ? right : id;
    if (!a || !b) {
      if (isClue) setLeft(id);
      else setRight(id);
      return;
    }
    setMoves((v) => v + 1);
    if (a === b) {
      setItems((prev) => [...prev, { id: a, known: !miss.includes(a) }]);
      setLeft("");
      setRight("");
    } else {
      setLeft(a);
      setRight(b);
      setMiss((prev) => (prev.includes(a) ? prev : [...prev, a]));
    }
  }
  function tile(c: Card, i: number, isClue: boolean) {
    const done = items.some((x) => x.id === c.id);
    const active = (isClue ? left : right) === c.id;
    const face = preview || active || done;
    const name = (isClue ? "Question " : "Answer ") + (i + 1);
    return (
      <button
        key={c.id}
        disabled={preview || done || wrong || !!(isClue ? left : right)}
        onClick={() => open(c.id, isClue)}
        aria-label={face ? name + " " + (isClue ? c.clue : c.answer) : name}
        className={
          done
            ? "is-correct"
            : active
              ? wrong
                ? "is-wrong"
                : "is-selected"
              : preview
                ? ""
                : "covered"
        }
      >
        <span lang="ml">{face ? (isClue ? c.clue : c.answer) : name}</span>
        {done ? <Check size={17} /> : !face ? <CircleHelp size={18} /> : null}
      </button>
    );
  }
  return (
    <div className="panel qs-exercise">
      <Meter
        label={"Pairs · " + moves + " turns"}
        done={items.length}
        total={total}
      />
      <p role="status" className="qs-instruction" lang="ml">
        {preview
          ? "കാർഡുകളുടെ സ്ഥാനം ഓർത്തുവെക്കൂ. തയ്യാറാകുമ്പോൾ മറയ്ക്കൂ."
          : wrong
            ? "ജോടി തെറ്റി. വീണ്ടും നോക്കാം."
            : items.length === total
              ? "എല്ലാ ജോടിയും കണ്ടെത്തി!"
              : left
                ? "ചേരുന്ന ഉത്തരം തുറക്കൂ."
                : right
                  ? "ചേരുന്ന ചോദ്യം തുറക്കൂ."
                  : "ഒരു ചോദ്യവും അതിന്റെ ഉത്തരവും തുറക്കൂ."}
      </p>
      <div className="qs-board memory-board">
        {round.selected.map((c, i) => (
          <div key={c.id} className="qs-pair">
            {tile(c, i, true)}
            {tile(answers[i], i, false)}
          </div>
        ))}
      </div>
      <div className="qs-actions">
        {preview && (
          <button className="button primary" onClick={() => setPreview(false)}>
            Hide cards
          </button>
        )}
        {wrong && (
          <button
            className="button"
            onClick={() => {
              setLeft("");
              setRight("");
            }}
          >
            Try another pair
          </button>
        )}
        {items.length === total && (
          <button className="button primary" onClick={() => finish(items)}>
            ഫലം കാണാം
          </button>
        )}
      </div>
    </div>
  );
}

function Challenge({ round, finish }: PlayProps) {
  const verify = round.mode === "verify";
  const [items, setItems] = useState<Result[]>([]);
  const [typed, setTyped] = useState("");
  const [correct, setCorrect] = useState<boolean | null>(null);
  const [hint, setHint] = useState(false);
  const [suggestions] = useState(() => {
    const offset = Math.random() < 0.5 ? 1 : 0;
    const isTrue = shuffle(round.selected.map((_, i) => i % 2 === offset));
    return round.selected.map((card, i) =>
      isTrue[i] ? card.answer : shuffle(card.alternatives || [])[0],
    );
  });
  const i = items.length,
    card = round.selected[i],
    suggestion = suggestions[i];
  function next() {
    const all = [...items, { id: card.id, known: !!correct }];
    if (all.length === round.selected.length) return finish(all);
    setItems(all);
    setTyped("");
    setCorrect(null);
    setHint(false);
  }
  return (
    <div className="panel qs-exercise">
      <Meter label={card.subject} done={i + 1} total={round.selected.length} />
      <div className="qs-question" key={card.id}>
        <h2 lang="ml">{card.clue}</h2>
        {verify ? (
          <>
            <strong className="proposed" lang="ml">
              {suggestion}
            </strong>
            <p lang="ml">ഈ ഉത്തരം ശരിയാണോ?</p>
          </>
        ) : (
          correct === null && (
            <button className="qs-hint" onClick={() => setHint(true)}>
              <Lightbulb size={16} />
              {hint
                ? [
                    ...new Intl.Segmenter("ml", {
                      granularity: "grapheme",
                    }).segment(card.answer.trim()),
                  ][0]?.segment + "…"
                : "ആദ്യ അക്ഷരം"}
            </button>
          )
        )}
      </div>
      {correct === null ? (
        verify ? (
          <div className="qs-actions">
            <button
              className="button primary qs-big"
              onClick={() => setCorrect(suggestion === card.answer)}
            >
              <Check size={17} /> ശരി
            </button>
            <button
              className="button qs-big"
              onClick={() => setCorrect(suggestion !== card.answer)}
            >
              <X size={17} /> തെറ്റ്
            </button>
          </div>
        ) : (
          <form
            className="type-answer"
            onSubmit={(e) => {
              e.preventDefault();
              if (typed.trim())
                setCorrect(normalize(typed) === normalize(card.answer));
            }}
          >
            <input
              spellCheck={false}
              autoComplete="off"
              aria-label="Your answer"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              placeholder="ഉത്തരം ഇവിടെ എഴുതൂ"
            />
            <button className="button primary" disabled={!typed.trim()}>
              Check answer
            </button>
            <button
              type="button"
              className="text-button"
              onClick={() => setCorrect(false)}
            >
              Show &amp; review
            </button>
          </form>
        )
      ) : (
        <>
          <div className="qs-reveal" role="status">
            <span lang="ml">{correct ? "ശരിയാണ്!" : "ശരിയുത്തരം"}</span>
            <strong lang="ml">{card.answer}</strong>
            <p>{card.cue}</p>
            {caption(card)}
            {!verify && !correct && typed && (
              <p>
                Your entry was “{typed}”. This activity checks the saved
                spelling.
              </p>
            )}
          </div>
          <div className="qs-actions">
            <button className="button primary qs-big" onClick={next}>
              {i + 1 === round.selected.length ? "ഫലം കാണാം" : "അടുത്ത ചോദ്യം"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
