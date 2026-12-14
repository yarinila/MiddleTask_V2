// The "Submit" button of the summary quiz: sending the answers to the LMS as interactions,
// then the score, the status and the session time, and closing the connection.
// Loaded after quiz.js: it does not check answers by itself, it only reads the result of the last check.
// Uses the helper functions in scorm.js (isLmsConnected, setLmsValue, saveLmsData...).
// כפתור "הגשה" של הטופס המסכם: שליחת התשובות למערכת הלמידה כאינטראקציות,
// ואחריהן הציון, הסטטוס וזמן הסשן, וסגירת החיבור.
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

// The interaction type in the LMS for each type of question in quiz-data.js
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

// Points for the score: correct = 1, partial = half a point, wrong = 0
// נקודות לציון: נכונה = 1, חלקית = חצי נקודה, שגויה = 0
const scorePoints = {
    correct: 1,
    partial: 0.5,
    wrong:   0
};

// The lowest score that passes
// הציון הנמוך ביותר שעובר
const passingScore = 60;

// The messages after submitting (Bootstrap alert color + text).
// {score} and {passingScore} are replaced with the numbers when the message is shown
// ההודעות אחרי ההגשה (צבע ההודעה של בוטסטרפ + טקסט).
// הסימונים של הציון ושל ציון המעבר מוחלפים במספרים כשההודעה מוצגת
const submitMessages = {
    savedPassed:     { color: "success", text: "ההגשה נשמרה במערכת הקורס. הציון שלכם: {score}. עברתם!" },
    savedFailed:     { color: "success", text: "ההגשה נשמרה במערכת הקורס. הציון שלכם: {score}. ציון המעבר הוא {passingScore}. אפשר לנסות שוב בניסיון חדש." },
    savedKeptPassed: { color: "success", text: "ההגשה נשמרה במערכת הקורס. הציון שלכם: {score}." },
    failed:          { color: "danger",  text: "ההגשה לא נשמרה בגלל תקלה בחיבור למערכת הקורס. רעננו את העמוד ונסו להגיש שוב." },
    offline:         { color: "warning", text: "הציון שלכם: {score}. הציון והתשובות לא נשמרו כי היחידה פועלת מחוץ למערכת הקורס." },
    review:          { color: "warning", text: "הציון שלכם: {score}. במצב צפייה התשובות והציון לא נשמרים." }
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

// The answer of a question or a part, as it is in the form now: the typed text, or a list of the values that were chosen.
// Used for the submit here, and for saving the answers in quiz-storage.js
// התשובה של שאלה או חלק, כמו שהיא עכשיו בטופס: הטקסט שהוקלד, או רשימה של הערכים שנבחרו.
// משמש להגשה כאן, ולשמירת התשובות בקובץ השמירה
function readAnswer(item) {
    if (isTypedAnswer(item)) {
        return document.getElementById(item.id).value;
    }

    const chosenValues = [];
    item.options.forEach(function (option) {
        if (document.getElementById(item.id + "-" + option.value).checked) {
            chosenValues.push(option.value);
        }
    });
    return chosenValues;
}

// The letters of some of the options, by their place in the list: the first = a, the second = b... (for example "a,c")
// האותיות של חלק מהאפשרויות, לפי המקום שלהן ברשימה: הראשונה = a, השנייה = b... (למשל "a,c")
function getOptionLetters(options, values) {
    const letters = [];
    options.forEach(function (option, index) {
        if (values.includes(option.value)) {
            letters.push(String.fromCharCode(97 + index));
        }
    });
    return letters.join(",");
}

// The correct answer in the LMS format: letters of the correct options, or the answer from the data
// התשובה הנכונה בפורמט של המערכת: האותיות של האפשרויות הנכונות, או התשובה מקובץ הנתונים
function getCorrectPattern(item) {
    if (isTypedAnswer(item)) {
        return String(item.answer);
    }

    const correctValues = [];
    item.options.forEach(function (option) {
        if (option.correct) {
            correctValues.push(option.value);
        }
    });
    return getOptionLetters(item.options, correctValues);
}

// What the learner answered, in the LMS format: the letters that were chosen, or the typed text
// מה הלומד ענה, בפורמט של המערכת: האותיות שנבחרו, או הטקסט שהוקלד
function getLearnerResponse(item) {
    const answer = readAnswer(item);
    if (isTypedAnswer(item)) {
        return answer;
    }
    return getOptionLetters(item.options, answer);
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

// The "Submit" button, and the place of the message under it
// כפתור "הגשה", והמקום של ההודעה שמתחתיו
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
            status:   status,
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

// Show a message under the buttons with the score, and move the focus to it
// (the submit button is locked, so the focus would be lost; role="status" in the HTML = read by screen readers)
// הצגת הודעה מתחת לכפתורים עם הציון, והעברת הפוקוס אליה
// (כפתור ההגשה ננעל, ולכן הפוקוס היה הולך לאיבוד; קורא המסך מקריא אותה)
function showSubmitMessage(message, score) {
    quizFinalMessage.className = "alert alert-" + message.color + " mt-3";
    quizFinalMessage.textContent = message.text
        .replace("{score}", score)
        .replace("{passingScore}", passingScore);
    quizFinalMessage.focus();
}

// The score 0-100: the sum of the points ÷ 6 × 100, rounded
// הציון 0 עד 100: סכום הנקודות ÷ 6 × 100, מעוגל
function calculateScore(results) {
    let points = 0;
    results.forEach(function (result) {
        points = points + scorePoints[result.status];
    });
    return Math.round(points / results.length * 100);
}

// Lock the whole form after the submit: every field and both buttons (the feedback stays on screen).
// The buttons of the floating delivery note (phone, js/quiz-note.js) are not locked, so the note can be read together with the feedback
// נעילת כל הטופס אחרי ההגשה: כל השדות ושני הכפתורים (המשוב נשאר על המסך).
// הכפתורים של תעודת המשלוח המרחפת (בטלפון) לא ננעלים, כדי שאפשר יהיה לקרוא את התעודה יחד עם המשוב
function lockQuizForm() {
    quizForm.querySelectorAll("input, button:not(.quiz-note-button)").forEach(function (element) {
        element.disabled = true;
    });
}

// Write the score (raw, min, max). Returns true only if all were written
// כתיבת הציון (הציון, המינימום והמקסימום). מחזירה אמת רק אם הכול נכתב
function sendScore(score) {
    const rawSent = setLmsValue("cmi.core.score.raw", String(score));
    const minSent = setLmsValue("cmi.core.score.min", "0");
    const maxSent = setLmsValue("cmi.core.score.max", "100");
    return rawSent && minSent && maxSent;
}

// Write the status: passed or failed by the score.
// If the learner already passed in this attempt – nothing is written, so the status is not lowered
// כתיבת הסטטוס: עבר או נכשל לפי הציון.
// אם הלומד כבר עבר בניסיון הזה – לא כותבים כלום, כדי שהסטטוס לא יירד
function sendLessonStatus(score) {
    if (wasAlreadyPassed) {
        return true;
    }
    let status = "failed";
    if (score >= passingScore) {
        status = "passed";
    }
    return setLmsValue("cmi.core.lesson_status", status);
}

// Choose the message after a submit that reached the LMS
// בחירת ההודעה אחרי הגשה שהגיעה למערכת
function getSavedMessage(allSaved, score) {
    if (!allSaved) {
        return submitMessages.failed;
    }
    if (wasAlreadyPassed) {
        return submitMessages.savedKeptPassed;
    }
    if (score >= passingScore) {
        return submitMessages.savedPassed;
    }
    return submitMessages.savedFailed;
}

// The current time in the LMS format (formatTime is in scorm.js)
// השעה הנוכחית בפורמט של המערכת (פונקציית העיצוב של הזמן נמצאת בקובץ הסקורם)
function getCurrentTime() {
    const now = new Date();
    return formatTime(now.getHours(), now.getMinutes(), now.getSeconds());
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

// Click on "Submit": lock the form first (so a double click sends once), then send or explain why not.
// Order: interactions, score, status, session time, exit, save – and then quit once
// לחיצה על "הגשה": קודם נועלים את הטופס (כדי שלחיצה כפולה תשלח פעם אחת), ואז שולחים או מסבירים למה לא.
// הסדר: אינטראקציות, ציון, סטטוס, זמן סשן, יציאה, שמירה – ואז סגירה אחת
function submitQuiz() {
    if (lastCheckResults === null || hasSubmitted) {
        return;
    }
    hasSubmitted = true;
    lockQuizForm();

    // Delete the saved answers (quiz-storage.js), so a new attempt starts empty
    // מחיקת התשובות השמורות, כדי שניסיון חדש יתחיל ריק
    clearSavedAnswers();

    const score = calculateScore(lastCheckResults);

    // Outside the LMS, or in review / browse mode – nothing is sent, only the score is shown
    // מחוץ למערכת, או במצב צפייה / תצוגה מקדימה – לא שולחים כלום, רק מציגים את הציון
    if (!isLmsConnected) {
        showSubmitMessage(submitMessages.offline, score);
        return;
    }
    if (isReviewOrBrowseMode) {
        showSubmitMessage(submitMessages.review, score);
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

    // Score, status, session time and a normal exit (each one is written even if an earlier one failed)
    // ציון, סטטוס, זמן סשן ויציאה רגילה (כל אחד נכתב גם אם הקודם נכשל)
    const scoreSent = sendScore(score);
    const statusSent = sendLessonStatus(score);
    const timeSent = saveSessionTime();
    const exitSent = setSubmittedExit();

    // Save once, after everything, then close the connection (after it, leaving the page does not call quit again)
    // שומרים פעם אחת, אחרי הכול, ואז סוגרים את החיבור (אחרי זה, יציאה מהעמוד לא סוגרת שוב)
    const saved = saveLmsData();
    closeLmsConnection();

    const allSaved = allSent && scoreSent && statusSent && timeSent && exitSent && saved;
    showSubmitMessage(getSavedMessage(allSaved, score), score);
}


// =========================================================
// 5. Events
// 5. אירועים
// =========================================================

// After "Check answers" – this listener runs after the check in quiz.js (it was added after it)
// אחרי "בדיקת תשובות" – המאזין הזה רץ אחרי הבדיקה בקובץ הבוחן (כי הוא נוסף אחריו)
quizForm.addEventListener("submit", saveCheckResults);

// Typing or choosing – the check is no longer valid
// הקלדה או בחירה – הבדיקה כבר לא תקפה
quizForm.addEventListener("input", cancelCheckResults);
quizForm.addEventListener("change", cancelCheckResults);

quizFinalSubmitButton.addEventListener("click", submitQuiz);
