export type Row = { id: string; [key: string]: any };
export type State = {
  activity?: Record<string, { known: boolean; attempts: number }>;
  settings: Record<string, any>;
  subjects: Row[];
  topics: Row[];
  tasks: Row[];
  notes: Row[];
  points: Row[];
  revisions: Row[];
  mocks: Row[];
  mistakes: Row[];
  sessions: Row[];
  timer: Record<string, any> | null;
};
export const syllabus: [string, string, string[]][] = [
  [
    "Kerala History",
    "ചരിത്രം",
    [
      "യൂറോപ്യന്മാരുടെ വരവും സംഭാവനകളും",
      "തിരുവിതാംകൂർ: മാർത്താണ്ഡവർമ്മ മുതൽ ശ്രീചിത്തിര തിരുനാൾ വരെ",
      "ദേശീയ പ്രസ്ഥാനങ്ങൾ കേരളത്തിൽ",
      "കേരള ചരിത്രത്തിന്റെ സാഹിത്യ സ്രോതസ്സുകൾ",
      "ഐക്യകേരള പ്രസ്ഥാനം",
      "1956-ന് ശേഷമുള്ള കേരളം",
    ],
  ],
  [
    "Indian History",
    "ചരിത്രം",
    [
      "ബ്രിട്ടീഷ് ആധിപത്യം",
      "1857-ലെ ഒന്നാം സ്വാതന്ത്ര്യസമരം",
      "ഇന്ത്യൻ നാഷണൽ കോൺഗ്രസ്",
      "സ്വദേശി പ്രസ്ഥാനം",
      "സാമൂഹിക പരിഷ്കരണ പ്രസ്ഥാനങ്ങൾ",
      "പത്രങ്ങളും സ്വാതന്ത്ര്യസമരവും",
      "ഗാന്ധിജിയും ദേശീയ പ്രസ്ഥാനവും",
      "സ്വാതന്ത്ര്യാനന്തര ഇന്ത്യയും സംസ്ഥാന പുനഃസംഘടനയും",
      "ശാസ്ത്രം, വിദ്യാഭ്യാസം, വിദേശനയം",
    ],
  ],
  [
    "World History",
    "ചരിത്രം",
    [
      "ഇംഗ്ലണ്ടിലെ മഹത്തായ വിപ്ലവം",
      "അമേരിക്കൻ സ്വാതന്ത്ര്യസമരം",
      "ഫ്രഞ്ച് വിപ്ലവം",
      "റഷ്യൻ വിപ്ലവം",
      "ചൈനീസ് വിപ്ലവം",
      "രണ്ടാം ലോകയുദ്ധാനന്തര ലോകം",
      "ഐക്യരാഷ്ട്ര സംഘടനയും അന്താരാഷ്ട്ര സംഘടനകളും",
    ],
  ],
  [
    "Kerala Renaissance",
    "നവോത്ഥാനം",
    [
      "കേരളത്തിലെ സാമൂഹിക മത നവോത്ഥാന പ്രസ്ഥാനങ്ങൾ",
      "ശ്രീനാരായണ ഗുരു, ചട്ടമ്പി സ്വാമികൾ",
      "അയ്യങ്കാളി, വൈകുണ്ഠസ്വാമികൾ",
      "നവോത്ഥാന സംഘടനകളും സമരങ്ങളും",
    ],
  ],
  [
    "Geography",
    "ഭൂമിശാസ്ത്രം",
    [
      "ഭൂമിയുടെ ഘടനയും പാറകളും",
      "അന്തരീക്ഷം, മർദ്ദം, കാറ്റ്, ഋതുക്കൾ",
      "മലിനീകരണം, ആഗോള താപനം",
      "ഭൂപടങ്ങൾ, GIS, വിദൂര സംവേദനം",
      "മഹാസമുദ്രങ്ങൾ, ഭൂഖണ്ഡങ്ങൾ",
      "ഇന്ത്യയുടെ ഭൂപ്രകൃതിയും നദികളും",
      "ഇന്ത്യൻ കാലാവസ്ഥയും സസ്യപ്രകൃതിയും",
      "കൃഷി, ധാതുക്കൾ, വ്യവസായം, ഗതാഗതം",
      "കേരള ജില്ലകളും നദികളും",
      "കേരള കാലാവസ്ഥ, വന്യജീവി, കൃഷി",
      "കേരള വ്യവസായവും ഗതാഗതവും",
    ],
  ],
  [
    "Economics",
    "ധനതത്വശാസ്ത്രം",
    [
      "ഇന്ത്യൻ സാമ്പത്തിക രംഗം",
      "പഞ്ചവത്സര പദ്ധതികൾ, ആസൂത്രണ കമ്മീഷൻ",
      "നീതി ആയോഗ്, സാമ്പത്തിക പരിഷ്കാരങ്ങൾ",
      "ധനകാര്യ സ്ഥാപനങ്ങൾ",
      "കൃഷി, ഹരിത വിപ്ലവം",
    ],
  ],
  [
    "Indian Constitution",
    "ഭരണഘടന",
    [
      "ഭരണഘടനാ നിർമ്മാണ സമിതി",
      "ആമുഖവും പൗരത്വവും",
      "മൗലികാവകാശങ്ങൾ",
      "നിർദ്ദേശക തത്ത്വങ്ങളും മൗലിക കടമകളും",
      "നിയമനിർമ്മാണ, കാര്യനിർവഹണ, നീതിന്യായ വിഭാഗങ്ങൾ",
      "ഭേദഗതികൾ 42, 44, 52, 73, 74, 86, 91",
      "പഞ്ചായത്തീരാജ്",
      "ഭരണഘടനാ സ്ഥാപനങ്ങൾ",
      "യൂണിയൻ, സ്റ്റേറ്റ്, കൺകറന്റ് ലിസ്റ്റുകൾ",
    ],
  ],
  [
    "Kerala Administration",
    "കേരള ഭരണം",
    [
      "കേരള സിവിൽ സർവീസും ഭരണഘടനാ സ്ഥാപനങ്ങളും",
      "വിവിധ കമ്മീഷനുകളും ആസൂത്രണവും",
      "ദുരന്തനിവാരണം, തണ്ണീർത്തട സംരക്ഷണം",
      "തൊഴിൽ, ഗ്രാമീണ തൊഴിൽ പദ്ധതികൾ",
      "ഭൂപരിഷ്കരണം",
      "സാമൂഹിക ക്ഷേമവും സാമൂഹിക സുരക്ഷയും",
    ],
  ],
  [
    "Biology",
    "ജീവശാസ്ത്രം",
    [
      "മനുഷ്യ ശരീരം",
      "ജീവകങ്ങളും ധാതുക്കളും",
      "സാംക്രമിക രോഗങ്ങളും രോഗകാരികളും",
      "കേരളത്തിലെ ആരോഗ്യ ക്ഷേമം",
      "ജീവിതശൈലീ രോഗങ്ങൾ",
      "പരിസ്ഥിതിയും ആരോഗ്യവും",
    ],
  ],
  [
    "Physics",
    "ഭൗതികശാസ്ത്രം",
    [
      "ദ്രവ്യം, യൂണിറ്റുകൾ, അളവുകൾ",
      "ചലനവും ന്യൂട്ടന്റെ നിയമങ്ങളും",
      "ISRO ബഹിരാകാശ നേട്ടങ്ങൾ",
      "പ്രകാശം, ലെൻസ്, ദർപ്പണം",
      "ശബ്ദവും തരംഗങ്ങളും",
      "ബലം, ഘർഷണം, സമ്മർദ്ദം",
      "ഊർജം, വൈദ്യുതി, കാന്തികത",
    ],
  ],
  [
    "Chemistry",
    "രസതന്ത്രം",
    [
      "ആറ്റം, തന്മാത്ര, മൂലകങ്ങൾ",
      "രാസപ്രവർത്തനങ്ങൾ, ലായനികൾ, മിശ്രിതങ്ങൾ",
      "ലോഹങ്ങൾ, അലോഹങ്ങൾ, ലോഹസങ്കരങ്ങൾ",
      "ആസിഡുകൾ, ആൽക്കലികൾ, pH",
    ],
  ],
  [
    "Arts, Sports & Literature",
    "കല, കായികം, സാഹിത്യം",
    [
      "കേരളത്തിലെ കലാരൂപങ്ങളും സ്ഥാപനങ്ങളും",
      "കായികതാരങ്ങളും പുരസ്കാരങ്ങളും",
      "ട്രോഫികൾ, കളി നിയമങ്ങൾ",
      "ഒളിമ്പിക്സ്, ഏഷ്യൻ ഗെയിംസ്",
      "മലയാള സാഹിത്യ പ്രസ്ഥാനങ്ങൾ",
      "കൃതികളും കർത്താക്കളും, തൂലികാനാമങ്ങൾ",
      "മലയാള പത്രപ്രവർത്തനം, സാഹിത്യ പുരസ്കാരങ്ങൾ",
      "മലയാള സിനിമ",
      "കേരള സാംസ്കാരിക കേന്ദ്രങ്ങളും ഉത്സവങ്ങളും",
    ],
  ],
  [
    "Special Topics",
    "പ്രത്യേക വിഷയങ്ങൾ",
    [
      "Bharatiya Nyaya Sanhita 2023 — definitions & punishments",
      "BNS — general exceptions & private defence",
      "BNS — offences against women and children",
      "BNS — offences affecting human body",
      "BNS — public tranquillity, public servants, property",
      "Bharatiya Nagarik Suraksha Sanhita 2023 — definitions and police powers",
      "BNSS — arrest, search and investigation",
      "BNSS — procedures and preventive action",
      "Bharatiya Sakshya Adhiniyam 2023 — evidence",
      "BSA — relevancy and facts",
      "Kerala Police Act 2011",
      "NDPS Act 1985",
      "POCSO Act 2012",
      "Information Technology Act",
      "Right to Information Act",
    ],
  ],
  [
    "Mathematics",
    "ലഘുഗണിതം",
    [
      "സംഖ്യകളും അടിസ്ഥാന ക്രിയകളും",
      "ഭിന്നസംഖ്യകളും ദശാംശവും",
      "ശതമാനം",
      "ലാഭവും നഷ്ടവും",
      "സാധാരണ പലിശയും കൂട്ടുപലിശയും",
      "അംശബന്ധവും അനുപാതവും",
      "സമയവും ദൂരവും",
      "സമയവും പ്രവൃത്തിയും",
      "ശരാശരി",
      "കൃത്യാങ്കങ്ങൾ",
      "ചുറ്റളവ്, വിസ്തീർണം, വ്യാപ്തം",
      "ശ്രേണികൾ",
    ],
  ],
  [
    "Mental Ability",
    "മാനസിക ശേഷി",
    [
      "സംഖ്യാ അക്ഷര ശ്രേണികൾ",
      "ഗണിത ചിഹ്നങ്ങൾ",
      "സ്ഥാന നിർണയം",
      "സമാന ബന്ധങ്ങൾ, ഒറ്റയാനെ കണ്ടെത്തുക",
      "സംഖ്യാവലോകനം",
      "കോഡിംഗ് ഡീകോഡിംഗ്",
      "കുടുംബ ബന്ധങ്ങൾ",
      "ദിശാബോധം",
      "ക്ലോക്ക്, പ്രതിബിംബം, കോണുകൾ",
      "കലണ്ടറും തീയതിയും",
      "ക്ലറിക്കൽ ശേഷി",
    ],
  ],
  [
    "English",
    "General English",
    [
      "Sentence types and parts of speech",
      "Subject–verb agreement and articles",
      "Auxiliaries and question tags",
      "Infinitives and gerunds",
      "Tenses and conditionals",
      "Prepositions and correlatives",
      "Direct/indirect speech",
      "Active/passive voice",
      "Sentence correction and comparison",
      "Singular/plural, gender and collective nouns",
      "Word formation, compounds",
      "Synonyms, antonyms, phrasal verbs",
      "One-word substitution, confused words",
      "Spelling, idioms, abbreviations",
    ],
  ],
  [
    "Malayalam",
    "മലയാളം",
    [
      "പദശുദ്ധിയും വാക്യശുദ്ധിയും",
      "പരിഭാഷയും ഒറ്റപ്പദവും",
      "പര്യായവും വിപരീതപദവും",
      "ശൈലികളും പഴഞ്ചൊല്ലുകളും",
      "സമാനപദം",
      "ചേർത്തെഴുത്തും പിരിച്ചെഴുത്തും",
      "സ്ത്രീലിംഗം, പുല്ലിംഗം, വചനം",
      "ഘടകപദം",
    ],
  ],
  [
    "Current Affairs",
    "ആനുകാലികം",
    ["ദൈനംദിന ആനുകാലിക വിഷയങ്ങൾ", "ആഴ്ചതോറുമുള്ള ആവർത്തനം"],
  ],
];
export const paperData = [
  ["58/2026-M", "20 Jun 2026", "Police Constable / Woman Police Constable", 99],
  [
    "92/2025-M",
    "26 Jul 2025",
    "Assistant Sub Inspector / Police Constable",
    100,
  ],
  ["88/2025-M", "19 Jul 2025", "Woman Police Constable", 100],
  ["078/2024-M", "29 Jun 2024", "Woman Police Constable", 100],
  ["066/2024-M", "08 Jun 2024", "Police Constable (Trainee)", 96],
  [
    "127/2023-M",
    "22 Jul 2023",
    "Police Constable (Armed Police Battalion)",
    96,
  ],
  [
    "123/2023-M",
    "15 Jul 2023",
    "Police Constable (Armed Police Battalion)",
    100,
  ],
  [
    "111/2023-M",
    "08 Jul 2023",
    "Woman Police Constable / Police Constable",
    100,
  ],
  ["084/2022-M", "27 Aug 2022", "Plus Two Level Prelims — Stage II", 100],
  ["080/2022-M", "06 Aug 2022", "Plus Two Level Prelims — Stage I", 100],
  ["088/2022-M", "17 Sep 2022", "Plus Two Level Prelims — Stage III", 100],
  ["042/2021-M", "18 Apr 2021", "Plus Two Level Prelims — Stage II", 100],
  ["041/2021-M", "10 Apr 2021", "Plus Two Level Prelims — Stage I", 100],
] as const;
export const weights = [
  ["History", 5],
  ["Geography", 5],
  ["Economics", 5],
  ["Constitution", 8],
  ["Kerala Administration", 3],
  ["Biology", 4],
  ["Physics", 3],
  ["Chemistry", 3],
  ["Arts, Sports & Literature", 4],
  ["Current Affairs", 10],
  ["Maths & Mental Ability", 10],
  ["English", 10],
  ["Malayalam", 10],
  ["Special Topics", 20],
] as const;
export const weekday = [
  ["06:00", "06:15", "Previous day revision", "15"],
  ["06:15", "07:15", "Main subject", "60"],
  ["07:15", "07:30", "Current affairs", "15"],
  ["19:30", "20:45", "Main subject", "75"],
  ["21:15", "22:00", "Maths & reasoning", "45"],
  ["22:00", "22:25", "English / Malayalam", "25"],
  ["22:25", "22:45", "Daily MCQ practice", "20"],
  ["22:45", "23:00", "Mistake analysis", "15"],
];
export const sunday = [
  ["06:00", "07:30", "Weekly revision", "90"],
  ["09:00", "10:30", "Mock test", "90"],
  ["10:45", "11:45", "Mock test analysis", "60"],
  ["14:00", "15:30", "Backlog & weak topics", "90"],
  ["19:30", "20:30", "Previous year questions", "60"],
  ["20:30", "21:00", "Current affairs revision", "30"],
];
export const today = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
export const addDays = (d: string, n: number) =>
  new Date(Date.parse(d + "T12:00:00Z") + n * 86400000)
    .toISOString()
    .slice(0, 10);
export const diff = (a: string, b: string) =>
  Math.round((Date.parse(a) - Date.parse(b)) / 86400000);
export function stages(start: string, end: string) {
  const days = Math.max(1, diff(end, start) + 1);
  const a = Math.max(1, Math.round((days * 85) / 154));
  const b = Math.min(days - a, Math.round((days * 41) / 154));
  return [
    { label: "Learning", first: start, last: addDays(start, a - 1), days: a },
    {
      label: "Practice",
      first: addDays(start, a),
      last: addDays(start, a + b - 1),
      days: b,
    },
    {
      label: "Final revision",
      first: addDays(start, a + b),
      last: end,
      days: days - a - b,
    },
  ].filter((t) => t.days > 0);
}
export function phase(d: string, start = "2026-12-21", end = "2027-05-23") {
  return d < start
    ? "Before start"
    : stages(start, end).find((s) => d <= s.last)?.label ||
        "Preparation complete";
}
export const uid = () => crypto.randomUUID();
export const niceDate = (d: string) =>
  new Date(d + "T12:00:00Z").toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
export function buildPlan(settings: Record<string, any>, topics: Row[]): Row[] {
  const core = topics.filter(
    (t) =>
      ![
        "Mathematics",
        "Mental Ability",
        "English",
        "Malayalam",
        "Current Affairs",
      ].includes(t.subject),
  );
  const math = topics.filter((t) =>
      ["Mathematics", "Mental Ability"].includes(t.subject),
    ),
    languages = topics.filter((t) =>
      ["English", "Malayalam"].includes(t.subject),
    );
  const rows: Row[] = [];
  let lesson = 0;
  const count = Math.max(
    0,
    Math.min(365, diff(settings.end, settings.start) + 1),
  );
  for (let i = 0; i < count; i++) {
    const date = addDays(settings.start, i),
      sun = new Date(date + "T12:00:00Z").getUTCDay() === 0,
      p = phase(date, settings.start, settings.end);
    const sched = sun ? settings.sunday : settings.weekday;
    const topic = core[(lesson * 2) % Math.max(core.length, 1)],
      other = core[(lesson * 2 + 1) % Math.max(core.length, 1)];
    for (let j = 0; j < sched.length; j++) {
      let [start, end, title, duration] = sched[j],
        subject = "General",
        content = title;
      if (!sun) {
        const assigned =
          j === 1
            ? topic
            : j === 3
              ? other
              : j === 4
                ? math[lesson % Math.max(math.length, 1)]
                : j === 5
                  ? languages[lesson % Math.max(languages.length, 1)]
                  : null;
        if (assigned) {
          subject = assigned.subject;
          content =
            p === "Learning" ? assigned.title : p + " · " + assigned.title;
        } else if (j === 2) {
          subject = "Current Affairs";
          content = "ദൈനംദിന വാർത്തകൾ";
        } else if (j === 0) {
          content = "മുൻദിവസത്തെ പഠനവിഷയങ്ങൾ";
        } else if (j === 6) {
          content = "PYQ / external practice";
        }
      } else if (j === 4) {
        content = "Answer-marked question papers";
      } else if (j === 5) {
        subject = "Current Affairs";
        content = "ആഴ്ചയിലെ ആനുകാലികം";
      }
      rows.push({
        id: "plan-" + date + "-" + j,
        date,
        start,
        end,
        title,
        subject,
        topic: content,
        duration: Number(duration),
        actual: 0,
        status: "Pending",
        priority: "Normal",
        remarks: "",
      });
    }
    if (!sun) lesson++;
  }
  return rows;
}
export function initial(name = "Student", start = "2026-12-21"): State {
  const settings = {
    name,
    exam: "Kerala PSC CPO / APB 2027",
    start,
    end: addDays(start, 153),
    expected: start === "2026-12-21" ? "May–June 2027 (unverified)" : "",
    daily: 270,
    weekly: 2040,
    cutoff: 49,
    minimum: 65,
    target: 80,
    correct: 1,
    negative: 1 / 3,
    intervals: [1, 3, 7, 15, 30],
    theme: "Light",
    weekday,
    sunday,
  };
  const subjects = syllabus.map(([name, ml], i) => ({ id: "s" + i, name, ml }));
  const topics = syllabus.flatMap(([subject, ml, items], i) =>
    items.map((title, j) => ({
      id: "t" + i + "-" + j,
      subject,
      title,
      status: "Not Started",
      priority: "Normal",
      difficulty: "Medium",
      confidence: "Not rated",
      completed: "",
      description: "",
      source: "Supplied Police Constable syllabus",
    })),
  );
  return {
    settings,
    subjects,
    topics,
    tasks: buildPlan(settings, topics),
    notes: [],
    points: [],
    revisions: [],
    mocks: [],
    mistakes: [],
    sessions: [],
    timer: null,
  };
}
