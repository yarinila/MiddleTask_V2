// Saving the answers of the summary quiz, so they stay after a refresh or after leaving and coming back.
// Inside the course system (LMS) they are saved there. Outside it they are saved in the browser.
// Only the answers are saved, not the feedback. They are deleted after submitting.
// This file uses functions from quiz-submit.js and scorm.js, so it comes after them


// =========================================================
// 1. Settings
// =========================================================

// The name of the saved answers in the browser
const savedAnswersKey = "tzomet-quiz-answers";

// Can we save now? When the learner only looks at an old attempt, nothing is saved
function canUseStorage() {
    return !isReviewOrBrowseMode;
}


// =========================================================
// 2. Reading the answers from the quiz, and putting them back
// =========================================================

// Collect all the answers from the quiz into one object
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

// Put saved answers back in the quiz. Answers that do not fit the question are skipped.
// This does not check the answers, so the submit button stays locked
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
// =========================================================

// Save all the answers. After submitting, nothing is saved again
function saveAnswers() {
    if (!canUseStorage() || hasSubmitted) {
        return;
    }
    const answersText = JSON.stringify(collectAnswers());

    // Inside the LMS: write the answers, and ask the LMS to keep them
    if (isLmsConnected) {
        if (setLmsValue("cmi.suspend_data", answersText)) {
            saveLmsData();
        }
        return;
    }

    // Outside the LMS: save in the browser. Some browsers block this, for example in a private window
    try {
        localStorage.setItem(savedAnswersKey, answersText);
    } catch (error) {
        console.warn("Saving the answers failed: " + error.message);
    }
}

// Read the saved answers. Returns null when there are none, or when they are broken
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
function saveAndLeave() {
    saveAnswers();
    endLmsConnection();
}


// =========================================================
// 4. Start: runs when the page loads
// =========================================================

// If there are saved answers, put them back in the quiz
if (canUseStorage()) {
    const savedAnswers = loadSavedAnswers();
    if (savedAnswers !== null) {
        restoreAnswers(savedAnswers);
    }
}

// Save after every change of an answer: choosing one, or leaving a field (not after every key)
quizForm.addEventListener("change", saveAnswers);

// scorm.js also closes the connection when leaving the page. We replace it with our function, which saves first and then closes
window.removeEventListener("pagehide", endLmsConnection);
window.addEventListener("pagehide", saveAndLeave);
