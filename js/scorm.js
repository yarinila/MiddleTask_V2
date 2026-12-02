// Connection to the LMS (SCORM 1.2) – milestone 1: connecting, the learner name, and working outside the LMS.
// Uses the helper library in SCORM_API_wrapper.js (pipwerks), which must be loaded before this file.
// חיבור למערכת הלמידה – אבן דרך 1: פתיחת קשר, שם הלומד, ועבודה מחוץ למערכת.
// משתמש בספריית העזר שבקובץ העזר של סקורם, שחייבת להיטען לפני הקובץ הזה.


// =========================================================
// 1. Connection state – the next milestones use these variables
// 1. מצב החיבור – אבני הדרך הבאות משתמשות במשתנים האלה
// =========================================================

// Shortcut to the library's SCORM object
// קיצור לאובייקט של הספרייה
const scorm = pipwerks.SCORM;

// true only when the connection to the LMS was opened successfully
// אמת רק כשהחיבור למערכת הלמידה נפתח בהצלחה
let isLmsConnected = false;

// true in review or browse mode – then nothing is sent to the LMS
// אמת במצב צפייה או תצוגה מקדימה – ואז לא שולחים כלום למערכת
let isReviewOrBrowseMode = false;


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
    isLmsConnected = scorm.init();
}

// Close the connection when leaving the page. The library sets exit to suspend by itself.
// The flag is turned off, so quit is never called twice.
// סגירת החיבור ביציאה מהעמוד. הספרייה קובעת לבד יציאה במצב השהיה.
// מכבים את הדגל, כדי שהסגירה לא תיקרא פעמיים.
function endLmsConnection() {
    if (!isLmsConnected) {
        return;
    }
    scorm.quit();
    isLmsConnected = false;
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

// Put the name in the page title. Without a name the default text from the HTML stays.
// textContent = the name is shown as plain text, never as code.
// מכניסים את השם לכותרת העמוד. בלי שם נשאר טקסט ברירת המחדל מהעמוד.
// השם מוצג כטקסט רגיל בלבד, ולא כקוד.
function showLearnerName() {
    if (!isLmsConnected) {
        return;
    }
    const learnerName = formatLearnerName(scorm.get("cmi.core.student_name"));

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
// 6. Start – runs when the page loads
// 6. התחלה – רץ כשהעמוד נטען
// =========================================================

startLmsConnection();
readLessonMode();
showLearnerName();
showConnectionNotice();

// pagehide works on computers and on mobile (also when the tab is closed)
// האירוע עובד גם במחשב וגם בנייד (גם כשסוגרים את הלשונית)
window.addEventListener("pagehide", endLmsConnection);
