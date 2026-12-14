/* ==========================================================================
   Game content: the packages and the texts of the game.
   game.js shows the packages from this file, one after the other.
   To change a package or a text, change it only here.

   Each package has:
   order       = the purchase order (what we ordered)
   label       = the shipping label on the carton
   contents    = what is really inside the carton
   damagedSide = the damaged side: "front" / "side" / "back" / "otherSide" / "top" / "bottom", or null when there is no damage
   problems    = the right answer: "quantity" / "sku" / "damage". An empty list = the package is OK
   explanation = what Tzachi says when the learner is right
   hint        = what Tzachi says when the learner is wrong
   ========================================================================== */

const gamePackages = [

  /* ----- Package 1: OK (notebooks) ----- */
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

  /* ----- Package 2: wrong quantity (blue pens) ----- */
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

  /* ----- Package 3: wrong item code (binders) ----- */
  {
    order: { number: "PO-2026-2017", sku: "BND-A4-BL", product: "קלסר A4 כחול", quantity: "20 יחידות" },
    label: {
      supplier: "OFFICE PLUS", orderNumber: "PO-2026-2017", sku: "BND-A4-RD",
      carton: "1 / 1", quantity: "20 יחידות", product: "קלסר A4 אדום",
      barcode: "7290012341172", destination: "מרכז לוגיסטי צומת"
    },
    contents: "20 קלסרים A4 אדומים",
    damagedSide: null,
    problems: ["sku"],
    explanation: "כמעט אותו מק\"ט זה עדיין לא אותו מק\"ט.",
    hint: "השוו את המק\"ט שעל המדבקה, תו אחרי תו, למק\"ט בהזמנה."
  },

  /* ----- Package 4: damaged carton, only on one side (A4 paper) ----- */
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

  /* ----- Package 5: OK (desk lamp) ----- */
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

  /* ----- Package 6: two problems, quantity and item code (markers) ----- */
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

/* ----- Texts of the game ----- */
const gameMessages = {

  // The sentence that screen readers hear instead of the progress circles. {current} and {total} turn into numbers
  counter: "חבילה {current} מתוך {total}",

  // The 6 sides of the carton. name = the word used in "damagedSide", title = the name that the learner sees
  cartonSides: [
    { name: "front",     title: "חזית" },
    { name: "side",      title: "צד ימין" },
    { name: "back",      title: "גב" },
    { name: "otherSide", title: "צד שמאל" },
    { name: "top",       title: "מכסה" },
    { name: "bottom",    title: "תחתית" }
  ],

  // The text for a damaged side. It is seen next to the name of the side, and screen readers hear it too
  damageText: "קרע בקרטון",

  // Feedback for a wrong pile, and for the end of the sorting
  recheck:          "יש פרט שכדאי לבדוק שוב.",
  actuallyOk:       "רגע, החבילה הזו בעצם תקינה.",
  allPackagesDone:  "סיימתם לבדוק את כל החבילות!",

  // What Tzachi says at the start of the game. "\n" = a new line
  welcome: "ברוכים הבאים למשמרת! הקרטונים לא יבדקו את עצמם.\nהשוו להזמנת הרכש, בדקו את הקרטון ובחרו את הערמה המתאימה.",

  // After opening the carton: the short name on the screen, and what screen readers hear.
  // {contents} turns into what is inside the carton
  openedSide: "מכסה – פתוח",
  openedContents: ". בפנים: {contents}",

  // The icon of the sound button: sound on, sound off
  soundOn:  "🔊",
  soundOff: "🔇",

  // Phone only: the line of text under the two check buttons
  tabHints: {
    carton: "בדקו את הקרטון מכל הצדדים, וגם מבפנים.",
    data:   "השוו בין המדבקה להזמנת הרכש."
  },

  // What Tzachi says between the sorting and the report
  toReport: "בדקתם? מיינתם? עכשיו שגם המערכת תדע."
};

/* ----- Texts of the report stage ----- */
const reportMessages = {

  // The sentence that screen readers hear instead of the progress circles. {current} and {total} turn into numbers
  counter: "דיווח {current} מתוך {total}",

  // The tag with the pile of the package. {pile} turns into the name of the pile
  sortedTo: "מוין לערמת: {pile}",
  pileNames: { ok: "תקין", problem: "לא תקין" },

  // The guide of the first report: 4 steps that Tzachi explains.
  // fields = the fields of the step. When they are filled in, the guide moves to the next step
  guideSteps: [
    { fields: ["report-order"],
      text: "שלב 1: הקלידו את מספר ההזמנה מהמדבקה ולחצו על \"חיפוש\"." },
    { fields: ["report-problems"],
      text: "שלב 2: השוו את פרטי ההזמנה בטבלה למדבקה, וסמנו את סוג החריגה. הכול תואם? \"אין חריגה\"." },
    { fields: ["report-quantity", "report-sku", "report-product", "report-damage-description"],
      text: "שלב 3: מלאו את מה שהגיע בפועל, כמו שכתוב במדבקה." },
    { fields: ["report-submit"],
      text: "שלב 4: הכול מוכן? לחצו על \"אישור דיווח\"." }
  ],

  // The names of the fields, for the message about missing fields
  fieldNames: {
    "report-order":              "מספר הזמנה",
    "report-problems":           "סוג חריגה",
    "report-quantity":           "הכמות שהתקבלה",
    "report-sku":                "המק\"ט שהתקבל",
    "report-product":            "סוג המוצר שהתקבל",
    "report-damage-description": "תיאור הפגם"
  },

  // Messages of the search: nothing was typed, or the order was not found
  searchEmpty:      "הקלידו מספר הזמנה ואז לחצו על \"חיפוש\".",
  orderNotFound:    "אין הזמנה פתוחה עם המספר הזה. בדקו את \"מס' הזמנה\" במדבקה.",

  // Feedback for the report. {fields} turns into the names of the missing fields
  missing:          "חסר למלא: {fields}.",
  invalidQuantity:  "הכמות צריכה להיות מספר שלם, 0 או יותר.",
  noneWithProblem:  "אי אפשר לסמן \"אין חריגה\" יחד עם חריגה. בחרו אחד מהשניים.",
  wrongOrder:       "מספר ההזמנה לא שייך למשלוח הזה. חפשו את \"מס' הזמנה\" במדבקת המשלוח.",
  wrongSku:         "המק\"ט שהקלדתם לא תואם למה שהגיע. העתיקו אותו מהמדבקה, תו אחרי תו.",
  wrongQuantity:    "הכמות לא תואמת למה שהגיע בפועל. כמה כתוב במדבקה?",
  partialProblems:  "כיוון נכון, אבל סוג החריגה לא מלא. השוו שוב את המדבקה להזמנה.",
  wrongProblems:    "סוג החריגה לא מדויק. השוו את המדבקה להזמנה: אריזה, כמות, סוג ודגם.",
  reportDone:       "הדיווח נשלח בהצלחה. יפה!"
};
