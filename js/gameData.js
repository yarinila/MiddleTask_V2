/* ==========================================================================
   Game content – the packages and the game texts
   תוכן המשחק – החבילות וטקסטי המשחק

   The game code (game.js) shows the packages from this file, one after the other.
   To change or add a package – change it here only.
   קוד המשחק מציג את החבילות מהקובץ הזה, אחת אחרי השנייה.
   כדי לשנות או להוסיף חבילה – משנים רק כאן.

   Each package has / לכל חבילה יש:
   order       – the purchase order (what we ordered) / הזמנת הרכש (מה הזמנו)
   label       – the shipping label on the carton / מדבקת המשלוח שעל הקרטון
   contents    – what is inside when the carton is opened / מה יש בפנים כשפותחים את הקרטון
   damagedSide – the side with damage: "front" / "side" / "back" / "otherSide" / "top" / "bottom" (see cartonSides below), or null = no damage / הצד עם הנזק, או ריק = אין נזק
   problems    – the right answer: the list of problems, empty = the package is OK
                 התשובה הנכונה: רשימת הבעיות, ריקה = החבילה תקינה
                 "quantity" / "sku" / "damage" (the report stage uses this list / שלב הדיווח משתמש ברשימה הזו)
   explanation – shown when the learner is right / מוצג כשהלומד צודק
   hint        – shown when the learner is wrong / מוצג כשהלומד טועה
   ========================================================================== */

const gamePackages = [

  /* ----- Package 1: OK – notebooks ----- */
  /* ----- חבילה 1: תקינה – מחברות ----- */
  {
    order: { number: "PO-2026-2001", sku: "NB-A4-080", product: "מחברות A4, 80 דף", quantity: "40 יחידות" },
    label: {
      supplier: "PAPER WORLD", orderNumber: "PO-2026-2001", sku: "NB-A4-080",
      carton: "1 / 1", quantity: "40 יחידות", product: "מחברות A4, 80 דף",
      barcode: "7290012340011", destination: "מרכז לוגיסטי צומת"
    },
    contents: "40 מחברות A4, 80 דף",
    damagedSide: null,
    problems: [],
    explanation: "יפה! המק\"ט, הכמות והאריזה תואמים להזמנה. הקרטון הזה באמת תמים.",
    hint: "בדקו שוב: המק\"ט, הכמות והאריזה תואמים להזמנה?"
  },

  /* ----- Package 2: quantity gap – blue pens ----- */
  /* ----- חבילה 2: פער בכמות – עטים כחולים ----- */
  {
    order: { number: "PO-2026-1052", sku: "PEN-BL-025", product: "עטים כדוריים כחולים 0.7 מ\"מ", quantity: "100 יחידות" },
    label: {
      supplier: "OFFICE PLUS", orderNumber: "PO-2026-1052", sku: "PEN-BL-025",
      carton: "1 / 1", quantity: "70 יחידות", product: "עטים כדוריים כחולים 0.7 מ\"מ",
      barcode: "7290012345678", destination: "מרכז לוגיסטי צומת"
    },
    contents: "70 עטים כדוריים כחולים",
    damagedSide: null,
    problems: ["quantity"],
    explanation: "הזמנו 100, הגיעו 70. השלושים האחרים עובדים מהבית?",
    hint: "השוו את הכמות שעל המדבקה לכמות שהוזמנה."
  },

  /* ----- Package 3: wrong item code – binders ----- */
  /* ----- חבילה 3: מק"ט שגוי – קלסרים ----- */
  {
    order: { number: "PO-2026-2017", sku: "BND-A4-BL", product: "קלסר A4 כחול", quantity: "20 יחידות" },
    label: {
      supplier: "OFFICE PLUS", orderNumber: "PO-2026-2017", sku: "BND-A4-RD",
      carton: "1 / 1", quantity: "20 יחידות", product: "קלסר A4",
      barcode: "7290012341172", destination: "מרכז לוגיסטי צומת"
    },
    contents: "20 קלסרים A4 אדומים",
    damagedSide: null,
    problems: ["sku"],
    explanation: "כמעט אותו מק\"ט זה עדיין לא אותו מק\"ט.",
    hint: "השוו את המק\"ט שעל המדבקה, תו אחרי תו, למק\"ט בהזמנה."
  },

  /* ----- Package 4: damaged carton (only on the side) – A4 paper ----- */
  /* ----- חבילה 4: אריזה פגומה (רק בצד) – דפי A4 ----- */
  {
    order: { number: "PO-2026-2023", sku: "PPR-A4-500", product: "דפי A4, חבילה של 500", quantity: "10 חבילות" },
    label: {
      supplier: "PAPER WORLD", orderNumber: "PO-2026-2023", sku: "PPR-A4-500",
      carton: "1 / 1", quantity: "10 חבילות", product: "דפי A4, חבילה של 500",
      barcode: "7290012342230", destination: "מרכז לוגיסטי צומת"
    },
    contents: "10 חבילות דפי A4",
    damagedSide: "side",
    problems: ["damage"],
    explanation: "הקרטון קרוע בצד. מה שנראה בסדר מקדימה לא תמיד בסדר מכל הכיוונים.",
    hint: "סובבו את הקרטון ובדקו את כל הצדדים שלו."
  },

  /* ----- Package 5: OK – desk lamp ----- */
  /* ----- חבילה 5: תקינה – מנורת שולחן ----- */
  {
    order: { number: "PO-2026-2031", sku: "LMP-DSK-01", product: "מנורת שולחן LED", quantity: "1 יחידה" },
    label: {
      supplier: "LIGHT HOUSE", orderNumber: "PO-2026-2031", sku: "LMP-DSK-01",
      carton: "1 / 1", quantity: "1 יחידה", product: "מנורת שולחן LED",
      barcode: "7290012343312", destination: "מרכז לוגיסטי צומת"
    },
    contents: "מנורת שולחן LED אחת – שלמה, בלי סדקים",
    damagedSide: null,
    problems: [],
    explanation: "נכון! המק\"ט, הכמות והאריזה תואמים להזמנה.",
    hint: "בדקו שוב: המק\"ט, הכמות והאריזה תואמים להזמנה?"
  },

  /* ----- Package 6: two problems (quantity + item code) – markers ----- */
  /* ----- חבילה 6: שתי בעיות (כמות ומק"ט) – טושים ----- */
  {
    order: { number: "PO-2026-2040", sku: "MRK-12-AS", product: "טושים צבעוניים, מארז 12", quantity: "30 מארזים" },
    label: {
      supplier: "ART SUPPLY", orderNumber: "PO-2026-2040", sku: "MRK-24-AS",
      carton: "1 / 1", quantity: "24 מארזים", product: "טושים צבעוניים, מארז 24",
      barcode: "7290012344400", destination: "מרכז לוגיסטי צומת"
    },
    contents: "24 מארזי טושים צבעוניים, 24 צבעים בכל מארז",
    damagedSide: null,
    problems: ["quantity", "sku"],
    explanation: "תפסתם את שתיהן: גם הכמות וגם המק\"ט לא תואמים להזמנה.",
    hint: "יש כאן יותר מבעיה אחת. השוו גם את המק\"ט וגם את הכמות."
  }
];

/* ----- General game texts ----- */
/* ----- טקסטים כלליים של המשחק ----- */
const gameMessages = {

  // The counter. "{current}" and "{total}" are replaced by numbers
  // המונה. במקום "{current}" ו-"{total}" יופיעו מספרים
  counter: "חבילה {current} מתוך {total}",

  // The 6 sides of the carton (name = the value used in "damagedSide"; title = shown above the carton when this side faces the learner)
  // 6 הצדדים של הקרטון (השם = הערך של צד הנזק בחבילות; הכותרת = מוצגת מעל הקרטון כשהצד הזה מול הלומדת)
  cartonSides: [
    { name: "front",     title: "חזית" },
    { name: "side",      title: "צד ימין" },
    { name: "back",      title: "גב" },
    { name: "otherSide", title: "צד שמאל" },
    { name: "top",       title: "מכסה" },
    { name: "bottom",    title: "תחתית" }
  ],

  // The text for a damaged side (heard by screen readers), and the button that enlarges the label
  // הטקסט לצד פגום (נשמע בקורא מסך), והכפתור שמגדיל את המדבקה
  damageText: "קרע בקרטון",
  zoomButton: "הגדלת המדבקה",

  // The problem types (value = the code used in "problems"). Kept for the report stage, where the learner chooses the problem type
  // סוגי הבעיות (הערך = הקוד שמשמש ברשימת הבעיות). נשמרים לשלב הדיווח, שבו הלומדת בוחרת את סוג הבעיה
  problemOptions: [
    { value: "quantity", text: "כמות לא תואמת להזמנה" },
    { value: "sku",      text: "מק\"ט שגוי" },
    { value: "damage",   text: "פגם או נזק באריזה" }
  ],

  // Feedback texts that are the same for all packages
  // טקסטי משוב שזהים לכל החבילות
  recheck:          "יש פרט שכדאי לבדוק שוב.",
  actuallyOk:       "רגע, החבילה הזו בעצם תקינה.",
  allPackagesDone:  "סיימתם לבדוק את כל החבילות!",

  // Tzachi's welcome line (also after "play again")
  // משפט הפתיחה של צחי (גם אחרי "משחק חוזר")
  welcome: "ברוכים הבאים למשמרת! הקרטונים לא יבדקו את עצמם.",

  // Opening the carton: the text of the side name after opening ("{contents}" = the contents of the package)
  // פתיחת הקרטון: הטקסט של שם הצד אחרי הפתיחה (במקום "{contents}" תופיע התכולה של החבילה)
  openedSide: "מכסה – פתוח. בפנים: {contents}",

  // The text of the sound button, when the sound is on and when it is off
  // הטקסט של כפתור הצליל, כשהצליל פועל וכשהוא כבוי
  soundOn:  "🔊 צליל פועל",
  soundOff: "🔇 צליל כבוי",

  // Tzachi's line when the sorting ends and the report stage starts
  // המשפט של צחי כשהמיון נגמר ומתחיל שלב הדיווח
  toReport: "בדקתם? מיינתם? עכשיו שגם המערכת תדע."
};

/* ----- Texts of the report stage (the WMS simulation) ----- */
/* ----- טקסטים של שלב הדיווח (הדמיית מערכת ניהול המחסן) ----- */
const reportMessages = {

  // The counter. "{current}" and "{total}" are replaced by numbers
  // המונה. במקום "{current}" ו-"{total}" יופיעו מספרים
  counter: "דיווח {current} מתוך {total}",

  // The tag that shows to which pile the package was sorted ("{pile}" = the pile name)
  // התגית שמראה לאיזו ערמה החבילה מוינה (במקום "{pile}" יופיע שם הערמה)
  sortedTo: "מוין לערמת: {pile}",
  pileNames: { ok: "תקין", problem: "לא תקין" },

  // The status of an order in the orders table
  // הסטטוס של הזמנה בטבלת ההזמנות
  statusWaiting: "ממתין לדיווח",
  statusDone:    "דווח ✓",

  // The "no problem" option, shown before the problem types (gameMessages.problemOptions)
  // האפשרות "אין חריגה", מוצגת לפני סוגי הבעיות
  noProblemOption: { value: "none", text: "אין חריגה" },

  // The guide of the first report: one bubble for each field, in this order (field = the id of the field in the HTML)
  // ההדרכה של הדיווח הראשון: בועה אחת לכל שדה, לפי הסדר הזה (השדה = המזהה של השדה בקובץ העמוד)
  guideSteps: [
    { field: "report-order",    text: "שלב 1: מצאו את מספר ההזמנה במדבקת המשלוח, ובחרו אותו כאן." },
    { field: "report-sku",      text: "שלב 2: בחרו את המק\"ט שמופיע במדבקה – מה שהגיע בפועל." },
    { field: "report-quantity", text: "שלב 3: הקלידו את הכמות שהגיעה, כמו שכתוב במדבקה." },
    { field: "report-problems", text: "שלב 4: השוו את המדבקה להזמנה שבטבלה וסמנו את סוג החריגה. אם הכול תואם – \"אין חריגה\"." },
    { field: "report-submit",   text: "שלב 5: הכול מוכן? לחצו על \"אישור דיווח\"." }
  ],

  // The field names, for the "missing" message
  // שמות השדות, בשביל הודעת "חסר"
  fieldNames: {
    "report-order":    "מספר הזמנה",
    "report-sku":      "מק\"ט",
    "report-quantity": "כמות",
    "report-problems": "סוג חריגה"
  },

  // Feedback texts of the report ("{fields}" = the names of the missing fields)
  // טקסטי המשוב של הדיווח (במקום "{fields}" יופיעו שמות השדות החסרים)
  missing:          "חסר למלא: {fields}.",
  invalidQuantity:  "הכמות צריכה להיות מספר שלם, 0 או יותר.",
  noneWithProblem:  "אי אפשר לסמן \"אין חריגה\" יחד עם חריגה. בחרו אחד מהשניים.",
  wrongOrder:       "מספר ההזמנה לא שייך למשלוח הזה. חפשו את \"מס' הזמנה\" במדבקת המשלוח.",
  wrongSku:         "המק\"ט שבחרתם לא תואם למה שהגיע. העתיקו אותו מהמדבקה, תו אחרי תו.",
  wrongQuantity:    "הכמות לא תואמת למה שהגיע בפועל. כמה כתוב במדבקה?",
  partialProblems:  "כיוון נכון, אבל סוג החריגה לא מלא. השוו שוב את המדבקה להזמנה.",
  wrongProblems:    "סוג החריגה לא מדויק. השוו את המדבקה להזמנה שבטבלה: כמות, מק\"ט ואריזה.",
  reportDone:       "הדיווח נקלט במערכת. יפה!",
  allReportsDone:   "כל הדיווחים נקלטו. המשמרת כמעט נגמרה..."
};
