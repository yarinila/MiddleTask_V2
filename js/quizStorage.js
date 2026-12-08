// Keeping the answers of the summary quiz after a refresh, or after leaving and coming back.
// Inside the LMS the answers are kept in cmi.suspend_data, outside it in the browser's localStorage.
// Only the answers are kept (not the feedback). The saved data is deleted on submit.
// Loaded after quizSubmit.js: it uses the form, the flat list of questions (submitItems) and hasSubmitted,
// and the helper functions in scorm.js (isLmsConnected, setLmsValue, saveLmsData, endLmsConnection).
// שמירת התשובות של הטופס המסכם אחרי רענון, או אחרי יציאה וחזרה.
// בתוך מערכת הלמידה התשובות נשמרות בשדה השמירה של המערכת, ומחוץ לה באחסון המקומי של הדפדפן.
// נשמרות רק התשובות (לא המשוב). המידע השמור נמחק בהגשה.
// נטען אחרי קובץ ההגשה: משתמש בטופס, ברשימה השטוחה של השאלות ובדגל ההגשה,
// ובפונקציות העזר שבקובץ הסקורם.


// =========================================================
// 1. Settings
// 1. הגדרות
// =========================================================

// The key of the saved answers in the browser's storage (outside the LMS)
// המפתח של התשובות השמורות באחסון של הדפדפן (מחוץ למערכת)
const savedAnswersKey = "tzomet-quiz-answers";

// In review or browse mode nothing is saved and nothing is restored
// במצב צפייה או תצוגה מקדימה לא שומרים ולא משחזרים
function canUseStorage() {
    return !isReviewOrBrowseMode;
}


// =========================================================
// 2. Reading the answers from the form, and putting them back
// 2. קריאת התשובות מהטופס, והחזרה שלהן לטופס
// =========================================================

// All the answers as one object, by the id of each question or part.
// Checkboxes = a list of the checked values, radio = the chosen value ("" = none), number / text = the typed text
// כל התשובות כאובייקט אחד, לפי המזהה של כל שאלה או חלק.
// תיבות סימון = רשימת הערכים שסומנו, בחירה אחת = הערך שנבחר (ריק = לא נבחר), מספר או טקסט = מה שהוקלד
function collectAnswers() {
    const answers = {};

    submitItems.forEach(function (item) {
        if (item.type === "number" || item.type === "text") {
            answers[item.id] = document.getElementById(item.id).value;
            return;
        }

        const checkedValues = [];
        item.options.forEach(function (option) {
            if (document.getElementById(item.id + "-" + option.value).checked) {
                checkedValues.push(option.value);
            }
        });

        if (item.type === "radio") {
            answers[item.id] = checkedValues[0] || "";
        } else {
            answers[item.id] = checkedValues;
        }
    });

    return answers;
}

// Fill the form with saved answers. A value that does not fit the question is skipped.
// Filling by code does not fire change / input events, so no check runs and the submit button stays locked
// מילוי הטופס בתשובות שמורות. ערך שלא מתאים לשאלה לא נכנס.
// מילוי מהקוד לא מפעיל אירועי שינוי או הקלדה, ולכן שום בדיקה לא רצה וכפתור ההגשה נשאר נעול
function restoreAnswers(answers) {
    submitItems.forEach(function (item) {
        const savedValue = answers[item.id];

        if (item.type === "number" || item.type === "text") {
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
//    A failure is written in the console only – the learner keeps working without saving.
// 3. שמירה, טעינה ומחיקה.
//    תקלה נרשמת רק בקונסול – הלומד ממשיך לעבוד בלי שמירה.
// =========================================================

// Save all the answers as JSON text. After the submit nothing is saved again
// שמירת כל התשובות כטקסט. אחרי ההגשה לא שומרים יותר
function saveAnswers() {
    if (!canUseStorage() || hasSubmitted) {
        return;
    }
    const answersText = JSON.stringify(collectAnswers());

    // Inside the LMS: write the field, then ask the LMS to save it (setLmsValue already logs a failure)
    // בתוך המערכת: כותבים את השדה, ואז מבקשים מהמערכת לשמור (פונקציית הכתיבה כבר רושמת תקלה)
    if (isLmsConnected) {
        if (setLmsValue("cmi.suspend_data", answersText)) {
            saveLmsData();
        }
        return;
    }

    // Outside the LMS: the browser's storage (may be blocked, for example in private browsing)
    // מחוץ למערכת: האחסון של הדפדפן (יכול להיות חסום, למשל בגלישה בסתר)
    try {
        localStorage.setItem(savedAnswersKey, answersText);
    } catch (error) {
        console.warn("Saving the answers failed: " + error.message);
    }
}

// Read the saved answers. Returns null when there is nothing saved, or the saved text is broken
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

// Delete the saved answers – called by submitQuiz (quizSubmit.js).
// Inside the LMS an empty field is written; the submit saves it together with everything else, before quit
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

// Leaving the page: first save the answers (also a text field the learner did not leave yet),
// and only then close the LMS connection – after quit nothing can be written
// יציאה מהעמוד: קודם שומרים את התשובות (גם שדה טקסט שהלומד עוד לא יצא ממנו),
// ורק אחר כך סוגרים את החיבור למערכת – אחרי הסגירה אי אפשר לכתוב
function saveAndLeave() {
    saveAnswers();
    endLmsConnection();
}


// =========================================================
// 4. Start – runs when the page loads
// 4. התחלה – רץ כשהעמוד נטען
// =========================================================

// Fill the form with the saved answers, if there are any
// ממלאים את הטופס בתשובות השמורות, אם יש
if (canUseStorage()) {
    const savedAnswers = loadSavedAnswers();
    if (savedAnswers !== null) {
        restoreAnswers(savedAnswers);
    }
}

// Save on every change of an answer (change = a choice, or leaving a field – not every key press)
// שמירה בכל שינוי תשובה (בחירה, או יציאה משדה – לא בכל הקשה)
quizForm.addEventListener("change", saveAnswers);

// scorm.js closes the connection on pagehide. Its listener is replaced with one that saves first and then closes,
// so the order is sure (listeners run in the order they were added, and scorm.js is loaded first)
// קובץ הסקורם סוגר את החיבור ביציאה מהעמוד. מחליפים את המאזין שלו במאזין ששומר קודם ואז סוגר,
// כדי שהסדר יהיה בטוח (מאזינים רצים לפי סדר ההוספה, וקובץ הסקורם נטען ראשון)
window.removeEventListener("pagehide", endLmsConnection);
window.addEventListener("pagehide", saveAndLeave);
