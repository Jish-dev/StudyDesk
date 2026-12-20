import { useState, type Dispatch, type SetStateAction } from "react";
import {
  Printer,
  Check,
  FileText,
  Shuffle,
  BookmarkPlus,
  RotateCcw,
  CircleCheck,
} from "lucide-react";
import {
  cards,
  subjects,
  letters,
  fromNotes,
  series,
  grade,
  makePaper,
  parsePoints,
  sourcePath,
  isMCQ,
  normalize,
  type Paper,
  type Result,
  type History,
} from "../activities";
import { uid, paperData, type State, type Row } from "../data";
import { PaperLink } from "./account";

export function ImportPoints({
  data,
  add,
}: {
  data: State;
  add: (rows: Row[]) => void;
}) {
  const [raw, setRaw] = useState("");
  const [subject, setSubject] = useState("General");
  const [notice, setNotice] = useState("");
  const { accepted, skipped } = parsePoints(
    raw,
    data.points.map((row) => ({ title: row.title })),
  );
  const limit = Math.min(200, 2000 - data.points.length);
  const tooMany = accepted.length > limit;
  function save() {
    if (!accepted.length || tooMany) return;
    const rows = accepted.map((line) => ({
      id: uid(),
      ...line,
      subject,
      category: "Important fact",
      importance: "High",
      source: "My notes",
      memorized: false,
      bookmarked: false,
    }));
    if (
      new Blob([JSON.stringify({ ...data, points: [...data.points, ...rows] })])
        .size > 7400000
    ) {
      setNotice("This batch exceeds your workspace size. Try fewer lines.");
      return;
    }
    add(rows);
    setNotice(
      "Added " +
        rows.length +
        " key points. Open Activities or Mock Tests to practise.",
    );
    setRaw("");
  }
  return (
    <details className="panel point-import">
      <summary>Import questions from notes</summary>
      <div className="import-grid">
        <div>
          <p lang="ml">
            ഓരോ വരിയിലും ചോദ്യവും ഉത്തരവും ചേർക്കൂ. വേണമെങ്കിൽ ഓർമിക്കാനുള്ള സൂചനയും മൂന്ന്
            തെറ്റായ ഉത്തരങ്ങളും ചേർക്കാം.
          </p>
          <div className="import-example">
            Question | Answer | Hint | Wrong 1 | Wrong 2 | Wrong 3
          </div>
          <p className="muted">
            Paste two, three or six columns. You can also paste spreadsheet
            rows. Check your answers before importing.
          </p>
        </div>
        <div className="import-controls">
          <label>
            Subject
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            >
              <option>General</option>
              {data.subjects.map((s) => (
                <option key={s.id}>{s.name}</option>
              ))}
            </select>
          </label>
          {data.notes.length > 0 && (
            <label>
              Load a Quick Note
              <select
                value=""
                onChange={(e) => {
                  const note = data.notes.find((n) => n.id === e.target.value);
                  if (note) {
                    setRaw((r) => r + (r ? "\n" : "") + note.content);
                    setSubject(note.subject);
                    setNotice("");
                  }
                }}
              >
                <option value="">Add note text…</option>
                {data.notes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.title}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            Or open a text file
            <input
              type="file"
              accept=".txt,.tsv,text/plain,text/tab-separated-values"
              onChange={async (e) => {
                const file = e.currentTarget.files?.[0];
                e.currentTarget.value = "";
                if (!file) return;
                if (file.size > 500000) {
                  setNotice("Select a text file smaller than 500 KB.");
                  return;
                }
                try {
                  const t = await file.text();
                  setRaw((r) => r + (r ? "\n" : "") + t);
                  setNotice("");
                } catch {
                  setNotice(
                    "Unable to read that file. Paste the questions below.",
                  );
                }
              }}
            />
          </label>
        </div>
        <textarea
          aria-label="Questions from notes"
          rows={5}
          value={raw}
          onChange={(e) => {
            setRaw(e.target.value);
            setNotice("");
          }}
          placeholder={
            "കുളച്ചൽ യുദ്ധം നടന്ന വർഷം? | 1741\nകബനി ഏത് നദിയുടെ പോഷകനദി? | കാവേരി | ക – ക | കൃഷ്ണ | ഗോദാവരി | നർമദ"
          }
        />
        {raw && (
          <div className="import-preview">
            <strong>{accepted.length} ready to import</strong>
            {accepted.slice(0, 3).map((r) => (
              <p key={r.title}>
                {r.title} → {r.content}
              </p>
            ))}
            {skipped.length > 0 && (
              <p className="warning">
                Skipped duplicate or invalid lines{" "}
                {skipped.slice(0, 20).join(", ")}
                {skipped.length > 20 ? "…" : ""}. Fix the lines above before
                importing to keep them.
              </p>
            )}
            {tooMany && (
              <p className="warning">
                Import up to {limit} more in this batch.
              </p>
            )}
          </div>
        )}
        <div className="practice-links">
          <button
            className="button primary"
            disabled={!accepted.length || tooMany}
            onClick={save}
          >
            <BookmarkPlus size={16} />
            Import key points
          </button>
          <span role="status">{notice}</span>
        </div>
      </div>
    </details>
  );
}

export type Draft = {
  paper: Paper;
  id: string;
  picks: Record<number, number>;
  revealed: boolean;
  showKey: boolean;
  subject: string;
};
type PracticeProps = {
  data: State;
  history: History;
  draft: Draft | null;
  setDraft: Dispatch<SetStateAction<Draft | null>>;
  record: (r: Result[]) => void;
  log: (row: Record<string, unknown>) => void;
  goToPoints: () => void;
};
export function Practice({
  data,
  history,
  draft,
  setDraft,
  record,
  log,
  goToPoints,
}: PracticeProps) {
  const [source, setSource] = useState("Mixed subjects");
  const [count, setCount] = useState(20);
  const [last, setLast] = useState<string[]>([]);
  const mine = fromNotes(data.points, data.mistakes);
  const missed = [...cards, ...mine].filter(
    (c) => history[c.id]?.known === false,
  );
  const pool =
    source === "My notes & mistakes"
      ? mine
      : source === "Review missed"
        ? missed
        : source === "Mixed subjects"
          ? cards
          : cards.filter((c) => c.subject === source);
  const available = new Set(pool.map((c) => normalize(c.clue))).size;
  function start(paper: Paper, subject = "General") {
    if (!paper.items.length) return;
    setDraft({
      paper,
      id: uid(),
      picks: {},
      revealed: false,
      showKey: false,
      subject,
    });
    setLast(paper.items.map((item) => item.card.id));
    window.scrollTo({ top: 0 });
  }
  if (!draft)
    return (
      <div className="practice-home">
        <section className="panel set-library">
          <div className="set-heading">
            <span className="eyebrow">
              KERALA PSC &nbsp; / &nbsp; CPO + APB
            </span>
            <h2>Five practice papers</h2>
            <p>
              20 questions each · 20 minutes suggested · 100 distinct questions
            </p>
          </div>
          <div className="set-list">
            {series.map((paper, i) => {
              const done = data.mocks.some((m) => m.title === paper.name);
              return (
                <button
                  key={paper.name}
                  aria-label={"Open set " + letters[i]}
                  onClick={() => start(paper)}
                >
                  <span className="paper-badge">{letters[i]}</span>
                  <span className="grow">
                    <strong>{paper.name}</strong>
                    <small>
                      {done
                        ? "Score recorded · Practise again"
                        : "Mixed subjects"}
                    </small>
                  </span>
                  {done ? (
                    <CircleCheck size={19} />
                  ) : (
                    <span className="muted">Open</span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="paper-downloads">
            <a
              className="text-button"
              href="/practice/StudyDesk-Mock-Papers.pdf"
              download
            >
              <FileText size={16} />
              All papers PDF
            </a>
            <a
              className="text-button"
              href="/practice/StudyDesk-Answer-Key.pdf"
              download
            >
              <FileText size={16} />
              Answer key PDF
            </a>
          </div>
          <p className="practice-fine">
            Adapted from the supplied marked papers. The sets are for revision
            and do not follow the full official exam weighting.
          </p>
        </section>
        <section className="panel custom-set">
          <h2>Build a paper</h2>
          <p lang="ml">വിഷയം തിരഞ്ഞെടുത്ത് പുതിയൊരു ചോദ്യപേപ്പർ തയ്യാറാക്കൂ.</p>
          <label>
            Question source
            <select value={source} onChange={(e) => setSource(e.target.value)}>
              {[
                "Mixed subjects",
                "My notes & mistakes",
                "Review missed",
                ...subjects,
              ].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Paper length
            <select
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
            >
              {[5, 10, 20, 50, 100].map((n) => (
                <option key={n} value={n}>
                  {n} questions
                </option>
              ))}
            </select>
          </label>
          <div className="muted" role="status">
            {available ? (
              <>
                Using {Math.min(count, available)} of {available} unique
                questions.
                {pool.some((c) => !isMCQ(c)) && (
                  <p>
                    Without three distinct alternatives, a card becomes a
                    written question. Mark it yourself with the key.
                  </p>
                )}
              </>
            ) : source === "Review missed" ? (
              "Missed answers appear here after a round."
            ) : (
              "Add a question and answer under Key Points."
            )}
          </div>
          <button
            className="button primary"
            disabled={!available}
            onClick={() =>
              start(
                makePaper(pool, count, source + " practice", last),
                data.subjects.some((s) => s.name === source)
                  ? source
                  : "General",
              )
            }
          >
            <Shuffle size={17} />
            Make paper
          </button>
          <button className="text-button" onClick={goToPoints}>
            <BookmarkPlus size={16} />
            Import my notes
          </button>
        </section>
      </div>
    );
  const { paper, picks, revealed, showKey } = draft;
  const { items } = paper;
  const score = grade(items, picks);
  const logged = data.mocks.some((m) => m.id === draft.id);
  const mark = Number(data.settings.correct) || 1;
  const penalty = Number(data.settings.negative) || 0;
  const total = items.length;
  const scoreText = (score.correct * mark - score.incorrect * penalty).toFixed(
    2,
  );
  const duration = total === 100 ? 90 : total;
  function reveal() {
    if (!revealed && score.results.length) record(score.results);
    setDraft({ ...draft!, revealed: true, showKey: true });
    window.scrollTo({ top: 0 });
  }
  function pick(i: number, value: number) {
    if (revealed && items[i].options.length) return;
    const copy = { ...picks };
    if (copy[i] === value) delete copy[i];
    else copy[i] = value;
    setDraft({ ...draft!, picks: copy });
  }
  function recordScore() {
    log({
      id: draft!.id,
      title: paper.name,
      subject: draft!.subject,
      type: "Practice paper",
      total,
      mark,
      negative: penalty,
      max: total * mark,
      minutes: 0,
      correct: score.correct,
      incorrect: score.incorrect,
      unattempted: score.unattempted,
      remarks: "StudyDesk practice · " + total + " questions",
    });
  }
  return (
    <div className="paper-view">
      <div className="practice-links no-print">
        <button
          className="text-button"
          onClick={() => {
            if (
              !logged &&
              Object.keys(picks).length &&
              !window.confirm("Close this attempt without logging its score?")
            )
              return;
            setDraft(null);
            window.scrollTo({ top: 0 });
          }}
        >
          All papers
        </button>
        <span className="grow" />
        {revealed && (
          <button
            className="button"
            onClick={() => setDraft({ ...draft, showKey: !showKey })}
          >
            {showKey ? "View paper" : "View answer key"}
          </button>
        )}
        <button className="button" onClick={() => window.print()}>
          <Printer size={17} />
          {showKey ? "Print key" : "Print paper"}
        </button>
      </div>
      <article className="panel exam-sheet">
        <div className="sheet-heading">
          <div className="eyebrow">
            STUDYDESK &nbsp; / &nbsp;{" "}
            {showKey ? "ANSWER KEY" : "PRACTICE PAPER"}
          </div>
          <h2>{paper.name}</h2>
          <p>
            {total} questions · {duration} min suggested ·{" "}
            {items.some((it) => !it.card.source)
              ? "Includes personal study material"
              : "Adapted practice"}
          </p>
        </div>
        {!revealed && (
          <div className="exam-tools no-print">
            <span>
              {Object.keys(picks).length} selected · Tap again to clear
            </span>
            <button className="button primary" onClick={reveal}>
              Finish &amp; show key
            </button>
          </div>
        )}
        {showKey && (
          <div className="exam-tools no-print">
            <div aria-live="polite">
              <strong>
                {scoreText} / {+(total * mark).toFixed(2)}
              </strong>
              <p>
                {score.correct} correct · {score.incorrect} incorrect ·{" "}
                {score.unattempted} blank
              </p>
              <p>
                +{mark} correct · −{+penalty.toFixed(3)} incorrect
              </p>
            </div>
            {logged ? (
              <span>
                <Check size={17} /> Score logged
              </span>
            ) : (
              <button className="button primary" onClick={recordScore}>
                Record score
              </button>
            )}
          </div>
        )}
        {showKey && score.incorrect > 0 && (
          <p className="exam-alert no-print">
            Missed choices are ready in Activities → Review missed.
          </p>
        )}
        {showKey && items.some((i) => !i.options.length) && (
          <p className="exam-alert no-print">
            Check written answers below. Mark them here before recording the
            score.
          </p>
        )}
        {items.map(({ card, options }, i) => {
          const source = card.source,
            key = options.indexOf(card.answer),
            selected = picks[i];
          return (
            <section key={card.id} className="exam-entry">
              <div className="exam-no">{String(i + 1).padStart(2, "0")}</div>
              <div className="exam-copy">
                <h3 lang={card.subject === "English" ? "en" : "ml"}>
                  {card.clue}
                </h3>
                {showKey ? (
                  <>
                    <div className="key-answer">
                      <strong>
                        {options.length ? letters[key] + ". " : ""}
                        {card.answer}
                      </strong>
                      <p>{card.cue}</p>
                    </div>
                    {source && (
                      <PaperLink
                        className="qs-source"
                        href={sourcePath(source)}
                      >
                        <FileText size={14} />
                        {paperData[source.paper - 1][0]} · Q{source.question}
                      </PaperLink>
                    )}
                    {options.length > 0 ? (
                      <p
                        className={
                          "answer-feedback no-print " +
                          (selected === key ? "good" : "")
                        }
                      >
                        {selected === undefined
                          ? "Left blank"
                          : selected === key
                            ? "Correct"
                            : "Your choice · " +
                              letters[selected] +
                              " · " +
                              options[selected]}
                      </p>
                    ) : (
                      <div className="practice-links no-print">
                        {["Missed", "Remembered"].map((v, j) => (
                          <button
                            className="button"
                            disabled={logged}
                            key={v}
                            aria-pressed={selected === j}
                            onClick={() => {
                              if (selected !== j)
                                record([{ id: card.id, known: j === 1 }]);
                              if (selected !== j) pick(i, j);
                            }}
                          >
                            {v}
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                ) : options.length ? (
                  <div className="exam-options">
                    {options.map((opt, j) => (
                      <button
                        key={j}
                        className="paper-choice"
                        disabled={revealed}
                        aria-pressed={selected === j}
                        onClick={() => pick(i, j)}
                      >
                        <b>{letters[j]}</b>
                        <span>{opt}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="written-line">
                    <span className="no-print">
                      Write on paper, then self-check with the key.
                    </span>
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </article>
      <div className="practice-links no-print">
        {!revealed ? (
          <button className="button primary" onClick={reveal}>
            Finish paper
          </button>
        ) : (
          <button
            className="button"
            onClick={() => {
              if (
                !logged &&
                score.results.length &&
                !window.confirm("Start over without recording your score?")
              )
                return;
              start(paper, draft.subject);
            }}
          >
            <RotateCcw size={16} />
            Try again
          </button>
        )}
        <span className="muted">
          Record your score before reloading or signing out. The attempt stays
          open while you switch modules.
        </span>
      </div>
    </div>
  );
}
