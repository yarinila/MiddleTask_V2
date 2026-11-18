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
   wrong   – wrong / שגויה
   ========================================================================== */

const quizQuestions = [

  /* ----- Question 1: details to include in a report ----- */
  /* ----- שאלה 1: אילו פרטים לכלול בדיווח ----- */
  {
    id: "q1",
    type: "checkbox",
    title: "שאלה 1: אילו פרטים צריכים להיכלל בדיווח?",
    instructions: "סמנו את כל הפרטים הנדרשים.",

    // correct: true = must be checked
    // correct: true = פרט שחייב להיות מסומן
    // TODO: confirm the answer key
    // לבדוק: לאשר את מפתח התשובות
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
      partial: "חלקית. סימנתם חלק מהפרטים הנדרשים, אבל משהו חסר או מיותר. חשבו: מה צריך כדי למצוא את ההזמנה ולהבין את הפער?",
      wrong:   "לא בדיוק. ספק, יעד, מספר קרטון וברקוד כבר מקושרים להזמנה. הדיווח צריך לתאר את ההזמנה, הפריט והפער."
    }
  },

  /* ----- Question 2: a common case (learned example) ----- */
  /* ----- שאלה 2: מקרה שכיח (דוגמה שנלמדה) ----- */
  {
    id: "q2",
    type: "radio",
    title: "שאלה 2: מקרה שכיח",
    scenario: "בהזמנה רשומות 10 חבילות נייר A4. גם על תעודת המשלוח רשומות 10 חבילות. פתחתם את הקרטון, ובפנים יש 8 חבילות.",

    // TODO: add the image file
    // לבדוק: להוסיף את קובץ התמונה
    image: "assets/img/quiz-q2-paper.jpg",
    imageAlt: "קרטון פתוח ובו 8 חבילות נייר A4",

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
    title: "שאלה 3: מקרה פחות שכיח",
    scenario: "לפניכם תעודת המשלוח של מארזי הטושים.",

    // TODO: add the delivery note image, and confirm the numbers and SKU below
    // לבדוק: להוסיף את תמונת תעודת המשלוח, ולאשר את המספרים והמק"ט שבהמשך
    image: "assets/img/quiz-q3-delivery-note.jpg",
    imageAlt: "תעודת משלוח: מארזי טושים צבעוניים. כמות בהזמנה: 10 מארזים. כמות שסופקה: 12 מארזים.",

    parts: [

      // Number field / שדה מספר
      {
        id: "q3-count",
        type: "number",
        label: "כמה מארזים הגיעו ע\"פ התעודה?",
        answer: 12,
        feedback: {
          missing: "לא הזנתם כמות.",
          invalid: "יש להזין מספר שלם (בלי אותיות או נקודה עשרונית).",
          correct: "נכון, לפי התעודה הגיעו 12 מארזים.",
          wrong:   "בדקו שוב את התעודה: בשורה \"כמות שסופקה\" כתוב 12 מארזים."
        }
      },

      // Text field / שדה טקסט
      // Checking ignores spaces, dashes and upper/lower case
      // הבדיקה מתעלמת מרווחים, מקפים ואותיות גדולות/קטנות
      {
        id: "q3-sku",
        type: "text",
        label: "מה המק\"ט שמופיע על מארז הטושים?",
        answer: "MRK-12-AS",
        feedback: {
          missing: "לא הזנתם מק\"ט.",
          correct: "נכון, זה המק\"ט שעל התעודה.",
          wrong:   "המק\"ט לא תואם לתעודה. העתיקו אותו תו אחרי תו."
        }
      },

      // Checkboxes / תיבות סימון
      {
        id: "q3-details",
        type: "checkbox",
        label: "אילו פרטים תכללו בשדה \"תיאור הממצא\"?",
        instructions: "מספר המשלוח כבר הוזן, ובחרתם \"כמות\" כסוג אי־ההתאמה. סמנו את כל הפרטים הדרושים לתיאור הפער.",
        options: [
          { value: "name",    text: "שם הפריט — מארזי טושים",          correct: true },
          { value: "ordered", text: "הכמות שהוזמנה — 10 מארזים",       correct: true },
          { value: "counted", text: "הכמות שספרתם בפועל — 12 מארזים", correct: true },
          { value: "color",   text: "צבע הקרטון — חום",                correct: false }
        ],
        feedback: {
          missing: "לא סימנתם אף פרט לתיאור.",
          correct: "מעולה! הוזמנו 10, הגיעו 12 – עודף של 2 מארזים. דיווח ברור ומלא.",
          partial: "חלקית. בלי שם הפריט, הכמות שהוזמנה והכמות שנספרה – אי אפשר להבין מה הפער.",
          wrong:   "צבע הקרטון לא עוזר להבין את הפער. התיאור צריך: שם הפריט, כמה הוזמן וכמה נספר."
        }
      }
    ]
  }
];

/* ----- General messages ----- */
/* ----- הודעות כלליות ----- */
const quizMessages = {
  submitButton: "בדיקת תשובות",
  // The score line. "{score}" and "{total}" are replaced by numbers
  // שורת הציון. במקום "{score}" ו-"{total}" יופיעו מספרים
  scoreLine: "עניתם נכון על {score} מתוך {total} שאלות."
};
