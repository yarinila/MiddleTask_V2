// The connection to the course system (LMS), in a format called SCORM 1.2.
// It opens and closes the connection, reads the learner's name, and has functions that read and write data.
// It uses a ready-made library (SCORM_API_wrapper.js), which must load before it


// =========================================================
// 1. What we know about the connection. The other quiz files use these variables too
// =========================================================

// A short name for the library
const scorm = pipwerks.SCORM;

// The library writes every action in the console. This turns it off
pipwerks.debug.isActive = false;

// Are we connected to the LMS?
let isLmsConnected = false;

// Is the learner only looking at an old attempt? If so, nothing is sent
let isReviewOrBrowseMode = false;

// Did the learner already pass before?
let wasAlreadyPassed = false;

// When the learner entered (in milliseconds). Used to calculate how long they stayed
let sessionStartTime = 0;

// The learner's name from the LMS. It is empty outside the LMS
let learnerName = "";


// =========================================================
// 2. Opening and closing the connection
// =========================================================

// Open the connection to the LMS.
// On the first visit, the library marks the unit as "incomplete" by itself
function startLmsConnection() {
    scorm.version = "1.2";
    sessionStartTime = Date.now();
    isLmsConnected = scorm.init();
}

// Close the connection. It is closed only once, also if this runs again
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
// When only looking at an old attempt, the time is not saved
// After submitting the connection is already closed, so nothing happens here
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
// =========================================================

// Ask the LMS if this is a regular attempt, or only looking (review / browse)
function readLessonMode() {
    if (!isLmsConnected) {
        return;
    }
    const lessonMode = scorm.get("cmi.core.lesson_mode");
    isReviewOrBrowseMode = (lessonMode === "review" || lessonMode === "browse");
}

// Ask the LMS if the learner already passed
function readLessonStatus() {
    if (!isLmsConnected) {
        return;
    }
    wasAlreadyPassed = (scorm.get("cmi.core.lesson_status") === "passed");
}


// =========================================================
// 4. The learner name
// =========================================================

// The LMS writes the name as "Last, First". Turn it into "First Last"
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
// =========================================================

// Show a hidden message
function showNotice(noticeId) {
    document.getElementById(noticeId).classList.remove("d-none");
}

// Choose the right message: there is no connection, or nothing is saved now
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
// =========================================================

// How many answers the LMS already has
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
function formatTime(hours, minutes, seconds) {
    return [hours, minutes, seconds].map(function (number) {
        return String(number).padStart(2, "0");
    }).join(":");
}

// How long the learner has been in the unit
function getSessionTime() {
    const totalSeconds = Math.floor((Date.now() - sessionStartTime) / 1000);
    return formatTime(Math.floor(totalSeconds / 3600), Math.floor((totalSeconds % 3600) / 60), totalSeconds % 60);
}

// Save the time in the LMS. Returns true if it worked
function saveSessionTime() {
    return setLmsValue("cmi.core.session_time", getSessionTime());
}

// Tell the LMS that the learner finished, also when they failed.
// The library would write "stopped in the middle" for a failed quiz, so we turn that off first
function setSubmittedExit() {
    scorm.handleExitMode = false;
    return setLmsValue("cmi.core.exit", "");
}


// =========================================================
// 7. Start: runs when the page loads
// =========================================================

startLmsConnection();
readLessonMode();
readLessonStatus();
showLearnerName();
showConnectionNotice();

// pagehide = the learner leaves the page or closes the tab. It works on computers and on phones
window.addEventListener("pagehide", endLmsConnection);
