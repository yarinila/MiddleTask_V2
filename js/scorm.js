// The connection to the course system (LMS), in a format called SCORM 1.2.
// It opens and closes the connection, reads the learner's name, and has functions that read and write data.
// It uses a ready-made library (SCORM_API_wrapper.js), which must load before it
// חיבור למערכת הלמידה: פתיחת קשר, שם הלומד, עבודה מחוץ למערכת,
// ופונקציות העזר שההגשה ושמירת התשובות משתמשות בהן כדי לקרוא ולכתוב נתונים ולסגור את החיבור.
// משתמש בספריית העזר שבקובץ העזר של סקורם, שחייבת להיטען לפני הקובץ הזה.


// =========================================================
// 1. What we know about the connection. The other quiz files use these variables too
// 1. מצב החיבור – גם ההגשה, שמירת התשובות והסיכום משתמשים במשתנים האלה
// =========================================================

// A short name for the library
// קיצור לאובייקט של הספרייה
const scorm = pipwerks.SCORM;

// The library writes every action in the console. This turns it off
// מכבים את מצב הדיבאג של הספרייה, כדי שלא תרשום כל פעולה בקונסול (האזהרות שלנו ממשיכות לעבוד)
pipwerks.debug.isActive = false;

// Are we connected to the LMS?
// אמת רק כשהחיבור למערכת הלמידה נפתח בהצלחה
let isLmsConnected = false;

// Is the learner only looking at an old attempt? If so, nothing is sent
// אמת במצב צפייה או תצוגה מקדימה – ואז לא שולחים כלום למערכת
let isReviewOrBrowseMode = false;

// Did the learner already pass before?
// אמת כשהלומד כבר עבר בניסיון הזה – ואז לא מורידים את הסטטוס לנכשל
let wasAlreadyPassed = false;

// When the learner entered (in milliseconds). Used to calculate how long they stayed
// מתי נפתח החיבור (באלפיות שנייה) – משמש לחישוב זמן הסשן
let sessionStartTime = 0;

// The learner's name from the LMS. It is empty outside the LMS
// השם האמיתי של הלומד, נקרא פעם אחת כשהעמוד נטען (אחרי ההגשה החיבור נסגר). גם הסיכום משתמש בו.
// ריק מחוץ למערכת, או כשאין שם במערכת
let learnerName = "";


// =========================================================
// 2. Opening and closing the connection
// 2. פתיחה וסגירה של החיבור
// =========================================================

// Open the connection to the LMS.
// On the first visit, the library marks the unit as "incomplete" by itself
// פתיחת החיבור. משתמשים רק בגרסה 1.2, כך שהספרייה מחפשת רק את הממשק של הגרסה הזאת.
// בכניסה הראשונה הספרייה קובעת לבד שהסטטוס הוא "לא הושלם".
function startLmsConnection() {
    scorm.version = "1.2";
    sessionStartTime = Date.now();
    isLmsConnected = scorm.init();
}

// Close the connection. It is closed only once, also if this runs again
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

// When the learner leaves without submitting: save the time and close the connection.
// After submitting the connection is already closed, so nothing happens here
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
// 3. Regular attempt, or only looking at an old one
// 3. מצב השיעור (רגיל / צפייה / תצוגה מקדימה)
// =========================================================

// Ask the LMS if this is a regular attempt, or only looking (review / browse)
// קוראים את המצב פעם אחת בטעינה, וזוכרים אם זה מצב צפייה או תצוגה מקדימה
function readLessonMode() {
    if (!isLmsConnected) {
        return;
    }
    const lessonMode = scorm.get("cmi.core.lesson_mode");
    isReviewOrBrowseMode = (lessonMode === "review" || lessonMode === "browse");
}

// Ask the LMS if the learner already passed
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

// The LMS writes the name as "Last, First". Turn it into "First Last"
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

// Show the learner's name in the page title. Without a name, the regular text stays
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
// 5. Messages to the learner about the connection
// 5. הודעות ללומד
// =========================================================

// Show a hidden message
// הצגת הודעה מוסתרת (ההודעות כתובות בעמוד ומוסתרות כברירת מחדל)
function showNotice(noticeId) {
    document.getElementById(noticeId).classList.remove("d-none");
}

// Choose the right message: there is no connection, or nothing is saved now
// מחוץ למערכת – הודעת העבודה ללא מערכת. במצב צפייה או תצוגה מקדימה – הודעה שהתשובות לא יישמרו.
function showConnectionNotice() {
    if (!isLmsConnected) {
        showNotice("lms-offline-notice");
    } else if (isReviewOrBrowseMode) {
        showNotice("lms-review-notice");
    }
}


// =========================================================
// 6. Reading and writing data. quiz-submit.js and quiz-storage.js use these functions.
//    They check the connection first, so nothing breaks outside the LMS
// 6. קריאה וכתיבה של נתונים – משמש את ההגשה ואת שמירת התשובות.
//    כל פונקציה בודקת קודם את החיבור, כדי ששום דבר לא יישבר מחוץ למערכת.
// =========================================================

// How many answers the LMS already has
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

// Write one value in the LMS. If it fails, the console shows why. Returns true if it worked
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

// Ask the LMS to save everything that was written. Returns true if it worked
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

// Write a time in the form that the LMS needs, for example 01:05:09. quiz-submit.js uses it too
// שעות, דקות ושניות בפורמט של סקורם (למשל 01:05:09).
// משמש לזמן הסשן כאן, ולשעת ההגשה בקובץ ההגשה
function formatTime(hours, minutes, seconds) {
    return [hours, minutes, seconds].map(function (number) {
        return String(number).padStart(2, "0");
    }).join(":");
}

// How long the learner has been in the unit
// הזמן מאז שהחיבור נפתח
function getSessionTime() {
    const totalSeconds = Math.floor((Date.now() - sessionStartTime) / 1000);
    return formatTime(Math.floor(totalSeconds / 3600), Math.floor((totalSeconds % 3600) / 60), totalSeconds % 60);
}

// Save the time in the LMS. Returns true if it worked
// כתיבת זמן הסשן. מחזירה אמת כשהכתיבה הצליחה
function saveSessionTime() {
    return setLmsValue("cmi.core.session_time", getSessionTime());
}

// Tell the LMS that the learner finished, also when they failed.
// The library would write "stopped in the middle" for a failed quiz, so we turn that off first
// יציאה אחרי הגשה: יציאה רגילה ולא השהיה, גם כשהסטטוס נכשל.
// הספרייה הייתה כותבת השהיה לנכשל בעצמה בסגירה, ולכן קודם מכבים את הטיפול האוטומטי שלה.
function setSubmittedExit() {
    scorm.handleExitMode = false;
    return setLmsValue("cmi.core.exit", "");
}


// =========================================================
// 7. Start: runs when the page loads
// 7. התחלה – רץ כשהעמוד נטען
// =========================================================

startLmsConnection();
readLessonMode();
readLessonStatus();
showLearnerName();
showConnectionNotice();

// pagehide = the learner leaves the page or closes the tab. It works on computers and on phones
// האירוע עובד גם במחשב וגם בנייד (גם כשסוגרים את הלשונית)
window.addEventListener("pagehide", endLmsConnection);
