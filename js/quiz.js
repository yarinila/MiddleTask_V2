// The summary quiz (section 5).
// The questions are not written in the HTML. This file builds them from quiz-data.js.
// Parts 1-4: building the quiz when the page loads. Parts 5-7: checking the answers and showing feedback


// =========================================================
// 1. Small functions that build the pieces of the quiz.
//    Each one returns HTML as text. Part 4 puts it all on the page
// =========================================================

// Is the answer typed (a number or a text), and not chosen from a list? The other quiz files use it too
function isTypedAnswer(item) {
    return item.type === "number" || item.type === "text";
}

// Is it a whole number, 0 or more? A quantity cannot be negative or have a decimal point. The game uses it too
function isValidQuantity(number) {
    return Number.isInteger(number) && number >= 0;
}

// Build the answers of a question: checkboxes or radio buttons.
// groupId = the name that connects all the answers of the same question
function buildOptions(groupId, inputType, options) {
    let html = "";

    options.forEach(function (option) {
        const optionId = groupId + "-" + option.value;
        html += `
            <div class="form-check">
                <input class="form-check-input" type="${inputType}" name="${groupId}" id="${optionId}" value="${option.value}">
                <label class="form-check-label" for="${optionId}">${option.text}</label>
            </div>`;
    });

    return html;
}

// Build the empty place for the feedback. aria-live = screen readers read it when the text changes
function buildFeedback(id) {
    return `<div class="quiz-feedback" id="${id}-feedback" aria-live="polite"></div>`;
}

// Build the delivery note of question 3. It has the same design as the label in section 1. The game uses it too
function buildDeliveryNote(note) {
    let fields = "";

    note.rows.forEach(function (row) {

        // A wide field takes a full row, and the barcode field also gets its lines
        let fieldClass = "label-field";
        if (row.wide) {
            fieldClass = fieldClass + " label-field-wide";
        }
        if (row.barcode) {
            fieldClass = fieldClass + " label-barcode";
        }

        // The title of the barcode is only for screen readers
        let titleClass = "";
        if (row.barcode) {
            titleClass = "visually-hidden";
        }

        // Mark English text, so screen readers read it correctly
        let valueLanguage = "";
        if (row.english) {
            valueLanguage = 'lang="en"';
        }

        fields += `
            <div class="${fieldClass}">
                <dt class="${titleClass}">${row.label}</dt>
                <dd ${valueLanguage}>${row.value}</dd>
            </div>`;
    });

    return `
        <div class="shipping-label delivery-note" role="group" aria-label="${note.title}">
            <p class="delivery-note-title">${note.title}</p>
            <dl>${fields}</dl>
        </div>`;
}


// =========================================================
// 2. Building one part of question 3
// =========================================================

// Build one part of question 3, by its type
function buildPart(part) {

    // Typing a number or a text. aria-describedby connects the feedback to the field, for screen readers.
    // 255 = the longest answer that the LMS can save. aria-required = screen readers hear that the field must be filled in
    if (isTypedAnswer(part)) {
        return `
            <div class="quiz-part">
                <label class="form-label" for="${part.id}">${part.label}</label>
                <input class="form-control" type="${part.type}" id="${part.id}" name="${part.id}" maxlength="255" aria-required="true" aria-describedby="${part.id}-feedback">
                ${buildFeedback(part.id)}
            </div>`;
    }

    // Choosing one answer
    if (part.type === "radio") {
        return `
            <fieldset class="quiz-part">
                <legend class="form-label">${part.label}</legend>
                ${buildOptions(part.id, "radio", part.options)}
                ${buildFeedback(part.id)}
            </fieldset>`;
    }

    // Choosing a few answers, shown in 2 columns
    return `
        <fieldset class="quiz-part">
            <legend class="form-label">${part.label}</legend>
            <p class="small">${part.instructions}</p>
            <div class="quiz-options-grid">
                ${buildOptions(part.id, "checkbox", part.options)}
            </div>
            ${buildFeedback(part.id)}
        </fieldset>`;
}


// =========================================================
// 3. Building one whole question
//    fieldset and legend = screen readers hear the question together with its answers
// =========================================================

// Build one question, by its type
function buildQuestion(question) {

    // The title of the question, with a red star that shows it must be answered.
    // Screen readers do not hear the star. They hear the hidden text after it instead
    const title = `${question.title} <span class="required-mark" aria-hidden="true">*</span> <span class="visually-hidden">(שאלת חובה)</span>`;

    // A question with a few right answers. The answers are short, so they are side by side
    if (question.type === "checkbox") {
        return `
            <fieldset class="quiz-question" id="${question.id}">
                <legend>${title}</legend>
                <p>${question.instructions}</p>
                <div class="quiz-options-grid">
                    ${buildOptions(question.id, "checkbox", question.options)}
                </div>
                ${buildFeedback(question.id)}
            </fieldset>`;
    }

    // A question with one right answer
    if (question.type === "radio") {
        return `
            <fieldset class="quiz-question" id="${question.id}">
                <legend>${title}</legend>
                <p>${question.scenario}</p>
                <p>${question.question}</p>
                ${buildOptions(question.id, "radio", question.options)}
                ${buildFeedback(question.id)}
            </fieldset>`;
    }

    // A question with a few parts and a delivery note (question 3).
    // On a large screen the note stays next to the parts while they scroll. On a tablet it comes before them.
    // On a phone it is hidden, and quiz-note.js shows another one
    let fieldParts = "";
    let choiceParts = "";
    question.parts.forEach(function (part) {
        if (isTypedAnswer(part)) {
            fieldParts += `<div class="col-sm-6">${buildPart(part)}</div>`;
        } else {
            choiceParts += buildPart(part);
        }
    });

    return `
        <fieldset class="quiz-question" id="${question.id}">
            <legend>${title}</legend>
            <p>${question.scenario}</p>
            <div class="row g-4">
                <div class="col-lg-5 order-lg-2 d-none d-md-block">
                    ${buildDeliveryNote(question.deliveryNote)}
                </div>
                <div class="col-lg-7 order-lg-1">
                    <div class="quiz-parts-scroll" tabindex="0" role="region" aria-label="השאלות על התעודה">
                        <div class="row g-3">
                            ${fieldParts}
                        </div>
                        ${choiceParts}
                    </div>
                </div>
            </div>
        </fieldset>`;
}


// =========================================================
// 4. Building the whole quiz when the page loads
// =========================================================

// The place of the questions, and the "check answers" button
const quizQuestionsContainer = document.getElementById("quiz-questions");
const quizCheckButton = document.getElementById("quiz-submit");

// Build all the questions and put them on the page
let quizHtml = "";
quizQuestions.forEach(function (question) {
    quizHtml += buildQuestion(question);
});
quizQuestionsContainer.innerHTML = quizHtml;

// The text of the button comes from quiz-data.js
quizCheckButton.textContent = quizMessages.submitButton;


// =========================================================
// 5. Showing feedback
// =========================================================

// The first field that is missing or invalid. After the check, the focus moves to it
let firstProblemField = null;

// Show feedback under a question: a tag with the result, and a message. The game uses it too.
// status = "correct" / "partial" / "wrong" / "missing" / "invalid". The CSS colors the box by it
function showFeedback(id, status, message) {
    const feedbackBox = document.getElementById(id + "-feedback");

    // Clean the box first, so the movement runs again in every check
    feedbackBox.className = "quiz-feedback";
    void feedbackBox.offsetWidth;

    feedbackBox.classList.add("quiz-feedback-" + status);
    feedbackBox.innerHTML = `<span class="quiz-feedback-label">${quizMessages.statusLabels[status]}</span> ${message}`;
}

// Is the answer missing or invalid? (A wrong answer does not count here)
function isMissingOrInvalid(status) {
    return status === "missing" || status === "invalid";
}

// Remember the first field that is missing or invalid
function rememberProblem(status, field) {
    if (isMissingOrInvalid(status) && firstProblemField === null) {
        firstProblemField = field;
    }
}

// The last step in checking a typed answer: show the feedback, and mark the field if it is missing or invalid.
// aria-invalid = screen readers hear that the field has a problem
function showTypedFieldResult(part, input, status) {
    input.setAttribute("aria-invalid", isMissingOrInvalid(status));
    showFeedback(part.id, status, part.feedback[status]);
    rememberProblem(status, input);
}


// =========================================================
// 6. Checking the answers: one function for each type of question
// =========================================================

// Check a question with a few right answers.
// Nothing chosen = missing, only right answers and all of them = correct, only wrong answers = wrong, all the rest = partly correct
function checkCheckboxGroup(groupId, options, feedback) {
    let correctTotal = 0;
    let correctChecked = 0;
    let wrongChecked = 0;

    // Count the right answers, and what the learner chose
    options.forEach(function (option) {
        const input = document.getElementById(groupId + "-" + option.value);

        if (option.correct) {
            correctTotal = correctTotal + 1;
        }
        if (input.checked && option.correct) {
            correctChecked = correctChecked + 1;
        }
        if (input.checked && !option.correct) {
            wrongChecked = wrongChecked + 1;
        }
    });

    // Decide the result
    let status;
    if (correctChecked === 0 && wrongChecked === 0) {
        status = "missing";
    } else if (correctChecked === correctTotal && wrongChecked === 0) {
        status = "correct";
    } else if (correctChecked === 0) {
        status = "wrong";
    } else {
        status = "partial";
    }

    // If the learner chose all the right answers and also a wrong one, there is a special message
    let message = feedback[status];
    if (status === "partial" && correctChecked === correctTotal) {
        message = feedback.partialExtra;
    }

    showFeedback(groupId, status, message);
    rememberProblem(status, document.querySelector(`input[name="${groupId}"]`));
}

// Check a question with one right answer. Each answer has its own message
function checkRadioGroup(question) {
    const checkedInput = document.querySelector(`input[name="${question.id}"]:checked`);

    if (checkedInput === null) {
        showFeedback(question.id, "missing", question.feedback.missing);
        rememberProblem("missing", document.querySelector(`input[name="${question.id}"]`));
        return;
    }

    // Find the chosen answer in quiz-data.js
    const chosenOption = question.options.find(function (option) {
        return option.value === checkedInput.value;
    });

    let status;
    if (chosenOption.correct) {
        status = "correct";
    } else {
        status = "wrong";
    }

    showFeedback(question.id, status, chosenOption.message);
}

// Check a typed number. Letters, a negative number or a number that is not whole = invalid
function checkNumberField(part) {
    const input = document.getElementById(part.id);
    let status;

    // badInput = the learner typed something that is not a number
    if (input.validity.badInput) {
        status = "invalid";
    } else if (input.value === "") {
        status = "missing";
    } else if (!isValidQuantity(Number(input.value))) {
        status = "invalid";
    } else if (Number(input.value) === part.answer) {
        status = "correct";
    } else {
        status = "wrong";
    }

    showTypedFieldResult(part, input, status);
}

// Check a typed text. Spaces, dashes and small or capital letters do not matter
function checkTextField(part) {
    const input = document.getElementById(part.id);
    let status;

    // Clean both texts in the same way, and then compare them
    const typedText = input.value.replace(/[\s-]/g, "").toUpperCase();
    const answerText = part.answer.replace(/[\s-]/g, "").toUpperCase();

    if (typedText === "") {
        status = "missing";
    } else if (typedText === answerText) {
        status = "correct";
    } else {
        status = "wrong";
    }

    showTypedFieldResult(part, input, status);
}


// =========================================================
// 7. "Check answers": checking the whole quiz
// =========================================================

const quizForm = document.getElementById("quiz-form");

// Runs when the learner clicks "check answers"
quizForm.addEventListener("submit", function (event) {

    // Without this, the browser reloads the page
    event.preventDefault();

    firstProblemField = null;

    // Check every question, by its type
    quizQuestions.forEach(function (question) {

        if (question.type === "checkbox") {
            checkCheckboxGroup(question.id, question.options, question.feedback);
        } else if (question.type === "radio") {
            checkRadioGroup(question);
        } else {

            // Question 3: check each part
            question.parts.forEach(function (part) {
                if (part.type === "number") {
                    checkNumberField(part);
                } else if (part.type === "text") {
                    checkTextField(part);
                } else if (part.type === "radio") {
                    checkRadioGroup(part);
                } else {
                    checkCheckboxGroup(part.id, part.options, part.feedback);
                }
            });
        }
    });

    // If something is missing or invalid, move the focus there
    if (firstProblemField !== null) {
        firstProblemField.focus();
    }
});
