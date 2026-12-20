// Short recall prompts adapted from the user's marked papers. Pages refer
// to the PDF viewer in each split file, not the printed footer number.
export type Mode = "flash" | "word" | "pairs" | "flip" | "verify" | "type";
export type Card = {
  id: string;
  subject: string;
  clue: string;
  answer: string;
  cue: string;
  source?: { paper: number; page: number; question: number };
  alternatives?: string[];
};
export type History = Record<string, { attempts: number; known: boolean }>;
export type Result = { id: string; known: boolean };
type Line = [
  number,
  number,
  number,
  string,
  string,
  string,
  string,
  string,
  string,
];
function group(subject: string, lines: Line[]): Card[] {
  return lines.map(([paper, page, question, clue, answer, cue, a, b, d]) => ({
    id: [paper, question, answer].join("-").replace(/[.$]/g, "_"),
    subject,
    clue,
    answer,
    cue,
    source: { paper, page, question },
    alternatives: [a, b, d],
  }));
}

export const cards: Card[] = [
  ...group("Kerala History", [
    [
      9,
      2,
      1,
      "ഇന്ത്യയിൽ ആദ്യം ആധിപത്യം നേടിയ യൂറോപ്യർ?",
      "പോർച്ചുഗീസുകാർ",
      "ആദ്യം പോർച്ചുഗൽ",
      "ഡച്ചുകാർ",
      "ഫ്രഞ്ചുകാർ",
      "ബ്രിട്ടീഷുകാർ",
    ],
    [
      2,
      2,
      1,
      "കുളച്ചലിൽ ഡച്ചുകാരെ തോൽപ്പിച്ച രാജാവ്?",
      "മാർത്താണ്ഡവർമ്മ",
      "കുളച്ചൽ · 1741",
      "ആയില്യം തിരുനാൾ",
      "സ്വാതി തിരുനാൾ",
      "ധർമ്മരാജ",
    ],
    [
      2,
      2,
      1,
      "കുളച്ചൽ യുദ്ധം നടന്ന വർഷം?",
      "1741",
      "കുളച്ചൽ · മാർത്താണ്ഡവർമ്മ",
      "1721",
      "1757",
      "1792",
    ],
    [
      1,
      2,
      3,
      "കേരളത്തിൽ നേരിട്ട് ബ്രിട്ടീഷ് ഭരണമുണ്ടായിരുന്ന പ്രദേശം?",
      "മലബാർ",
      "ബ്രിട്ടീഷ് ഭരണം · മലബാർ",
      "കൊച്ചി",
      "തിരുവിതാംകൂർ",
      "തിരുവിതാംകൂറും കൊച്ചിയും",
    ],
    [
      3,
      2,
      2,
      "പണ്ടാരപ്പാട്ട വിളംബരം ആരുടെ ഭരണകാലത്ത്?",
      "ആയില്യം തിരുനാൾ",
      "പണ്ടാരപ്പാട്ടം · ആയില്യം",
      "മാർത്താണ്ഡവർമ്മ",
      "ശ്രീചിത്തിര തിരുനാൾ",
      "വിശാഖം തിരുനാൾ",
    ],
    [
      6,
      2,
      4,
      "നാട്ടുക്കൂട്ടം ഇളക്കം നയിച്ചത് ആര്?",
      "വേലുത്തമ്പി ദളവ",
      "ഇളക്കം · വേലുത്തമ്പി",
      "പാലിയത്തച്ചൻ",
      "പഴശ്ശിരാജ",
      "കുഞ്ഞാലി മരക്കാർ",
    ],
    [
      11,
      2,
      3,
      "ആദ്യ മലബാർ ജില്ലാ കോൺഗ്രസ് സമ്മേളനത്തിന്റെ അധ്യക്ഷ?",
      "ആനി ബസന്റ്",
      "ആദ്യ സമ്മേളനം · ആനി",
      "സരോജിനി നായിഡു",
      "അക്കാമ്മ ചെറിയാൻ",
      "സുചേതാ കൃപലാനി",
    ],
  ]),
  ...group("Indian History", [
    [
      6,
      2,
      5,
      "സൂറത്തിലെ ആദ്യ ഇംഗ്ലീഷ് ഫാക്ടറിക്ക് അനുമതി നൽകിയ ചക്രവർത്തി?",
      "ജഹാംഗീർ",
      "സൂറത്ത് · ജഹാംഗീർ",
      "അക്ബർ",
      "ഷാജഹാൻ",
      "ഔറംഗസേബ്",
    ],
    [
      9,
      2,
      4,
      "1857-ലെ കലാപകാലത്തെ ഗവർണർ ജനറൽ?",
      "കാനിങ് പ്രഭു",
      "കലാപം · കാനിങ്",
      "ഡൽഹൗസി പ്രഭു",
      "വെല്ലസ്ലി പ്രഭു",
      "കഴ്സൺ പ്രഭു",
    ],
    [
      3,
      2,
      5,
      "സൈനിക സഹായ വ്യവസ്ഥ നടപ്പാക്കിയത് ആര്?",
      "വെല്ലസ്ലി പ്രഭു",
      "സൈനിക സഹായം · വെല്ലസ്ലി",
      "കാനിങ് പ്രഭു",
      "റിപ്പൺ പ്രഭു",
      "വില്യം ബെന്റിക്",
    ],
    [
      4,
      2,
      2,
      "രണ്ടാം വട്ടമേശ സമ്മേളനം നടന്ന വർഷം?",
      "1931",
      "രണ്ടാം വട്ടമേശ · 31",
      "1930",
      "1932",
      "1935",
    ],
    [
      4,
      2,
      2,
      "ബർദോളി സത്യഗ്രഹം നടന്ന വർഷം?",
      "1928",
      "ബർദോളി · 28",
      "1922",
      "1931",
      "1930",
    ],
    [
      4,
      2,
      2,
      "ഗാന്ധിജി നിസ്സഹകരണ പ്രസ്ഥാനം നിർത്തിയ വർഷം?",
      "1922",
      "നിസ്സഹകരണം നിർത്തി · 22",
      "1920",
      "1928",
      "1924",
    ],
    [
      13,
      2,
      3,
      "കപ്പലോടിയ തമിഴൻ എന്നറിയപ്പെട്ടത് ആര്?",
      "വി. ഒ. ചിദംബരം പിള്ള",
      "കപ്പൽ · വി. ഒ. സി.",
      "സുബ്രഹ്മണ്യ ഭാരതി",
      "രാജഗോപാലാചാരി",
      "പെരിയാർ",
    ],
    [
      12,
      2,
      3,
      "മൗലാനാ ആസാദ് ആരംഭിച്ച പത്രം?",
      "അൽഹിലാൽ",
      "ആസാദ് · അൽഹിലാൽ",
      "കേസരി",
      "യങ് ഇന്ത്യ",
      "ഹരിജൻ",
    ],
  ]),
  ...group("World History", [
    [
      1,
      2,
      1,
      "ചൈനയിലെ Great Leap Forward ആരുടെ പദ്ധതി?",
      "മാവോ സെതൂങ്",
      "ചൈന · മാവോ",
      "ലെനിൻ",
      "സ്റ്റാലിൻ",
      "സൺ യാത് സെൻ",
    ],
    [
      1,
      2,
      5,
      "ചൈനീസ് കമ്മ്യൂണിസ്റ്റ് പാർട്ടി രൂപം കൊണ്ട വർഷം?",
      "1921",
      "ചൈന · 21",
      "1917",
      "1949",
      "1935",
    ],
    [
      2,
      2,
      5,
      "ഐക്യരാഷ്ട്ര സംഘടന നിലവിൽ വന്ന വർഷം?",
      "1945",
      "ഒക്ടോബർ 24 · 1945",
      "1919",
      "1948",
      "1950",
    ],
    [
      3,
      2,
      1,
      "ഫ്രഞ്ച് വിപ്ലവത്തിന്റെ പ്രവാചകൻ?",
      "റൂസോ",
      "ഫ്രാൻസ് · റൂസോ",
      "വോൾട്ടയർ",
      "മോണ്ടെസ്ക്യൂ",
      "ലോക്ക്",
    ],
    [
      3,
      2,
      3,
      "റഷ്യയിലെ ഒക്ടോബർ വിപ്ലവം നടന്ന വർഷം?",
      "1917",
      "റഷ്യ · 17",
      "1905",
      "1921",
      "1924",
    ],
    [
      13,
      2,
      4,
      "ലാറ്റിനമേരിക്കയുടെ വിമോചകൻ?",
      "സൈമൺ ബൊളിവർ",
      "ലാറ്റിനമേരിക്ക · ബൊളിവർ",
      "ഫിഡൽ കാസ്ട്രോ",
      "ജോർജ് വാഷിങ്ടൺ",
      "നെൽസൺ മണ്ടേല",
    ],
  ]),
  ...group("Geography", [
    [
      7,
      2,
      9,
      "കബനി ഏത് നദിയുടെ പോഷകനദി?",
      "കാവേരി",
      "ക – ക · കബനി, കാവേരി",
      "കൃഷ്ണ",
      "ഗോദാവരി",
      "നർമദ",
    ],
    [
      8,
      2,
      7,
      "മൗണ്ട് അബു ഏത് സംസ്ഥാനത്ത്?",
      "രാജസ്ഥാൻ",
      "അബു · രാജസ്ഥാൻ",
      "ഗുജറാത്ത്",
      "ഉത്തരാഖണ്ഡ്",
      "മധ്യപ്രദേശ്",
    ],
    [
      9,
      2,
      5,
      "ഏറ്റവും കൂടുതൽ സമുദ്രദ്വീപുകളുള്ള സമുദ്രം?",
      "പസഫിക്",
      "ദ്വീപുകൾ · പസഫിക്",
      "അറ്റ്ലാന്റിക്",
      "ഇന്ത്യൻ മഹാസമുദ്രം",
      "ആർട്ടിക്",
    ],
    [
      9,
      2,
      7,
      "ട്രോപ്പോസ്ഫിയറിനും സ്ട്രാറ്റോസ്ഫിയറിനും ഇടയിലെ അതിർത്തി?",
      "ട്രോപ്പോപാസ്",
      "ട്രോപ്പോ അവസാനം · പാസ്",
      "സ്ട്രാറ്റോപാസ്",
      "മീസോപാസ്",
      "മാഗ്നറ്റോസ്ഫിയർ",
    ],
    [
      10,
      2,
      1,
      "അന്റാർട്ടിക്കയിലെ ഇന്ത്യയുടെ രണ്ടാമത്തെ ഗവേഷണകേന്ദ്രം?",
      "മൈത്രി",
      "രണ്ടാമത് · മൈത്രി",
      "ഭാരതി",
      "ദക്ഷിണ ഗംഗോത്രി",
      "വിക്രം സാരാഭായ്",
    ],
    [
      10,
      2,
      4,
      "സിയാച്ചിൻ ഹിമാനിയിൽ നിന്ന് ഉത്ഭവിക്കുന്ന നദി?",
      "നുബ്ര",
      "സിയാച്ചിൻ · നുബ്ര",
      "സത്‌ലജ്",
      "രവി",
      "ഗംഗ",
    ],
    [
      11,
      2,
      7,
      "തൂവൽ പോലുള്ള ഉയർന്ന മേഘങ്ങൾ?",
      "സിറസ്",
      "തൂവൽ · സിറസ്",
      "ക്യുമുലസ്",
      "സ്ട്രാറ്റസ്",
      "നിംബോസ്ട്രാറ്റസ്",
    ],
    [
      13,
      2,
      8,
      "ബംഗ്ലാദേശിൽ ബ്രഹ്മപുത്രയുടെ പേര്?",
      "ജമുന",
      "ബ്രഹ്മപുത്ര · ജമുന",
      "പത്മ",
      "മേഘ്ന",
      "തീസ്റ്റ",
    ],
  ]),
  ...group("Indian Constitution", [
    [
      1,
      4,
      19,
      "ഇന്ത്യയിൽ ഭരണഘടനാ ദിനം എന്നാണ്?",
      "നവംബർ 26",
      "നവംബർ · 26",
      "ജനുവരി 26",
      "ഓഗസ്റ്റ് 15",
      "ഒക്ടോബർ 2",
    ],
    [
      1,
      5,
      24,
      "മിനി ഭരണഘടന എന്നറിയപ്പെടുന്ന ഭേദഗതി?",
      "42-ാം ഭേദഗതി",
      "മിനി · 42",
      "44-ാം ഭേദഗതി",
      "73-ാം ഭേദഗതി",
      "86-ാം ഭേദഗതി",
    ],
    [
      1,
      5,
      25,
      "പൗരത്വം വിവരിക്കുന്ന ഭാഗം?",
      "ഭാഗം II",
      "പൗരത്വം · രണ്ട്",
      "ഭാഗം III",
      "ഭാഗം IV",
      "ഭാഗം I",
    ],
    [
      1,
      5,
      26,
      "സ്വാതന്ത്ര്യം, സമത്വം, സാഹോദര്യം എന്നീ ആശയങ്ങൾ ഏത് രാജ്യത്തുനിന്ന്?",
      "ഫ്രാൻസ്",
      "മൂന്ന് ആശയങ്ങൾ · ഫ്രാൻസ്",
      "അയർലൻഡ്",
      "കാനഡ",
      "ബ്രിട്ടൻ",
    ],
  ]),
  ...group("Science", [
    [
      1,
      6,
      34,
      "മനുഷ്യരിൽ യഥാർഥ വാരിയെല്ലുകൾ എത്ര ജോഡി?",
      "7 ജോഡി",
      "ആദ്യ ഏഴ് ജോഡി",
      "5 ജോഡി",
      "12 ജോഡി",
      "10 ജോഡി",
    ],
    [
      1,
      7,
      40,
      "മഴവില്ല് കാണുമ്പോൾ സൂര്യൻ നമ്മുടെ ഏത് വശത്ത്?",
      "പിന്നിൽ",
      "മുന്നിൽ മഴവില്ല് · പിന്നിൽ സൂര്യൻ",
      "മുന്നിൽ",
      "നേരെ മുകളിൽ",
      "വലതുവശത്ത്",
    ],
    [
      1,
      7,
      42,
      "വജ്രവും ഗ്രാഫൈറ്റും ഏത് മൂലകത്തിന്റെ രൂപാന്തരങ്ങൾ?",
      "കാർബൺ",
      "വജ്രം, ഗ്രാഫൈറ്റ് · C",
      "സിലിക്കൺ",
      "സൾഫർ",
      "ഫോസ്ഫറസ്",
    ],
    [
      1,
      8,
      44,
      "സ്ഥിരോഷ്മാവിൽ വാതകത്തിന്റെ മർദവും വ്യാപ്തവും വിപരീത അനുപാതത്തിൽ. നിയമം?",
      "ബോയിൽ നിയമം",
      "PV = സ്ഥിരം",
      "ചാൾസ് നിയമം",
      "ഓം നിയമം",
      "പാസ്കൽ നിയമം",
    ],
    [
      12,
      2,
      7,
      "മാർബിൾ ഏത് തരം ശില?",
      "കായാന്തരിത ശില",
      "രൂപം മാറിയ ശില · മാർബിൾ",
      "ആഗ്നേയ ശില",
      "അവസാദ ശില",
      "ബാഹ്യ ആഗ്നേയ ശില",
    ],
  ]),
  ...group("Maths & reasoning", [
    [
      1,
      9,
      51,
      "4ˣ = 256 ആണെങ്കിൽ x എത്ര?",
      "4",
      "4 × 4 × 4 × 4 = 256",
      "6",
      "8",
      "5",
    ],
    [
      1,
      9,
      55,
      "20-ന്റെ 16⅔% എത്ര?",
      "10/3",
      "16⅔% = 1/6 · 20 ÷ 6",
      "50/3",
      "52/3",
      "100/3",
    ],
    [
      1,
      9,
      56,
      "14 + 6 ÷ 2 × 4 − 3 = ?",
      "23",
      "ആദ്യം 6 ÷ 2 × 4 = 12",
      "17",
      "37",
      "27",
    ],
    [
      1,
      9,
      58,
      "3 മണി 15 മിനിറ്റിൽ സൂചികൾക്കിടയിലെ ചെറിയ കോൺ?",
      "7.5°",
      "മണിക്കൂർ സൂചി · 15 × 0.5°",
      "0°",
      "4.5°",
      "15°",
    ],
    [
      1,
      9,
      60,
      "DELHI എന്നത് EFMIJ ആയാൽ KOLLAM എങ്ങനെ എഴുതാം?",
      "LPMMBN",
      "ഓരോ അക്ഷരത്തിനും തൊട്ടടുത്ത അക്ഷരം",
      "JNMMBN",
      "LNMMBM",
      "LONNBN",
    ],
  ]),
  ...group("English", [
    [
      1,
      10,
      68,
      "Opposite of ‘repudiate’?",
      "Accept",
      "Repudiate = reject",
      "Deny",
      "Refuse",
      "Reject",
    ],
    [
      1,
      10,
      69,
      "‘Sine die’ means …",
      "Indefinitely",
      "No date fixed",
      "Immediately",
      "Daily",
      "Briefly",
    ],
    [
      1,
      10,
      70,
      "The furniture ___ brought from Italy yesterday.",
      "was",
      "Furniture takes a singular verb",
      "were",
      "are",
      "is",
    ],
    [
      1,
      10,
      64,
      "A person with old-fashioned habits?",
      "Fuddy-duddy",
      "Fuddy-duddy · old-fashioned",
      "Optimist",
      "Novice",
      "Extrovert",
    ],
    [
      1,
      10,
      67,
      "Correct the spelling of ‘nocturnel’.",
      "Nocturnal",
      "Night · ends in -al",
      "Nocturnul",
      "Nocturnil",
      "Nocturnol",
    ],
  ]),
  ...group("Malayalam", [
    [
      1,
      11,
      71,
      "ശീകരം എന്നതിന്റെ സമാനപദം?",
      "ജലകണം",
      "ശീകരം · ഒരു തുള്ളി",
      "ശൈത്യം",
      "തണുപ്പ്",
      "കാറ്റ്",
    ],
    [
      1,
      11,
      73,
      "അണിയം എന്നതിന്റെ വിപരീതം?",
      "അമരം",
      "അണിയം · അമരം",
      "നിർണയം",
      "ആയം",
      "അരികം",
    ],
    [
      1,
      11,
      77,
      "Strike breaker എന്നതിന്റെ മലയാളം?",
      "കരിങ്കാലി",
      "സമരം പൊളിക്കുന്നയാൾ",
      "നേതാവ്",
      "വക്താവ്",
      "ഇടനിലക്കാരൻ",
    ],
    [
      1,
      11,
      78,
      "മൂസ്സത് എന്നതിന്റെ സ്ത്രീലിംഗം?",
      "മനയമ്മ",
      "മൂസ്സത് · മനയമ്മ",
      "ഇല്ലത്തമ്മ",
      "കെട്ടിലമ്മ",
      "നങ്ങ",
    ],
    [
      1,
      11,
      79,
      "നന്ദികേട് കാണിക്കുക എന്നർഥമുള്ള ശൈലി?",
      "ഉണ്ട ചോറിൽ കല്ലിടുക",
      "ചോറ് · കല്ല് · നന്ദികേട്",
      "ഇലയിട്ടു വിളമ്പുക",
      "ഊഴം തെറ്റുക",
      "കണ്ണിൽ പൊടിയിടുക",
    ],
    [
      1,
      11,
      80,
      "ഈ + തരം ചേർത്തെഴുതിയാൽ?",
      "ഇത്തരം",
      "ഈ + തരം · ത്ത",
      "ഈതരം",
      "ഇതരം",
      "ഈത്തരം",
    ],
  ]),
  ...group("Economics", [
    [
      5,
      5,
      13,
      "ആസൂത്രണ കമ്മീഷനു പകരം വന്ന സ്ഥാപനം?",
      "നീതി ആയോഗ്",
      "ആസൂത്രണം മാറി നീതിയിലേക്ക്",
      "ധനകാര്യ കമ്മീഷൻ",
      "സെബി",
      "നബാർഡ്",
    ],
    [
      5,
      5,
      14,
      "ഇന്ത്യയിലെ ഹരിതവിപ്ലവത്തിന്റെ പിതാവ്?",
      "എം. എസ്. സ്വാമിനാഥൻ",
      "ഹരിതം ധാന്യത്തിന്, ധവളം പാലിന്",
      "വർഗീസ് കുര്യൻ",
      "വിക്രം സാരാഭായ്",
      "ഹോമി ഭാഭ",
    ],
    [
      5,
      5,
      15,
      "കാർഷിക, ഗ്രാമീണ വികസനത്തിനുള്ള ദേശീയ ബാങ്ക്?",
      "നബാർഡ്",
      "NABARD ലെ A കൃഷി, RD ഗ്രാമവികസനം",
      "സിഡ്ബി",
      "സെബി",
      "എക്സിം ബാങ്ക്",
    ],
    [
      5,
      5,
      16,
      "പൊതുവിലനിലവാരം തുടർച്ചയായി ഉയരുന്ന അവസ്ഥ?",
      "പണപ്പെരുപ്പം",
      "ഒരേ തുകയ്ക്ക് കുറവ് സാധനങ്ങൾ",
      "പണച്ചുരുക്കം",
      "മാന്ദ്യം",
      "മിച്ചബജറ്റ്",
    ],
    [
      5,
      5,
      17,
      "മൊത്ത ആഭ്യന്തര ഉൽപ്പാദനത്തിന്റെ ഇംഗ്ലീഷ് ചുരുക്കം?",
      "GDP",
      "D എന്നത് Domestic, രാജ്യത്തിനുള്ളിൽ",
      "GNP",
      "NDP",
      "CPI",
    ],
    [
      3,
      4,
      13,
      "ഇന്ത്യയിൽ പുതിയ സാമ്പത്തിക നയം ആരംഭിച്ച വർഷം?",
      "1991",
      "ഉദാരവൽക്കരണം, സ്വകാര്യവൽക്കരണം, ആഗോളവൽക്കരണം",
      "1981",
      "1971",
      "2001",
    ],
  ]),
  ...group("Indian Constitution", [
    [
      5,
      6,
      21,
      "ഇന്ത്യയിൽ ഇൻഡിപെൻഡന്റ് ലേബർ പാർട്ടി സ്ഥാപിച്ചത് ആര്?",
      "ബി. ആർ. അംബേദ്കർ",
      "തൊഴിലാളി പാർട്ടി · അംബേദ്കർ",
      "ഗാന്ധിജി",
      "നെഹ്റു",
      "ബി. ജി. തിലക്",
    ],
    [
      5,
      6,
      22,
      "ഗ്രാമപഞ്ചായത്തുകൾ രൂപീകരിക്കാനുള്ള അനുച്ഛേദം 40 ഏത് വിഭാഗത്തിൽ?",
      "നിർദേശക തത്ത്വങ്ങൾ",
      "ഭാഗം IV · ഗ്രാമപഞ്ചായത്ത്",
      "മൗലികാവകാശങ്ങൾ",
      "മൗലിക കർത്തവ്യങ്ങൾ",
      "ആമുഖം",
    ],
    [
      5,
      6,
      23,
      "ഇന്ത്യയിലെ അവശിഷ്ടാധികാരങ്ങളുടെ മാതൃക ഏത് രാജ്യത്തേത്?",
      "കാനഡ",
      "അവശിഷ്ടാധികാരം കേന്ദ്രത്തിന്",
      "ഓസ്ട്രേലിയ",
      "ബ്രിട്ടൻ",
      "ജപ്പാൻ",
    ],
    [
      5,
      6,
      24,
      "കേന്ദ്രവും സംസ്ഥാനങ്ങളും തമ്മിലുള്ള ബന്ധം പഠിച്ച കമ്മീഷൻ?",
      "സർക്കാരിയ കമ്മീഷൻ",
      "സർക്കാരുകൾ തമ്മിൽ · സർക്കാരിയ",
      "കോത്താരി കമ്മീഷൻ",
      "മണ്ഡൽ കമ്മീഷൻ",
      "ഹണ്ടർ കമ്മീഷൻ",
    ],
    [
      3,
      5,
      19,
      "ഭരണഘടനാ നിർമാണസഭ ആദ്യം യോഗം ചേർന്നത് എന്ന്?",
      "1946 ഡിസംബർ 9",
      "ആദ്യ യോഗം 1946, അംഗീകാരം 1949",
      "1947 ഓഗസ്റ്റ് 15",
      "1949 നവംബർ 26",
      "1950 ജനുവരി 26",
    ],
    [
      3,
      5,
      20,
      "വിദ്യാഭ്യാസാവകാശം ഉറപ്പാക്കുന്ന അനുച്ഛേദം?",
      "21A",
      "86-ാം ഭേദഗതി · 6 മുതൽ 14 വയസ്സ് വരെ",
      "19",
      "32",
      "51A",
    ],
    [
      3,
      6,
      23,
      "ഇന്ത്യൻ തിരഞ്ഞെടുപ്പ് കമ്മീഷനുമായി ബന്ധപ്പെട്ട അനുച്ഛേദം?",
      "324",
      "തിരഞ്ഞെടുപ്പിന്റെ മേൽനോട്ടം · 324",
      "320",
      "326",
      "356",
    ],
    [
      3,
      6,
      25,
      "വോട്ടിങ് പ്രായം 21 ൽ നിന്ന് 18 ആക്കിയ ഭേദഗതി?",
      "61-ാം ഭേദഗതി",
      "വോട്ടർമാരുടെ പ്രായം മൂന്ന് വർഷം കുറഞ്ഞു",
      "42-ാം ഭേദഗതി",
      "44-ാം ഭേദഗതി",
      "73-ാം ഭേദഗതി",
    ],
  ]),
  ...group("Arts, Sports & Literature", [
    [
      5,
      7,
      26,
      "Long Walk to Freedom ആരുടെ ആത്മകഥയാണ്?",
      "നെൽസൺ മണ്ടേല",
      "ദക്ഷിണാഫ്രിക്ക · സ്വാതന്ത്ര്യത്തിലേക്കുള്ള യാത്ര",
      "മാർട്ടിൻ ലൂഥർ കിങ്",
      "മാൽക്കം എക്സ്",
      "ബരാക് ഒബാമ",
    ],
    [
      5,
      7,
      26,
      "On Liberty എന്ന ഗ്രന്ഥം എഴുതിയത് ആര്?",
      "ജെ. എസ്. മിൽ",
      "സ്വാതന്ത്ര്യം · മിൽ",
      "ജോൺ ലോക്ക്",
      "തോമസ് ഹോബ്സ്",
      "കാൾ മാർക്സ്",
    ],
    [
      5,
      11,
      45,
      "Faster, Higher, Stronger – Together ഏത് കായികമേളയുടെ മുദ്രാവാക്യം?",
      "ഒളിമ്പിക്സ്",
      "ഒളിമ്പിക് മുദ്രാവാക്യത്തിൽ ഒരുമയും",
      "ഏഷ്യൻ ഗെയിംസ്",
      "കോമൺവെൽത്ത് ഗെയിംസ്",
      "സാഫ് ഗെയിംസ്",
    ],
    [
      5,
      12,
      49,
      "കണ്യാർകളി ഏത് ജില്ലയുമായി ബന്ധപ്പെട്ടിരിക്കുന്നു?",
      "പാലക്കാട്",
      "പാലക്കാട്ടെ നാടൻ കല · കണ്യാർകളി",
      "ആലപ്പുഴ",
      "കാസർഗോഡ്",
      "ഇടുക്കി",
    ],
  ]),
  ...group("Geography", [
    [
      5,
      3,
      6,
      "സൂര്യനോട് ഏറ്റവും അടുത്ത രണ്ട് ഗ്രഹങ്ങൾ ക്രമത്തിൽ?",
      "ബുധൻ, ശുക്രൻ",
      "ബുധൻ ഒന്നാമത്, ശുക്രൻ രണ്ടാമത്",
      "ശുക്രൻ, ഭൂമി",
      "ചൊവ്വ, വ്യാഴം",
      "ബുധൻ, ചൊവ്വ",
    ],
    [
      5,
      4,
      9,
      "കാരക്കോറം, സസ്കർ, പീർ പഞ്ചാൽ എന്നിവ ഉൾപ്പെടുന്ന ഹിമാലയ മേഖല?",
      "കാശ്മീർ ഹിമാലയം",
      "പീർ പഞ്ചാൽ · കാശ്മീർ",
      "അരുണാചൽ ഹിമാലയം",
      "സിക്കിം ഹിമാലയം",
      "നേപ്പാൾ ഹിമാലയം",
    ],
    [
      5,
      4,
      10,
      "അറബിക്ക, റോബസ്റ്റ, ലിബറിക്ക എന്നിവ ഏത് വിളയുടെ ഇനങ്ങൾ?",
      "കാപ്പി",
      "കപ്പിൽ കാപ്പി · അറബിക്കയും റോബസ്റ്റയും",
      "തേയില",
      "നെല്ല്",
      "റബ്ബർ",
    ],
    [
      5,
      4,
      8,
      "ഓസോൺ പാളിയുടെ പ്രധാന ഭാഗം ഏത് അന്തരീക്ഷ മണ്ഡലത്തിൽ?",
      "സ്ട്രാറ്റോസ്ഫിയർ",
      "ഓസോൺ അൾട്രാവയലറ്റ് കിരണങ്ങൾ ആഗിരണം ചെയ്യുന്നു",
      "ട്രോപ്പോസ്ഫിയർ",
      "മീസോസ്ഫിയർ",
      "എക്സോസ്ഫിയർ",
    ],
  ]),
  ...group("Science", [
    [
      5,
      8,
      33,
      "മലേറിയ പരത്തുന്ന പ്ലാസ്മോഡിയം മനുഷ്യനിൽ ആദ്യം പെരുകുന്ന അവയവം?",
      "കരൾ",
      "കരൾ കഴിഞ്ഞ് ചുവന്ന രക്താണുക്കൾ",
      "വൃക്ക",
      "ശ്വാസകോശം",
      "ആമാശയം",
    ],
    [
      5,
      9,
      34,
      "ഇവയിൽ ഹരിതഗൃഹ വാതകം ഏത്?",
      "മീഥേൻ",
      "മീഥേൻ · CH₄",
      "നൈട്രജൻ",
      "ഓക്സിജൻ",
      "ആർഗൺ",
    ],
    [
      5,
      9,
      37,
      "പ്രകാശവർഷം എന്തിന്റെ ഏകകം?",
      "ദൂരം",
      "പ്രകാശം ഒരു വർഷത്തിൽ സഞ്ചരിക്കുന്ന ദൂരം",
      "സമയം",
      "വേഗം",
      "ഊർജം",
    ],
    [
      5,
      9,
      38,
      "2 സെക്കൻഡിൽ 1000 J പ്രവൃത്തി ചെയ്താൽ പവർ എത്ര?",
      "500 W",
      "പവർ = പ്രവൃത്തി ÷ സമയം",
      "100 W",
      "2000 W",
      "250 W",
    ],
    [
      5,
      10,
      41,
      "അറ്റോമിക നമ്പർ 31 ഉള്ള മൂലകത്തിന്റെ ഗ്രൂപ്പ്?",
      "ഗ്രൂപ്പ് 13",
      "ഗാലിയം · പീരിയഡ് 4",
      "ഗ്രൂപ്പ് 1",
      "ഗ്രൂപ്പ് 3",
      "ഗ്രൂപ്പ് 17",
    ],
    [
      5,
      11,
      44,
      "ബാറ്ററികളിൽ ഉപയോഗിക്കുന്ന Li എന്ന ലോഹം?",
      "ലിഥിയം",
      "Li-ion ബാറ്ററി",
      "ലെഡ്",
      "ഇരുമ്പ്",
      "അലുമിനിയം",
    ],
  ]),
  ...group("Maths & reasoning", [
    [
      5,
      13,
      51,
      "സമാന്തരശ്രേണിയിൽ 7-ാം പദം 0, 27-ാം പദം 60. 17-ാം പദം?",
      "30",
      "മധ്യപദം = (0 + 60) ÷ 2",
      "15",
      "45",
      "20",
    ],
    [
      5,
      13,
      52,
      "9 ന്റെ 26% + 15 ന്റെ 42% = 27 ന്റെ എത്ര ശതമാനം?",
      "32%",
      "(2.34 + 6.30) × 100 ÷ 27",
      "18%",
      "24%",
      "48%",
    ],
    [
      5,
      13,
      53,
      "1³ + 2³ + ... + 20³ എത്ര?",
      "44100",
      "(20 × 21 ÷ 2)² = 210²",
      "40000",
      "42400",
      "42000",
    ],
    [
      5,
      13,
      55,
      "₹18000 ന് 5 വർഷത്തെ സാധാരണ പലിശ ₹6300. വാർഷിക നിരക്ക്?",
      "7%",
      "6300 × 100 ÷ (18000 × 5)",
      "5%",
      "9%",
      "12%",
    ],
    [
      5,
      13,
      56,
      "3 മണിക്കൂർ 40 km/h, പിന്നെ 5 മണിക്കൂർ 48 km/h. ശരാശരി വേഗം?",
      "45 km/h",
      "(120 + 240) ÷ 8",
      "44 km/h",
      "42 km/h",
      "46 km/h",
    ],
    [
      5,
      14,
      57,
      "കിഴക്കോട്ട് 30 മീറ്ററും വടക്കോട്ട് 40 മീറ്ററും നടന്നാൽ നേർദൂരം?",
      "50 മീറ്റർ",
      "3, 4, 5 എന്ന മട്ടത്രികോണ അനുപാതം",
      "70 മീറ്റർ",
      "10 മീറ്റർ",
      "60 മീറ്റർ",
    ],
    [
      5,
      14,
      58,
      "10 മണി 10 മിനിറ്റിൽ ക്ലോക്ക് സൂചികൾക്കിടയിലെ ചെറിയ കോൺ?",
      "115°",
      "360° − (305° − 60°)",
      "120°",
      "110°",
      "95°",
    ],
  ]),
  ...group("English", [
    [
      5,
      15,
      61,
      "Wait here ___ the bell rings.",
      "until",
      "Until marks the end of a wait.",
      "despite",
      "during",
      "by",
    ],
    [
      5,
      15,
      62,
      "She still ___ in touch with her classmates.",
      "keeps",
      "She + keeps in touch",
      "keep",
      "keeping",
      "have kept",
    ],
    [
      5,
      15,
      64,
      "___ you mind closing the window?",
      "Would",
      "Would you mind + verb ending in -ing",
      "May",
      "Should",
      "Can",
    ],
    [
      5,
      15,
      65,
      "Choose the indefinite article for “___ European city”.",
      "a",
      "European begins with a consonant sound, like “you”.",
      "an",
      "the",
      "no article",
    ],
    [
      5,
      15,
      68,
      "Which word is closest in meaning to “garrulous”?",
      "Talkative",
      "Garrulous people talk a lot.",
      "Silent",
      "Shy",
      "Angry",
    ],
    [
      5,
      15,
      70,
      "A young male horse is called a ___.",
      "colt",
      "A colt is male, a filly is female.",
      "calf",
      "cub",
      "lamb",
    ],
  ]),
  ...group("Malayalam", [
    [
      5,
      16,
      71,
      "വിയോഗം എന്നതിന്റെ വിപരീതം?",
      "സംയോഗം",
      "വേർപാട്, കൂടിച്ചേരൽ",
      "നിയോഗം",
      "യോഗ്യത",
      "വിഭാഗം",
    ],
    [
      5,
      16,
      72,
      "വിഹഗം എന്ന വാക്കിന്റെ അർഥം?",
      "പക്ഷി",
      "ആകാശത്തിൽ സഞ്ചരിക്കുന്നത്",
      "ദിക്ക്",
      "വിരഹം",
      "വൃക്ഷം",
    ],
    [
      5,
      16,
      73,
      "ദുഃ + ജനം ചേർത്താൽ?",
      "ദുർജനം",
      "വിസർഗത്തിനു പകരം ർ",
      "ദുജനം",
      "ദൂജനം",
      "ദുഃജനം",
    ],
    [
      5,
      16,
      74,
      "നീഹാരം എന്ന പദത്തിന്റെ പര്യായം?",
      "മഞ്ഞ്",
      "മഞ്ഞ് · നീഹാരം · തുഷാരം",
      "കാറ്റ്",
      "മഴ",
      "കടൽ",
    ],
    [
      5,
      16,
      79,
      "കാലത്തിനൊത്ത് മാറണമെന്ന ആശയം നൽകുന്ന പഴഞ്ചൊല്ല്?",
      "നാടോടുമ്പോൾ നടുവേ ഓടണം",
      "നാട് മാറുമ്പോൾ നാം മാറണം",
      "മിന്നുന്നതെല്ലാം പൊന്നല്ല",
      "ഉപ്പു തിന്നവൻ വെള്ളം കുടിക്കും",
      "അധികമായാൽ അമൃതും വിഷം",
    ],
  ]),
];
export const subjects = [...new Set(cards.map((card) => card.subject))];
export const subjectFor = (name: string) => {
  if (["Physics", "Chemistry", "Biology"].includes(name)) return "Science";
  if (["Mathematics", "Mental Ability"].includes(name))
    return "Maths & reasoning";
  return subjects.includes(name) ? name : "";
};
export function shuffle<T>(values: T[]): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function fromNotes(
  points: { id: string; [key: string]: unknown }[],
  mistakes: { id: string; [key: string]: unknown }[],
) {
  const list: Card[] = [];
  for (const [type, rows] of [
    ["point", points],
    ["mistake", mistakes],
  ] as const) {
    for (const row of rows) {
      const clue = type === "point" ? row.title : row.question;
      const answer = type === "point" ? row.content : row.correct;
      if (
        typeof clue === "string" &&
        clue.trim() &&
        typeof answer === "string" &&
        answer.trim()
      ) {
        list.push({
          id: type + "-" + row.id,
          clue,
          answer,
          subject: String(row.subject || "General"),
          cue: String(
            row.cue ||
              row.explanation ||
              (type === "point" ? "My key point" : "Mistake book"),
          ),
          alternatives:
            typeof row.distractors === "string"
              ? row.distractors
                  .split("|")
                  .map((s) => s.trim())
                  .filter(Boolean)
              : undefined,
        });
      }
    }
  }
  return list;
}
export const sourcePath = (source: NonNullable<Card["source"]>) =>
  "/papers/paper-" +
  String(source.paper).padStart(2, "0") +
  ".pdf#page=" +
  source.page;
export const normalize = (s: string) =>
  s.trim().replace(/\s+/g, " ").normalize("NFC").toLowerCase();
export function uniqueCards(pool: Card[]) {
  const clues = new Set<string>(),
    answers = new Set<string>();
  return pool.filter((c) => {
    const left = normalize(c.clue),
      right = normalize(c.answer);
    if (!left || !right || clues.has(left) || answers.has(right)) return false;
    clues.add(left);
    answers.add(right);
    return true;
  });
}
export function roundFor(
  pool: Card[],
  mode: Mode,
  history: History,
  previous: string[] = [],
) {
  // Prefer a new set and then the least practised cards. Keep misses available for explicit retries.
  const sorted = shuffle(pool).sort(
    (a, b) =>
      Number(previous.includes(a.id)) - Number(previous.includes(b.id)) ||
      (history[a.id]?.attempts || 0) - (history[b.id]?.attempts || 0),
  );
  const unique = uniqueCards(sorted);
  const selected = (
    mode === "flip" || mode === "verify" || mode === "pairs" ? unique : sorted
  ).slice(0, mode === "pairs" || mode === "flip" ? 4 : 5);
  // Sattolo's shuffle prevents an answer appearing next to its own clue.
  const right = [...selected];
  for (let i = right.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * i);
    [right[i], right[j]] = [right[j], right[i]];
  }
  return {
    mode,
    selected,
    right,
    options: selected.map((c) =>
      shuffle([c.answer, ...(c.alternatives || [])]),
    ),
  };
}
export type Round = ReturnType<typeof roundFor>;
export function afterRound(old: History, results: Result[]) {
  const next = { ...old };
  for (const { id, known } of results)
    next[id] = { known, attempts: (old[id]?.attempts || 0) + 1 };
  return next;
}
export function validHistory(value: unknown): value is History {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  return Object.entries(value).every(
    ([key, entry]) =>
      key.length <= 240 &&
      !!entry &&
      typeof entry.known === "boolean" &&
      Number.isSafeInteger(entry.attempts) &&
      entry.attempts >= 1,
  );
}

// A short written response is safer than inventing incorrect choices for a personal note.
export function isMCQ(card: Card) {
  const all = [card.answer, ...(card.alternatives || [])].map(normalize);
  return all.length === 4 && all.every(Boolean) && new Set(all).size === 4;
}
export type PaperItem = { card: Card; options: string[] };
export type Paper = { name: string; items: PaperItem[] };
export const letters = "ABCDE";
function placeAnswer(card: Card, slot: number, others: string[]): PaperItem {
  if (!isMCQ(card)) return { card, options: [] };
  const choices = [...others];
  choices.splice(slot, 0, card.answer);
  return { card, options: choices };
}
// Keep printed sets stable across runs. Spread subjects evenly and rotate option order.
function makeSeries() {
  let state = 8631;
  function permute<T>(src: T[]) {
    const out = src.slice();
    for (let i = out.length - 1; i > 0; i--) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      const j = Math.floor((state / 4294967296) * (i + 1));
      [out[j], out[i]] = [out[i], out[j]];
    }
    return out;
  }
  const grouped = subjects.flatMap((s) =>
    permute(cards.filter((c) => c.subject === s)),
  );
  return [...letters].map((letter, index) => {
    const deck = permute(grouped.filter((_, i) => i % 5 === index));
    const positions = permute(deck.map((_, i) => i % 4));
    return {
      name: "Practice set " + letter,
      items: deck.map((card, i) =>
        placeAnswer(card, positions[i], permute(card.alternatives || [])),
      ),
    };
  });
}
export const series = makeSeries();
export function makePaper(
  pool: Card[],
  limit: number,
  name: string,
  previous: string[] = [],
): Paper {
  const seen = new Set<string>();
  const ordered = shuffle(pool).sort(
    (a, b) => Number(previous.includes(a.id)) - Number(previous.includes(b.id)),
  );
  const chosen = ordered
    .filter((c) => {
      const key = normalize(c.clue);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, Math.min(100, Math.max(0, limit)));
  return {
    name,
    items: chosen.map((c) =>
      placeAnswer(
        c,
        Math.floor(Math.random() * 4),
        shuffle(c.alternatives || []),
      ),
    ),
  };
}
export function grade(items: PaperItem[], picks: Record<number, number>) {
  const results = items.flatMap(({ card, options }, i) => {
    if (picks[i] === undefined) return [];
    return [
      {
        id: card.id,
        known: options.length
          ? options[picks[i]] === card.answer
          : picks[i] === 1,
      },
    ];
  });
  const correct = results.filter((r) => r.known).length;
  return {
    results,
    correct,
    incorrect: results.length - correct,
    unattempted: items.length - results.length,
  };
}

export function parsePoints(raw: string, existing: { title?: string }[]) {
  const seen = new Set(existing.map((r) => normalize(r.title || "")));
  const accepted: {
    title: string;
    content: string;
    cue: string;
    distractors: string;
  }[] = [];
  const skipped: number[] = [];
  raw.split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return;
    const fields = line.split(/[|\t]/).map((s) => s.trim());
    const [title, content, cue = "", ...others] = fields;
    const key = normalize(title);
    const distractors = others.join("|");
    if (
      ![2, 3, 6].includes(fields.length) ||
      !key ||
      !content ||
      seen.has(key) ||
      title.length > 500 ||
      content.length > 1000 ||
      cue.length > 1000 ||
      distractors.length > 1000 ||
      (others.length &&
        (!others.every(Boolean) ||
          new Set([content, ...others].map(normalize)).size !== 4))
    ) {
      skipped.push(i + 1);
      return;
    }
    accepted.push({ title, content, cue, distractors });
    seen.add(key);
  });
  return { accepted, skipped };
}
