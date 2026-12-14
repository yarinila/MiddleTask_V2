// The "Submit" button of the summary quiz. It sends the answers and the score to the course system (LMS), and closes the connection.
// It does not check the answers again. It uses the result of the last check in quiz.js.
// The functions that talk to the LMS are in scorm.js


// =========================================================
// 1. Settings and texts
// =========================================================

// The name of each question in the LMS (English letters only, without spaces)
const interactionIds = {
    "q1":             "Q1_items_to_report",
    "q2":             "Q2_package_situation",
    "q3-count":       "Q3_1_package_quantity",
    "q3-sku":         "Q3_2_package_makat",
    "q3-types":       "Q3_3_exception",
    "q3-description": "Q3_4_exception_description"
};

// How the LMS calls each type of question
const interactionTypes = {
    checkbox: "choice",
    radio:    "choice",
    number:   "numeric",
    text:     "fill-in"
};

// What is sent to the LMS for each result. Partly correct = half a point
const interactionResults = {
    correct: "correct",
    partial: "0.5",
    wrong:   "wrong"
};

// The points for each result
const scorePoints = {
    correct: 1,
    partial: 0.5,
    wrong:   0
};

// The lowest score that passes
const passingScore = 60;

// The messages after submitting: color and text. {score} and {passingScore} turn into numbers
const submitMessages = {
    savedPassed:     { color: "success", text: "ההגשה נשמרה במערכת הקורס. הציון שלכם: {score}. עברתם!" },
    savedFailed:     { color: "success", text: "ההגשה נשמרה במערכת הקורס. הציון שלכם: {score}. ציון המעבר הוא {passingScore}. אפשר לנסות שוב בניסיון חדש." },
    savedKeptPassed: { color: "success", text: "ההגשה נשמרה במערכת הקורס. הציון שלכם: {score}." },
    failed:          { color: "danger",  text: "ההגשה לא נשמרה בגלל תקלה בחיבור למערכת הקורס. רעננו את העמוד ונסו להגיש שוב." },
    offline:         { color: "warning", text: "הציון שלכם: {score}. הציון והתשובות לא נשמרו כי היחידה פועלת מחוץ למערכת הקורס." },
    review:          { color: "warning", text: "הציון שלכם: {score}. במצב צפייה התשובות והציון לא נשמרים." }
};


// =========================================================
// 2. All the questions in one list. Question 3 is split into its 4 parts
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

// Get the answer that is in the quiz now: the typed text, or a list of the chosen answers.
// quiz-storage.js uses it too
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

// Turn answers into letters by their place in the list: the first = a, the second = b.
// This is how the LMS saves them
function getOptionLetters(options, values) {
    const letters = [];
    options.forEach(function (option, index) {
        if (values.includes(option.value)) {
            letters.push(String.fromCharCode(97 + index));
        }
    });
    return letters.join(",");
}

// The right answer, in the form that the LMS needs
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

// The learner's answer, in the form that the LMS needs
function getLearnerResponse(item) {
    const answer = readAnswer(item);
    if (isTypedAnswer(item)) {
        return answer;
    }
    return getOptionLetters(item.options, answer);
}

// Get the result of the last check, from the class of the feedback box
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
// 3. The results of the last check. This is what we send to the LMS
// =========================================================

// null = there is nothing to send (no check yet, or the learner changed an answer after it)
let lastCheckResults = null;

// true after submitting. The quiz can be submitted only once
let hasSubmitted = false;

// The "Submit" button, and the place of the message under it
const quizFinalSubmitButton = document.getElementById("quiz-final-submit");
const quizFinalMessage = document.getElementById("quiz-final-message");

// Save the results of the check. The button opens only if no answer is missing or invalid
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

// After any change in the quiz, the learner has to check again before submitting
function cancelCheckResults() {
    lastCheckResults = null;
    quizFinalSubmitButton.disabled = true;
}


// =========================================================
// 4. Submitting
// =========================================================

// Show a message with the score, and move the focus to it.
// The submit button is locked now, so the focus cannot stay on it
function showSubmitMessage(message, score) {
    quizFinalMessage.className = "alert alert-" + message.color + " mt-3";
    quizFinalMessage.textContent = message.text
        .replace("{score}", score)
        .replace("{passingScore}", passingScore);
    quizFinalMessage.focus();
}

// Calculate the score, from 0 to 100
function calculateScore(results) {
    let points = 0;
    results.forEach(function (result) {
        points = points + scorePoints[result.status];
    });
    return Math.round(points / results.length * 100);
}

// Lock the quiz after submitting. Only the buttons of the delivery note still work, so it can be read with the feedback
function lockQuizForm() {
    quizForm.querySelectorAll("input, button:not(.quiz-note-button)").forEach(function (element) {
        element.disabled = true;
    });
}

// Send the score to the LMS. Returns true if all of it was saved
function sendScore(score) {
    const rawSent = setLmsValue("cmi.core.score.raw", String(score));
    const minSent = setLmsValue("cmi.core.score.min", "0");
    const maxSent = setLmsValue("cmi.core.score.max", "100");
    return rawSent && minSent && maxSent;
}

// Send "passed" or "failed" to the LMS.
// If the learner already passed before, nothing is sent, so the result does not get worse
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

// Choose the message to show after submitting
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

// The time now, in the form that the LMS needs
function getCurrentTime() {
    const now = new Date();
    return formatTime(now.getHours(), now.getMinutes(), now.getSeconds());
}

// Send one answer to the LMS. n = its place in the list. Returns true if all of it was saved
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

// Submit the quiz: lock it, send everything to the LMS, close the connection and show a message.
// The order is important: locking first = a double click sends only once, and after closing nothing can be sent
function submitQuiz() {
    if (lastCheckResults === null || hasSubmitted) {
        return;
    }
    hasSubmitted = true;
    lockQuizForm();

    // Delete the saved answers, so a new attempt starts empty
    clearSavedAnswers();

    const score = calculateScore(lastCheckResults);

    // Outside the LMS, or when only looking at an old attempt: nothing is sent, only the score is shown
    if (!isLmsConnected) {
        showSubmitMessage(submitMessages.offline, score);
        return;
    }
    if (isReviewOrBrowseMode) {
        showSubmitMessage(submitMessages.review, score);
        return;
    }

    // Add the new answers after the ones that are already in the LMS
    const firstIndex = getInteractionCount();
    const time = getCurrentTime();
    let allSent = true;

    lastCheckResults.forEach(function (interaction, index) {
        if (!sendInteraction(firstIndex + index, interaction, time)) {
            allSent = false;
        }
    });

    // Send the score, the result and the time. Each one is sent even if another one failed
    const scoreSent = sendScore(score);
    const statusSent = sendLessonStatus(score);
    const timeSent = saveSessionTime();
    const exitSent = setSubmittedExit();

    // Save everything once, and close the connection
    const saved = saveLmsData();
    closeLmsConnection();

    const allSaved = allSent && scoreSent && statusSent && timeSent && exitSent && saved;
    showSubmitMessage(getSavedMessage(allSaved, score), score);
}


// =========================================================
// 5. Events
// =========================================================

// After "check answers". This runs after the check in quiz.js, because that file loads first
quizForm.addEventListener("submit", saveCheckResults);

// After any change of an answer
quizForm.addEventListener("input", cancelCheckResults);

quizFinalSubmitButton.addEventListener("click", submitQuiz);
