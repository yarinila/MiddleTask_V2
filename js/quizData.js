/* ==========================================================================
   Quiz content – questions, answers and feedback texts
   תוכן הבוחן – שאלות, תשובות וטקסטי משוב

   The quiz code builds the form from this file.
   To change a question, an answer or a message – change it here only.
   קוד הבוחן בונה את הטופס מהקובץ הזה.
   כדי לשנות שאלה, תשובה או הודעה – משנים רק כאן.

   Question types / סוגי שאלות:
   "checkbox" – multiple answers / רב-ברירה
   "radio"    – one answer / חד-ברירה
   "number"   – number field / שדה מספר
   "text"     – text field / שדה טקסט

   Feedback keys / סוגי משוב:
   missing – no answer / לא נענתה
   invalid – answer not in the right format / ולידציה
   correct – right / נכונה
   partial – partly right / חלקית
   partialExtra – checkboxes only: all the correct ones + an extra one (still partial) /
                  תיבות סימון בלבד: כל הנכונות ועוד אחת מיותרת (עדיין חלקית)
   wrong   – wrong / שגויה
   ========================================================================== */

const quizQuestions = [

  /* ----- Question 1: details to include in a report ----- */
  /* ----- שאלה 1: אילו פרטים לכלול בדיווח ----- */
  {
    id: "q1",
    type: "checkbox",
    title: "שאלה 1?",
    instructions: "אילו פרטים צריכים להיכלל בדיווח? סמנו את כל הפרטים הנדרשים.",

    // correct: true = must be checked
    // correct: true = פרט שחייב להיות מסומן
    options: [
      { value: "po",       text: "מספר הזמנה",     correct: true },
      { value: "name",     text: "שם הפריט",       correct: true },
      { value: "sku",      text: "מק\"ט",           correct: true },
      { value: "supplier", text: "ספק",            correct: false },
      { value: "ordered",  text: "הכמות שהוזמנה",  correct: true },
      { value: "received", text: "הכמות שהתקבלה",  correct: true },
      { value: "dest",     text: "יעד המשלוח",     correct: false },
      { value: "carton",   text: "מספר קרטון",     correct: false },
      { value: "barcode",  text: "ברקוד",          correct: false },
      { value: "type",     text: "סוג החריגה",     correct: true },
      { value: "desc",     text: "תיאור החריגה",   correct: true }
    ],

    feedback: {
      missing: "לא סימנתם אף פרט. דיווח בלי פרטים הוא בעצם דיווח שלא קרה.",
      correct: "מצוין! עם הפרטים האלה כל אחד יבין מה הוזמן, מה הגיע ומה הפער.",
      partial: "חלקית. סימנתם חלק מהפרטים הנדרשים, אבל חסרים עוד. חשבו: מה צריך כדי למצוא את ההזמנה ולהבין את הפער?",
      partialExtra: "כמעט! סימנתם את כל הפרטים הנדרשים, אבל גם פרט שלא צריך להיכלל בדיווח. הדיווח צריך לתאר רק את ההזמנה, הפריט והפער.",
      wrong:   "לא בדיוק. ספק, יעד, מספר קרטון וברקוד כבר מקושרים להזמנה. הדיווח צריך לתאר את ההזמנה, הפריט והפער."
    }
  },

  /* ----- Question 2: a common case (learned example) ----- */
  /* ----- שאלה 2: מקרה שכיח (דוגמה שנלמדה) ----- */
  {
    id: "q2",
    type: "radio",
    title: "שאלה 2",
    scenario: "בהזמנה רשומות 10 חבילות נייר A4. גם על תעודת המשלוח רשומות 10 חבילות. פתחתם את הקרטון, ובפנים יש 8 חבילות.",

    question: "מה מצאתם בבדיקה? בחרו תשובה אחת.",

    // Each option has its own message
    // לכל תשובה יש הודעה משלה
    options: [
      { value: "missing", text: "חסרות 2 חבילות נייר A4.",
        correct: true,
        message: "נכון! ההזמנה והתעודה אומרות 10, ובקרטון יש 8. חסרות 2 חבילות, וזה מה שמדווחים." },
      { value: "extra", text: "הגיעו 2 חבילות נייר A4 מעבר להזמנה.",
        correct: false,
        message: "בדקו שוב את הכיוון: בקרטון יש 8 חבילות, וזה פחות מ-10. כלומר חסר, ולא עודף." },
      { value: "ok", text: "הכמות בקרטון תואמת להזמנה.",
        correct: false,
        message: "על התעודה כתוב 10, אבל בקרטון יש 8. מה שכתוב על הנייר לא תמיד מה שיש בקרטון." }
    ],

    feedback: {
      missing: "בחרו תשובה אחת."
    }
  },

  /* ----- Question 3: a less common case (delivery note) ----- */
  /* ----- שאלה 3: מקרה פחות שכיח (תעודת משלוח) ----- */
  {
    id: "q3",
    type: "group",
    title: "שאלה 3",
    scenario: "לפניכם תעודת משלוח. בפועל הגיעו 12 קלסרים חצי שקופים.",

    // The delivery note: a full document with the same fields and structure as the label in section 1 (different values).
    // wide: true = the field takes a full row | english: true = English text (read in English by screen readers) |
    // barcode: true = the barcode field (bars are drawn, the title is for screen readers only)
    // תעודת המשלוח: מסמך מלא עם אותם שדות ואותו מבנה כמו המדבקה במקטע 1 (ערכים אחרים).
    // שדה רחב = תופס שורה שלמה | טקסט באנגלית = קורא המסך מקריא אותו באנגלית |
    // ברקוד = שדה הברקוד (הפסים מצוירים, הכותרת רק לקורא מסך)
    deliveryNote: {
      title: "תעודת משלוח",
      rows: [
        { label: "ספק",         value: "ART SUPPLY",            wide: true, english: true },
        { label: "מס' הזמנה",   value: "PO-2026-1088",          english: true },
        { label: "מק\"ט",        value: "MRK-12-AS",             english: true },
        { label: "קרטון",       value: "1 / 1" },
        { label: "כמות",        value: "10 מארזים" },
        { label: "תכולה",       value: "מארזי טושים צבעוניים", wide: true },
        { label: "ברקוד",       value: "7290012349876",         wide: true, barcode: true },
        { label: "יעד",         value: "מרכז לוגיסטי צומת",    wide: true }
      ]
    },

    parts: [

      // Number field / שדה מספר
      {
        id: "q3-count",
        type: "number",
        label: "כמה מארזים הגיעו ע\"פ התעודה?",
        answer: 10,
        feedback: {
          missing: "לא הזנתם כמות.",
          invalid: "יש להזין מספר שלם (בלי אותיות או נקודה עשרונית).",
          correct: "נכון, לפי התעודה הגיעו 10 מארזים.",
          wrong:   "בדקו שוב את התעודה: בשדה \"כמות\" כתוב 10 מארזים."
        }
      },

      // Text field / שדה טקסט
      // Checking ignores spaces, dashes and upper/lower case
      // הבדיקה מתעלמת מרווחים, מקפים ואותיות גדולות/קטנות
      {
        id: "q3-sku",
        type: "text",
        label: "מה המק\"ט שמופיע על התעודה?",
        answer: "MRK-12-AS",
        feedback: {
          missing: "לא הזנתם מק\"ט.",
          correct: "נכון, זה המק\"ט שעל התעודה.",
          wrong:   "המק\"ט לא תואם לתעודה. העתיקו אותו תו אחרי תו."
        }
      },

      // Checkboxes: the exception types (2 are correct: quantity gap and wrong item)
      // תיבות סימון: סוגי החריגות (2 נכונות: פער בכמות ופריט שגוי)
      {
        id: "q3-types",
        type: "checkbox",
        label: "מה סוגי החריגות שיש?",
        instructions: "סמנו את כל סוגי החריגות שמתאימים למקרה.",
        options: [
          { value: "quantity", text: "פער בכמות",    correct: true },
          { value: "damaged",  text: "פריט פגום",    correct: false },
          { value: "wrong",    text: "פריט שגוי",    correct: true },
          { value: "package",  text: "אריזה פגומה", correct: false }
        ],
        feedback: {
          missing: "לא סימנתם אף סוג חריגה.",
          correct: "מעולה! יש פער בכמות (12 במקום 10) וגם פריט שגוי (קלסרים במקום טושים).",
          partial: "חלקית. יש כאן שתי חריגות – השוו לתעודה גם את הכמות וגם את סוג הפריט.",
          partialExtra: "כמעט! מצאתם את שתי החריגות, אבל סימנתם גם חריגה שלא קיימת. הפריטים והאריזה לא פגומים.",
          wrong:   "לא בדיוק. הפריטים והאריזה לא פגומים – הבעיה היא בכמות ובסוג הפריט."
        }
      },

      // One choice: the exception description. Each option has its own message
      // בחירה אחת: תיאור החריגה. לכל תשובה יש הודעה משלה
      {
        id: "q3-description",
        type: "radio",
        label: "איזה תיאור חריגה הכי מתאים?",
        options: [
          { value: "both", text: "הגיעו 2 יחידות יותר, הגיעו קלסרים חצי שקופים במקום טושים צבעוניים.",
            correct: true,
            message: "נכון! התיאור מציין גם את הפער בכמות וגם את הפריט השגוי." },
          { value: "quantity", text: "הגיעו 2 יחידות יותר.",
            correct: false,
            message: "חסר חלק: לא ציינתם שהגיע פריט אחר מזה שבתעודה." },
          { value: "item", text: "הגיעו קלסרים חצי שקופים במקום טושים צבעוניים.",
            correct: false,
            message: "חסר חלק: לא ציינתם שהגיעו 2 יחידות יותר מהכתוב בתעודה." },
          { value: "reversed", text: "הגיעו 2 יחידות פחות, הגיעו טושים צבעוניים במקום קלסרים חצי שקופים.",
            correct: false,
            message: "בדקו את הכיוון: הגיעו 12 – יותר מ-10, והגיעו קלסרים ולא טושים." }
        ],
        feedback: {
          missing: "בחרו תיאור אחד."
        }
      }
    ]
  }
];

/* ----- General messages ----- */
/* ----- הודעות כלליות ----- */
const quizMessages = {
  submitButton: "בדיקת תשובות",

  // The tag shown at the start of each feedback (a symbol + a word, so the result is not shown by color only)
  // התגית שמופיעה בתחילת כל משוב (סמל ומילה, כדי שהתוצאה לא תוצג רק בצבע)
  statusLabels: {
    correct: "✓ נכון",
    partial: "◐ חלקית",
    wrong:   "✗ לא נכון",
    missing: "! חסרה תשובה",
    invalid: "! לא תקין"
  }
};
