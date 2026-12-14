// Saving the answers of the summary quiz, so they stay after a refresh or after leaving and coming back.
// Inside the course system (LMS) they are saved there. Outside it they are saved in the browser.
// Only the answers are saved, not the feedback. They are deleted after submitting.
// This file uses functions from quiz-submit.js and scorm.js, so it comes after them
// שמירת התשובות של הטופס המסכם אחרי רענון, או אחרי יציאה וחזרה.
// בתוך מערכת הלמידה התשובות נשמרות בשדה השמירה של המערכת, ומחוץ לה באחסון המקומי של הדפדפן.
// נשמרות רק התשובות (לא המשוב). המידע השמור נמחק בהגשה.
// נטען אחרי קובץ ההגשה: משתמש בטופס, ברשימה השטוחה של השאלות, בקריאת התשובה ובדגל ההגשה,
// ובפונקציות העזר שבקובץ הסקורם.


// =========================================================
// 1. Settings
// 1. הגדרות
// =========================================================

// The name of the saved answers in the browser
// המפתח של התשובות השמורות באחסון של הדפדפן (מחוץ למערכת)
const savedAnswersKey = "tzomet-quiz-answers";

// Can we save now? When the learner only looks at an old attempt, nothing is saved
// במצב צפייה או תצוגה מקדימה לא שומרים ולא משחזרים
function canUseStorage() {
    return !isReviewOrBrowseMode;
}


// =========================================================
// 2. Reading the answers from the quiz, and putting them back
// 2. קריאת התשובות מהטופס, והחזרה שלהן לטופס
// =========================================================

// Collect all the answers from the quiz into one object
// כל התשובות כאובייקט אחד, לפי המזהה של כל שאלה או חלק.
// תיבות סימון = רשימת הערכים שסומנו, בחירה אחת = הערך שנבחר (ריק = לא נבחר), מספר או טקסט = מה שהוקלד
function collectAnswers() {
    const answers = {};

    submitItems.forEach(function (item) {
        const answer = readAnswer(item);

        if (item.type === "radio") {
            answers[item.id] = answer[0] || "";
        } else {
            answers[item.id] = answer;
        }
    });

    return answers;
}

// Put saved answers back in the quiz. Answers that do not fit the question are skipped
// מילוי הטופס בתשובות שמורות. ערך שלא מתאים לשאלה לא נכנס.
// מילוי מהקוד לא מפעיל אירועי שינוי או הקלדה, ולכן שום בדיקה לא רצה וכפתור ההגשה נשאר נעול
function restoreAnswers(answers) {
    submitItems.forEach(function (item) {
        const savedValue = answers[item.id];

        if (isTypedAnswer(item)) {
            if (typeof savedValue === "string") {
                document.getElementById(item.id).value = savedValue;
            }
            return;
        }

        item.options.forEach(function (option) {
            const input = document.getElementById(item.id + "-" + option.value);

            if (item.type === "radio") {
                input.checked = (savedValue === option.value);
            } else {
                input.checked = Array.isArray(savedValue) && savedValue.includes(option.value);
            }
        });
    });
}


// =========================================================
// 3. Saving, loading and deleting.
//    If saving fails, the learner can continue as usual, and only the console shows it
// 3. שמירה, טעינה ומחיקה.
//    תקלה נרשמת רק בקונסול – הלומד ממשיך לעבוד בלי שמירה.
// =========================================================

// Save all the answers. After submitting, nothing is saved again
// שמירת כל התשובות כטקסט. אחרי ההגשה לא שומרים יותר
function saveAnswers() {
    if (!canUseStorage() || hasSubmitted) {
        return;
    }
    const answersText = JSON.stringify(collectAnswers());

    // Inside the LMS: write the answers, and ask the LMS to keep them
    // בתוך המערכת: כותבים את השדה, ואז מבקשים מהמערכת לשמור (פונקציית הכתיבה כבר רושמת תקלה)
    if (isLmsConnected) {
        if (setLmsValue("cmi.suspend_data", answersText)) {
            saveLmsData();
        }
        return;
    }

    // Outside the LMS: save in the browser. Some browsers block this, for example in a private window
    // מחוץ למערכת: האחסון של הדפדפן (יכול להיות חסום, למשל בגלישה בסתר)
    try {
        localStorage.setItem(savedAnswersKey, answersText);
    } catch (error) {
        console.warn("Saving the answers failed: " + error.message);
    }
}

// Read the saved answers. Returns null when there are none, or when they are broken
// קריאת התשובות השמורות. מחזירה ריק כשאין כלום שמור, או כשהטקסט השמור פגום
function loadSavedAnswers() {
    let answersText = "";

    if (isLmsConnected) {
        answersText = scorm.get("cmi.suspend_data");
    } else {
        try {
            answersText = localStorage.getItem(savedAnswersKey);
        } catch (error) {
            console.warn("Reading the saved answers failed: " + error.message);
        }
    }

    if (!answersText) {
        return null;
    }

    try {
        const answers = JSON.parse(answersText);
        if (answers !== null && typeof answers === "object") {
            return answers;
        }
    } catch (error) {
        console.warn("The saved answers are broken and were ignored: " + error.message);
    }
    return null;
}

// Delete the saved answers (quiz-submit.js uses it after submitting)
// מחיקת התשובות השמורות – נקרא מתוך פונקציית ההגשה.
// בתוך המערכת נכתב שדה ריק; ההגשה שומרת אותו יחד עם כל השאר, לפני סגירת החיבור
function clearSavedAnswers() {
    if (!canUseStorage()) {
        return;
    }

    if (isLmsConnected) {
        setLmsValue("cmi.suspend_data", "");
        return;
    }

    try {
        localStorage.removeItem(savedAnswersKey);
    } catch (error) {
        console.warn("Deleting the saved answers failed: " + error.message);
    }
}

// When leaving the page: first save the answers, and only then close the connection.
// After the connection is closed, nothing can be saved
// יציאה מהעמוד: קודם שומרים את התשובות (גם שדה טקסט שהלומד עוד לא יצא ממנו),
// ורק אחר כך סוגרים את החיבור למערכת – אחרי הסגירה אי אפשר לכתוב
function saveAndLeave() {
    saveAnswers();
    endLmsConnection();
}


// =========================================================
// 4. Start: runs when the page loads
// 4. התחלה – רץ כשהעמוד נטען
// =========================================================

// If there are saved answers, put them back in the quiz
// ממלאים את הטופס בתשובות השמורות, אם יש
if (canUseStorage()) {
    const savedAnswers = loadSavedAnswers();
    if (savedAnswers !== null) {
        restoreAnswers(savedAnswers);
    }
}

// Save after every change of an answer
// שמירה בכל שינוי תשובה (בחירה, או יציאה משדה – לא בכל הקשה)
quizForm.addEventListener("change", saveAnswers);

// scorm.js also closes the connection when leaving the page. We replace it with our function, which saves first and then closes
// קובץ הסקורם סוגר את החיבור ביציאה מהעמוד. מחליפים את המאזין שלו במאזין ששומר קודם ואז סוגר,
// כדי שהסדר יהיה בטוח (מאזינים רצים לפי סדר ההוספה, וקובץ הסקורם נטען ראשון)
window.removeEventListener("pagehide", endLmsConnection);
window.addEventListener("pagehide", saveAndLeave);
