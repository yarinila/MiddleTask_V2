// The "Submit" button of the summary quiz – milestone 2: sending the answers to the LMS as interactions.
// Loaded after quiz.js: it does not check answers by itself, it only reads the result of the last check.
// Uses the helper functions in scorm.js (isLmsConnected, setLmsValue, saveLmsData...).
// כפתור "הגשה" של הטופס המסכם – אבן דרך 2: שליחת התשובות למערכת הלמידה כאינטראקציות.
// נטען אחרי קובץ הבוחן: הוא לא בודק תשובות בעצמו, רק קורא את התוצאה של הבדיקה האחרונה.
// משתמש בפונקציות העזר שבקובץ הסקורם.


// =========================================================
// 1. Settings and texts
// 1. הגדרות וטקסטים
// =========================================================

// The interaction id in the LMS for each question or part (no spaces, no Hebrew)
// המזהה של האינטראקציה במערכת לכל שאלה או חלק (בלי רווחים ובלי עברית)
const interactionIds = {
    "q1":             "Q1_items_to_report",
    "q2":             "Q2_package_situation",
    "q3-count":       "Q3_1_package_quantity",
    "q3-sku":         "Q3_2_package_makat",
    "q3-types":       "Q3_3_exception",
    "q3-description": "Q3_4_exception_description"
};

// The interaction type in the LMS for each type of question in quizData.js
// סוג האינטראקציה במערכת לכל סוג שאלה בקובץ נתוני הבוחן
const interactionTypes = {
    checkbox: "choice",
    radio:    "choice",
    number:   "numeric",
    text:     "fill-in"
};

// The result sent for each feedback status (partial = half a point)
// התוצאה שנשלחת לכל סטטוס משוב (חלקית = חצי נקודה)
const interactionResults = {
    correct: "correct",
    partial: "0.5",
    wrong:   "wrong"
};

// The messages after submitting (Bootstrap alert color + text)
// ההודעות אחרי ההגשה (צבע ההודעה של בוטסטרפ + טקסט)
const submitMessages = {
    saved:   { color: "success", text: "ההגשה נשמרה במערכת הקורס." },
    failed:  { color: "danger",  text: "ההגשה לא נשמרה בגלל תקלה בחיבור למערכת הקורס. רעננו את העמוד ונסו להגיש שוב." },
    offline: { color: "warning", text: "ההגשה התקבלה, אבל התשובות לא נשמרו כי היחידה פועלת מחוץ למערכת הקורס." },
    review:  { color: "warning", text: "ההגשה התקבלה, אבל במצב צפייה התשובות לא נשמרות." }
};


// =========================================================
// 2. The questions as one flat list (question 3 is split into its 4 parts)
// 2. השאלות כרשימה אחת שטוחה (שאלה 3 מתפרקת ל-4 החלקים שלה)
// =========================================================

const submitItems = [];
quizQuestions.forEach(function (question) {
    if (question.type === "group") {
        question.parts.forEach(function (part) {
            submitItems.push(part);
        });
    } else {
        submitItems.push(question);
    }
});

// The letter of an option by its place in the list: the first = a, the second = b...
// האות של אפשרות לפי המקום שלה ברשימה: הראשונה = a, השנייה = b...
function getOptionLetter(index) {
    return String.fromCharCode(97 + index);
}

// The correct answer in the LMS format: letters of the correct options, or the answer from the data
// התשובה הנכונה בפורמט של המערכת: האותיות של האפשרויות הנכונות, או התשובה מקובץ הנתונים
function getCorrectPattern(item) {
    if (item.type === "number" || item.type === "text") {
        return String(item.answer);
    }

    const letters = [];
    item.options.forEach(function (option, index) {
        if (option.correct) {
            letters.push(getOptionLetter(index));
        }
    });
    return letters.join(",");
}

// What the learner answered, in the LMS format: the letters that were chosen, or the typed text
// מה הלומד ענה, בפורמט של המערכת: האותיות שנבחרו, או הטקסט שהוקלד
function getLearnerResponse(item) {
    if (item.type === "number" || item.type === "text") {
        return document.getElementById(item.id).value;
    }

    const letters = [];
    item.options.forEach(function (option, index) {
        if (document.getElementById(item.id + "-" + option.value).checked) {
            letters.push(getOptionLetter(index));
        }
    });
    return letters.join(",");
}

// The status the last check left on the feedback box (for example "quiz-feedback-partial" = "partial")
// הסטטוס שהבדיקה האחרונה השאירה על תיבת המשוב (למשל המחלקה של חלקית = חלקית)
function getCheckStatus(item) {
    const feedbackBox = document.getElementById(item.id + "-feedback");
    let status = "";

    feedbackBox.classList.forEach(function (className) {
        if (className.startsWith("quiz-feedback-")) {
            status = className.replace("quiz-feedback-", "");
        }
    });
    return status;
}


// =========================================================
// 3. The results of the last check – this is what is sent on submit
// 3. התוצאות של הבדיקה האחרונה – זה מה שנשלח בהגשה
// =========================================================

// null = there is no valid check (no check yet, or the form changed after it)
// ריק = אין בדיקה תקפה (עוד לא נבדק, או שהטופס השתנה אחרי הבדיקה)
let lastCheckResults = null;

// true after the learner submitted – then the button never opens again (one submit only)
// אמת אחרי שהלומד הגיש – ואז הכפתור לא נפתח שוב (הגשה אחת בלבד)
let hasSubmitted = false;

const quizFinalSubmitButton = document.getElementById("quiz-final-submit");
const quizFinalMessage = document.getElementById("quiz-final-message");

// Save the results of the check that just ran. The button opens only if no field is missing or invalid
// שמירת התוצאות של הבדיקה שרצה עכשיו. הכפתור נפתח רק אם אף שדה לא חסר ולא לא-תקין
function saveCheckResults() {
    const results = [];
    let allFilled = true;

    submitItems.forEach(function (item) {
        const status = getCheckStatus(item);

        if (interactionResults[status] === undefined) {
            allFilled = false;
        }

        results.push({
            id:       interactionIds[item.id],
            type:     interactionTypes[item.type],
            pattern:  getCorrectPattern(item),
            response: getLearnerResponse(item),
            result:   interactionResults[status]
        });
    });

    if (allFilled) {
        lastCheckResults = results;
    } else {
        lastCheckResults = null;
    }
    quizFinalSubmitButton.disabled = (lastCheckResults === null || hasSubmitted);
}

// Any change in the form cancels the last check – the learner must check again before submitting
// כל שינוי בטופס מבטל את הבדיקה האחרונה – צריך לבדוק שוב לפני ההגשה
function cancelCheckResults() {
    lastCheckResults = null;
    quizFinalSubmitButton.disabled = true;
}


// =========================================================
// 4. Submitting
// 4. ההגשה
// =========================================================

// Show a message under the buttons (role="status" in the HTML = read by screen readers)
// הצגת הודעה מתחת לכפתורים (קורא המסך מקריא אותה)
function showSubmitMessage(message) {
    quizFinalMessage.className = "alert alert-" + message.color + " mt-3";
    quizFinalMessage.textContent = message.text;
}

// The current time in the LMS format HH:MM:SS
// השעה הנוכחית בפורמט של המערכת: שעות:דקות:שניות
function getCurrentTime() {
    const now = new Date();
    const parts = [now.getHours(), now.getMinutes(), now.getSeconds()];

    return parts.map(function (number) {
        return String(number).padStart(2, "0");
    }).join(":");
}

// Write one interaction at place n. Returns true only if every field was written
// כתיבת אינטראקציה אחת במקום n. מחזירה אמת רק אם כל השדות נכתבו
function sendInteraction(n, interaction, time) {
    const prefix = "cmi.interactions." + n + ".";
    const fields = [
        ["id",                          interaction.id],
        ["type",                        interaction.type],
        ["time",                        time],
        ["correct_responses.0.pattern", interaction.pattern],
        ["student_response",            interaction.response],
        ["result",                      interaction.result]
    ];

    let allWritten = true;
    fields.forEach(function (field) {
        if (!setLmsValue(prefix + field[0], field[1])) {
            allWritten = false;
        }
    });
    return allWritten;
}

// Click on "Submit": lock the button first (so a double click sends once), then send or explain why not
// לחיצה על "הגשה": קודם נועלים את הכפתור (כדי שלחיצה כפולה תשלח פעם אחת), ואז שולחים או מסבירים למה לא
function submitQuiz() {
    if (lastCheckResults === null || hasSubmitted) {
        return;
    }
    hasSubmitted = true;
    quizFinalSubmitButton.disabled = true;

    // Outside the LMS, or in review / browse mode – nothing is sent
    // מחוץ למערכת, או במצב צפייה / תצוגה מקדימה – לא שולחים כלום
    if (!isLmsConnected) {
        showSubmitMessage(submitMessages.offline);
        return;
    }
    if (isReviewOrBrowseMode) {
        showSubmitMessage(submitMessages.review);
        return;
    }

    // New interactions are added after the ones that already exist, all with the same submit time
    // האינטראקציות החדשות נוספות אחרי אלה שכבר קיימות, כולן עם אותה שעת הגשה
    const firstIndex = getInteractionCount();
    const time = getCurrentTime();
    let allSent = true;

    lastCheckResults.forEach(function (interaction, index) {
        if (!sendInteraction(firstIndex + index, interaction, time)) {
            allSent = false;
        }
    });

    // Save once, after all the interactions
    // שומרים פעם אחת, אחרי כל האינטראקציות
    const saved = saveLmsData();

    if (allSent && saved) {
        showSubmitMessage(submitMessages.saved);
    } else {
        showSubmitMessage(submitMessages.failed);
    }
}


// =========================================================
// 5. Events
// 5. אירועים
// =========================================================

// After "Check answers" – this listener runs after the check in quiz.js (it was added after it)
// אחרי "בדיקת תשובות" – המאזין הזה רץ אחרי הבדיקה בקובץ הבוחן (כי הוא נוסף אחריו)
quizForm.addEventListener("submit", saveCheckResults);

// Typing, choosing or resetting – the check is no longer valid
// הקלדה, בחירה או איפוס – הבדיקה כבר לא תקפה
quizForm.addEventListener("input", cancelCheckResults);
quizForm.addEventListener("change", cancelCheckResults);
quizForm.addEventListener("reset", cancelCheckResults);

quizFinalSubmitButton.addEventListener("click", submitQuiz);
