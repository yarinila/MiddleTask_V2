// Connection to the LMS (SCORM 1.2): connecting, the learner name, working outside the LMS,
// and the helper functions that the submit (quiz-submit.js) and the saved answers (quiz-storage.js) use to read and write data and close the connection.
// Uses the helper library in SCORM_API_wrapper.js (pipwerks), which must be loaded before this file.
// חיבור למערכת הלמידה: פתיחת קשר, שם הלומד, עבודה מחוץ למערכת,
// ופונקציות העזר שההגשה ושמירת התשובות משתמשות בהן כדי לקרוא ולכתוב נתונים ולסגור את החיבור.
// משתמש בספריית העזר שבקובץ העזר של סקורם, שחייבת להיטען לפני הקובץ הזה.


// =========================================================
// 1. Connection state – the submit, the saved answers and the summary use these variables too
// 1. מצב החיבור – גם ההגשה, שמירת התשובות והסיכום משתמשים במשתנים האלה
// =========================================================

// Shortcut to the library's SCORM object
// קיצור לאובייקט של הספרייה
const scorm = pipwerks.SCORM;

// Turn off the library's debug mode, so it does not write every action in the console (our own warnings still work)
// מכבים את מצב הדיבאג של הספרייה, כדי שלא תרשום כל פעולה בקונסול (האזהרות שלנו ממשיכות לעבוד)
pipwerks.debug.isActive = false;

// true only when the connection to the LMS was opened successfully
// אמת רק כשהחיבור למערכת הלמידה נפתח בהצלחה
let isLmsConnected = false;

// true in review or browse mode – then nothing is sent to the LMS
// אמת במצב צפייה או תצוגה מקדימה – ואז לא שולחים כלום למערכת
let isReviewOrBrowseMode = false;

// true when the learner already passed in this attempt – then the status is never lowered to failed
// אמת כשהלומד כבר עבר בניסיון הזה – ואז לא מורידים את הסטטוס לנכשל
let wasAlreadyPassed = false;

// When the connection was opened (milliseconds) – used to calculate the session time
// מתי נפתח החיבור (באלפיות שנייה) – משמש לחישוב זמן הסשן
let sessionStartTime = 0;

// The real learner name, read once when the page loads (after the submit the connection is closed). The summary uses it too.
// Empty outside the LMS, or when the LMS has no name
// השם האמיתי של הלומד, נקרא פעם אחת כשהעמוד נטען (אחרי ההגשה החיבור נסגר). גם הסיכום משתמש בו.
// ריק מחוץ למערכת, או כשאין שם במערכת
let learnerName = "";


// =========================================================
// 2. Opening and closing the connection
// 2. פתיחה וסגירה של החיבור
// =========================================================

// Open the connection. We use SCORM 1.2 only, so the library looks only for the 1.2 API.
// On the first entry the library sets lesson_status to incomplete by itself.
// פתיחת החיבור. משתמשים רק בגרסה 1.2, כך שהספרייה מחפשת רק את הממשק של הגרסה הזאת.
// בכניסה הראשונה הספרייה קובעת לבד שהסטטוס הוא "לא הושלם".
function startLmsConnection() {
    scorm.version = "1.2";
    sessionStartTime = Date.now();
    isLmsConnected = scorm.init();
}

// Close the connection (quit). Used after the submit, and when leaving the page.
// The flag is turned off, so quit is never called twice.
// סגירת החיבור. משמש אחרי ההגשה, וביציאה מהעמוד.
// מכבים את הדגל, כדי שהסגירה לא תיקרא פעמיים.
function closeLmsConnection() {
    if (!isLmsConnected) {
        return;
    }
    if (!scorm.quit()) {
        console.warn("SCORM quit failed (error code " + scorm.debug.getCode() + ")");
    }
    isLmsConnected = false;
}

// Leaving the page without submitting: save the session time, then close.
// The status stays incomplete, and the library sets exit to suspend by itself.
// In review or browse mode nothing is written – only close.
// After a submit the connection is already closed, so nothing happens here.
// יציאה מהעמוד בלי הגשה: שומרים את זמן הסשן, ואז סוגרים.
// הסטטוס נשאר "לא הושלם", והספרייה קובעת לבד יציאה במצב השהיה.
// במצב צפייה או תצוגה מקדימה לא כותבים כלום – רק סוגרים.
// אחרי הגשה החיבור כבר סגור, ולכן לא קורה כאן כלום.
function endLmsConnection() {
    if (!isLmsConnected) {
        return;
    }
    if (!isReviewOrBrowseMode) {
        saveSessionTime();
    }
    closeLmsConnection();
}


// =========================================================
// 3. Lesson mode (normal / review / browse)
// 3. מצב השיעור (רגיל / צפייה / תצוגה מקדימה)
// =========================================================

// Read the mode once on load, and remember if it is review or browse
// קוראים את המצב פעם אחת בטעינה, וזוכרים אם זה מצב צפייה או תצוגה מקדימה
function readLessonMode() {
    if (!isLmsConnected) {
        return;
    }
    const lessonMode = scorm.get("cmi.core.lesson_mode");
    isReviewOrBrowseMode = (lessonMode === "review" || lessonMode === "browse");
}

// Read the status once on load, and remember if the learner already passed (a return to the same attempt)
// קוראים את הסטטוס פעם אחת בטעינה, וזוכרים אם הלומד כבר עבר (חזרה לאותו ניסיון)
function readLessonStatus() {
    if (!isLmsConnected) {
        return;
    }
    wasAlreadyPassed = (scorm.get("cmi.core.lesson_status") === "passed");
}


// =========================================================
// 4. The learner name
// 4. שם הלומד
// =========================================================

// The LMS returns "Last, First" – turn it into "First Last".
// No comma = keep the name as it is. Empty name = return an empty text.
// המערכת מחזירה "משפחה, פרטי" – הופכים ל"פרטי משפחה".
// אין פסיק = משאירים את השם כמו שהוא. שם ריק = מחזירים טקסט ריק.
function formatLearnerName(rawName) {
    const name = (rawName || "").trim();
    const commaIndex = name.indexOf(",");

    if (commaIndex === -1) {
        return name;
    }

    const lastName = name.slice(0, commaIndex).trim();
    const firstName = name.slice(commaIndex + 1).trim();
    return (firstName + " " + lastName).trim();
}

// Read the name, keep it, and put it in the page title. Without a name the default text from the HTML stays.
// textContent = the name is shown as plain text, never as code.
// קוראים את השם, שומרים אותו, ומכניסים אותו לכותרת העמוד. בלי שם נשאר טקסט ברירת המחדל מהעמוד.
// השם מוצג כטקסט רגיל בלבד, ולא כקוד.
function showLearnerName() {
    if (!isLmsConnected) {
        return;
    }
    learnerName = formatLearnerName(scorm.get("cmi.core.student_name"));

    if (learnerName !== "") {
        document.getElementById("learner-name").textContent = learnerName;
    }
}


// =========================================================
// 5. Notices to the learner
// 5. הודעות ללומד
// =========================================================

// Show a hidden notice (the notices are written in the HTML and hidden with d-none)
// הצגת הודעה מוסתרת (ההודעות כתובות בעמוד ומוסתרות כברירת מחדל)
function showNotice(noticeId) {
    document.getElementById(noticeId).classList.remove("d-none");
}

// Outside the LMS – the offline notice. In review or browse mode – the "not saved" notice.
// מחוץ למערכת – הודעת העבודה ללא מערכת. במצב צפייה או תצוגה מקדימה – הודעה שהתשובות לא יישמרו.
function showConnectionNotice() {
    if (!isLmsConnected) {
        showNotice("lms-offline-notice");
    } else if (isReviewOrBrowseMode) {
        showNotice("lms-review-notice");
    }
}


// =========================================================
// 6. Reading and writing data – used by the submit (quiz-submit.js) and by the saved answers (quiz-storage.js).
//    Every function checks the connection first, so nothing breaks outside the LMS.
// 6. קריאה וכתיבה של נתונים – משמש את ההגשה ואת שמירת התשובות.
//    כל פונקציה בודקת קודם את החיבור, כדי ששום דבר לא יישבר מחוץ למערכת.
// =========================================================

// How many interactions the LMS already has (new ones are added after them). Empty or not a number = 0
// כמה אינטראקציות כבר יש במערכת (החדשות נוספות אחריהן). ריק או לא מספר = 0
function getInteractionCount() {
    if (!isLmsConnected) {
        return 0;
    }
    const count = parseInt(scorm.get("cmi.interactions._count"), 10);
    if (isNaN(count)) {
        return 0;
    }
    return count;
}

// Write one field. If it fails – write the field name and the error code in the console.
// Returns true when the write succeeded
// כתיבת שדה אחד. אם הכתיבה נכשלת – רושמים בקונסול את שם השדה ואת קוד השגיאה.
// מחזירה אמת כשהכתיבה הצליחה
function setLmsValue(field, value) {
    if (!isLmsConnected) {
        return false;
    }
    const success = scorm.set(field, value);
    if (!success) {
        console.warn("SCORM set failed: " + field + " (error code " + scorm.debug.getCode() + ")");
    }
    return success;
}

// Ask the LMS to save everything that was written (commit). Returns true when it succeeded
// מבקשים מהמערכת לשמור את כל מה שנכתב. מחזירה אמת כשהשמירה הצליחה
function saveLmsData() {
    if (!isLmsConnected) {
        return false;
    }
    const success = scorm.save();
    if (!success) {
        console.warn("SCORM save failed (error code " + scorm.debug.getCode() + ")");
    }
    return success;
}

// Hours, minutes and seconds in the SCORM 1.2 format HH:MM:SS (for example 01:05:09).
// Used for the session time here, and for the submit time in quiz-submit.js
// שעות, דקות ושניות בפורמט של סקורם (למשל 01:05:09).
// משמש לזמן הסשן כאן, ולשעת ההגשה בקובץ ההגשה
function formatTime(hours, minutes, seconds) {
    return [hours, minutes, seconds].map(function (number) {
        return String(number).padStart(2, "0");
    }).join(":");
}

// The time since the connection was opened
// הזמן מאז שהחיבור נפתח
function getSessionTime() {
    const totalSeconds = Math.floor((Date.now() - sessionStartTime) / 1000);
    return formatTime(Math.floor(totalSeconds / 3600), Math.floor((totalSeconds % 3600) / 60), totalSeconds % 60);
}

// Write the session time. Returns true when the write succeeded
// כתיבת זמן הסשן. מחזירה אמת כשהכתיבה הצליחה
function saveSessionTime() {
    return setLmsValue("cmi.core.session_time", getSessionTime());
}

// Exit after a submit: a normal exit ("") and not suspend, also when the status is failed.
// The library would write suspend for failed by itself on quit, so its automatic exit is turned off first.
// יציאה אחרי הגשה: יציאה רגילה ולא השהיה, גם כשהסטטוס נכשל.
// הספרייה הייתה כותבת השהיה לנכשל בעצמה בסגירה, ולכן קודם מכבים את הטיפול האוטומטי שלה.
function setSubmittedExit() {
    scorm.handleExitMode = false;
    return setLmsValue("cmi.core.exit", "");
}


// =========================================================
// 7. Start – runs when the page loads
// 7. התחלה – רץ כשהעמוד נטען
// =========================================================

startLmsConnection();
readLessonMode();
readLessonStatus();
showLearnerName();
showConnectionNotice();

// pagehide works on computers and on mobile (also when the tab is closed)
// האירוע עובד גם במחשב וגם בנייד (גם כשסוגרים את הלשונית)
window.addEventListener("pagehide", endLmsConnection);
