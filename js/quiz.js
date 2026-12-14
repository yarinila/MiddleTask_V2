// The summary quiz (section 5)
// The questions are NOT written in the HTML – this file builds them from the data in quiz-data.js.
// Parts 1-4: building the form when the page loads. Parts 5-7: checking the answers and showing feedback.
// הטופס המסכם (מקטע 5)
// השאלות לא כתובות בקובץ העמוד – הקובץ הזה בונה אותן מהנתונים שבקובץ נתוני הבוחן.
// חלקים 1 עד 4: בניית הטופס כשהעמוד נטען. חלקים 5 עד 7: בדיקת התשובות והצגת משוב.


// =========================================================
// 1. Helper functions for building – each one builds one small piece of the form
//    (it does not put it on the page, it only returns the HTML code as text; part 4 puts everything on the page)
// 1. פונקציות עזר לבנייה – כל אחת בונה חתיכה קטנה אחת של הטופס
//    (היא לא מכניסה אותה לעמוד, רק מחזירה את הקוד שלה כטקסט; חלק 4 מכניס הכל לעמוד)
// =========================================================

// true when the answer is typed (a number or a text field), and not chosen from options.
// Used in the whole quiz: building, submitting, saving and the summary
// אמת כשהתשובה מוקלדת (שדה מספר או טקסט), ולא נבחרת מתוך אפשרויות.
// משמש בכל הטופס: בנייה, הגשה, שמירה וסיכום
function isTypedAnswer(item) {
    return item.type === "number" || item.type === "text";
}

// Answer options (checkboxes or radio buttons) with Bootstrap form-check.
// groupId = the name that connects the options of the same question
// אפשרויות תשובה (תיבות סימון או כפתורי בחירה) בעיצוב של בוטסטרפ.
// מזהה הקבוצה = השם שמחבר בין האפשרויות של אותה שאלה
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

// An empty place for the feedback of a question (showFeedback in part 5 fills it). aria-live = read by screen readers when it changes
// מקום ריק למשוב של שאלה (מתמלא אחרי הבדיקה, בחלק 5). קורא המסך מקריא אותו כשהוא משתנה
function buildFeedback(id) {
    return `<div class="quiz-feedback" id="${id}-feedback" aria-live="polite"></div>`;
}

// The delivery note (question 3): the same structure and classes as the label in section 1
// (shipping-label = the card, label-field = one field, label-field-wide = a field that takes a full row)
// תעודת המשלוח (שאלה 3): אותו מבנה ואותן מחלקות כמו המדבקה במקטע 1
// (כרטיס המדבקה, שדה אחד, ושדה רחב שתופס שורה שלמה)
function buildDeliveryNote(note) {
    let fields = "";

    note.rows.forEach(function (row) {

        // A wide field gets the class label-field-wide, the barcode field also gets label-barcode (the bars)
        // שדה רחב מקבל את המחלקה של שדה רחב, ושדה הברקוד מקבל גם את המחלקה של הברקוד (הפסים)
        let fieldClass = "label-field";
        if (row.wide) {
            fieldClass = fieldClass + " label-field-wide";
        }
        if (row.barcode) {
            fieldClass = fieldClass + " label-barcode";
        }

        // The barcode title is hidden from the eye and heard only by screen readers (like in the label)
        // כותרת הברקוד מוסתרת מהעין ונשמעת רק לקורא מסך (כמו במדבקה)
        let titleClass = "";
        if (row.barcode) {
            titleClass = "visually-hidden";
        }

        // English text is marked as English, so screen readers read it correctly
        // טקסט באנגלית מסומן כאנגלית, כדי שקורא המסך יקריא אותו נכון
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
// 2. Building one part of question 3 (number, text, checkboxes or one choice)
// 2. בניית חלק אחד של שאלה 3 (מספר, טקסט, תיבות סימון או בחירה אחת)
// =========================================================

function buildPart(part) {

    // Number or text field: a label connected to the field, and the feedback connected to the field (aria-describedby).
    // maxlength 255 = the most the LMS keeps in an answer, so a long answer is never cut silently (works on text fields only)
    // שדה מספר או טקסט: תווית שמחוברת לשדה, והמשוב מחובר לשדה (כדי שקורא המסך יקריא אותו עם השדה).
    // מגבלת 255 תווים = המקסימום שהמערכת שומרת בתשובה, כדי שתשובה ארוכה לא תיחתך בשקט (פועל רק על שדות טקסט)
    if (isTypedAnswer(part)) {
        return `
            <div class="quiz-part">
                <label class="form-label" for="${part.id}">${part.label}</label>
                <input class="form-control" type="${part.type}" id="${part.id}" name="${part.id}" maxlength="255" aria-describedby="${part.id}-feedback">
                ${buildFeedback(part.id)}
            </div>`;
    }

    // One choice (radio buttons): an inner fieldset with its own legend
    // בחירה אחת (כפתורי בחירה): מסגרת פנימית עם כותרת משלה
    if (part.type === "radio") {
        return `
            <fieldset class="quiz-part">
                <legend class="form-label">${part.label}</legend>
                ${buildOptions(part.id, "radio", part.options)}
                ${buildFeedback(part.id)}
            </fieldset>`;
    }

    // Checkboxes: an inner fieldset with its own legend. The options are short, so they are in a grid of 2 columns (quiz-options-grid)
    // תיבות סימון: מסגרת פנימית עם כותרת משלה. האפשרויות קצרות, ולכן הן ברשת של 2 עמודות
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
// 3. בניית שאלה שלמה אחת
//    Each question is a fieldset with a legend (the title) – screen readers read the title before each option
//    כל שאלה היא מסגרת עם כותרת – קורא המסך מקריא את הכותרת לפני כל אפשרות
// =========================================================

function buildQuestion(question) {

    // Question 1 type: checkboxes (multiple answers).
    // The answers are short, so they are shown side by side in a grid (quiz-options-grid) and not one under the other
    // סוג שאלה 1: תיבות סימון (רב-ברירה).
    // התשובות קצרות, ולכן הן מוצגות אחת ליד השנייה ברשת ולא אחת מתחת לשנייה
    if (question.type === "checkbox") {
        return `
            <fieldset class="quiz-question" id="${question.id}">
                <legend>${question.title}</legend>
                <p>${question.instructions}</p>
                <div class="quiz-options-grid">
                    ${buildOptions(question.id, "checkbox", question.options)}
                </div>
                ${buildFeedback(question.id)}
            </fieldset>`;
    }

    // Question 2 type: radio buttons (one answer)
    // סוג שאלה 2: כפתורי בחירה (חד-ברירה)
    if (question.type === "radio") {
        return `
            <fieldset class="quiz-question" id="${question.id}">
                <legend>${question.title}</legend>
                <p>${question.scenario}</p>
                <p>${question.question}</p>
                ${buildOptions(question.id, "radio", question.options)}
                ${buildFeedback(question.id)}
            </fieldset>`;
    }

    // Question 3 type: a group of parts, with the delivery note.
    // Bootstrap row: on large screens the note is on the left and the parts on the right (so there is no need to scroll back to the note),
    // and the parts scroll inside their own area, so the whole note is always seen (css/style.css). On a tablet the note comes first, then the parts.
    // On a phone this note is hidden (Bootstrap d-none d-md-block), and js/quiz-note.js shows a floating note instead.
    // The short fields (number and text) are side by side in a Bootstrap row, and the choice parts come after them, each in a full row
    // סוג שאלה 3: קבוצה של חלקים, עם תעודת המשלוח.
    // שורה של בוטסטרפ: במסך גדול התעודה משמאל והחלקים מימין (כדי שלא יצטרכו לגלול חזרה לתעודה),
    // והחלקים נגללים בתוך אזור משלהם, כך שתמיד רואים את כל התעודה (קובץ העיצוב). בטאבלט קודם התעודה ואחריה החלקים.
    // בטלפון התעודה הזאת מוסתרת (מחלקות של בוטסטרפ), והקוד של התעודה מציג במקומה תעודה מרחפת.
    // השדות הקצרים (מספר וטקסט) אחד ליד השני בשורה של בוטסטרפ, וחלקי הבחירה באים אחריהם, כל אחד בשורה מלאה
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
            <legend>${question.title}</legend>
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
// 4. Building the whole form when the page loads
// 4. בניית הטופס כולו כשהעמוד נטען
// =========================================================

// Find the empty place for the questions and the "check answers" button
// מוצאים את המקום הריק לשאלות ואת כפתור "בדיקת תשובות"
const quizQuestionsContainer = document.getElementById("quiz-questions");
const quizCheckButton = document.getElementById("quiz-submit");

// Build all the questions, one after the other, and put them in the empty place
// בונים את כל השאלות אחת אחרי השנייה, ומכניסים אותן למקום הריק
let quizHtml = "";
quizQuestions.forEach(function (question) {
    quizHtml += buildQuestion(question);
});
quizQuestionsContainer.innerHTML = quizHtml;

// The button text comes from the data file
// הטקסט של הכפתור מגיע מקובץ הנתונים
quizCheckButton.textContent = quizMessages.submitButton;


// =========================================================
// 5. Showing feedback
// 5. הצגת משוב
// =========================================================

// The first field that has a missing or invalid answer (the focus moves to it after checking)
// השדה הראשון שיש בו תשובה חסרה או לא תקינה (הפוקוס עובר אליו אחרי הבדיקה)
let firstProblemField = null;

// Show feedback under a question or a part: a tag (symbol + word) and the message from the data file.
// status = "correct" / "partial" / "wrong" / "missing" / "invalid" – the CSS colors the box by it
// הצגת משוב מתחת לשאלה או לחלק: תגית (סמל ומילה) וההודעה מקובץ הנתונים.
// הסטטוס = נכונה / חלקית / שגויה / חסרה / לא תקינה – העיצוב צובע את התיבה לפיו
function showFeedback(id, status, message) {
    const feedbackBox = document.getElementById(id + "-feedback");

    // Reset the box first, so the animation runs again on every check
    // קודם מאפסים את התיבה, כדי שהאנימציה תרוץ מחדש בכל בדיקה
    feedbackBox.className = "quiz-feedback";
    void feedbackBox.offsetWidth;

    feedbackBox.classList.add("quiz-feedback-" + status);
    feedbackBox.innerHTML = `<span class="quiz-feedback-label">${quizMessages.statusLabels[status]}</span> ${message}`;
}

// Does the answer have a problem that must be fixed: missing or invalid (not a wrong answer)
// האם יש בתשובה בעיה שצריך לתקן: חסרה או לא תקינה (לא תשובה שגויה)
function isMissingOrInvalid(status) {
    return status === "missing" || status === "invalid";
}

// Remember the first field with a problem (missing or invalid), so we can move the focus to it
// זוכרים את השדה הראשון שיש בו בעיה (חסרה או לא תקינה), כדי להעביר אליו את הפוקוס
function rememberProblem(status, field) {
    if (isMissingOrInvalid(status) && firstProblemField === null) {
        firstProblemField = field;
    }
}

// The end of checking a typed field (number or text): mark a missing or invalid answer for screen readers (aria-invalid),
// show the feedback, and remember the field if it has a problem
// הסוף של בדיקת שדה הקלדה (מספר או טקסט): מסמנים לקורא המסך תשובה חסרה או לא תקינה,
// מציגים את המשוב, וזוכרים את השדה אם יש בו בעיה
function showTypedFieldResult(part, input, status) {
    input.setAttribute("aria-invalid", isMissingOrInvalid(status));
    showFeedback(part.id, status, part.feedback[status]);
    rememberProblem(status, input);
}


// =========================================================
// 6. Checking functions – each one checks one question or part and shows its feedback
// 6. פונקציות בדיקה – כל אחת בודקת שאלה או חלק אחד ומציגה את המשוב שלה
// =========================================================

// Checkboxes (question 1 and part 3 of question 3):
// nothing checked = missing, all the correct ones and no wrong one = correct, none of the correct ones = wrong, anything else = partial
// תיבות סימון (שאלה 1 וחלק 3 של שאלה 3):
// לא סומן כלום = חסרה, כל הנכונות ואף שגויה = נכונה, אף אחת מהנכונות = שגויה, כל מצב אחר = חלקית
function checkCheckboxGroup(groupId, options, feedback) {
    let correctTotal = 0;
    let correctChecked = 0;
    let wrongChecked = 0;

    // Count: how many correct options exist, how many correct ones were checked, how many wrong ones were checked
    // סופרים: כמה אפשרויות נכונות יש, כמה נכונות סומנו, כמה שגויות סומנו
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

    // Decide the status by the counts
    // קובעים את הסטטוס לפי הספירה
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

    // Choose the message. Partial with all the correct ones checked = there is also an extra one:
    // the status stays "partial", only the text is different (partialExtra)
    // בוחרים את ההודעה. חלקית כשכל הנכונות סומנו = סומנה גם תשובה מיותרת:
    // הסטטוס נשאר חלקית, רק הטקסט שונה
    let message = feedback[status];
    if (status === "partial" && correctChecked === correctTotal) {
        message = feedback.partialExtra;
    }

    showFeedback(groupId, status, message);
    rememberProblem(status, document.querySelector(`input[name="${groupId}"]`));
}

// Radio buttons (question 2 and the description part of question 3): nothing chosen = missing, otherwise the message of the chosen answer
// כפתורי בחירה (שאלה 2 וחלק התיאור של שאלה 3): לא נבחר כלום = חסרה, אחרת ההודעה של התשובה שנבחרה
function checkRadioGroup(question) {
    const checkedInput = document.querySelector(`input[name="${question.id}"]:checked`);

    // Nothing chosen
    // לא נבחרה תשובה
    if (checkedInput === null) {
        showFeedback(question.id, "missing", question.feedback.missing);
        rememberProblem("missing", document.querySelector(`input[name="${question.id}"]`));
        return;
    }

    // Find the chosen answer in the data, and show its own message
    // מוצאים בנתונים את התשובה שנבחרה, ומציגים את ההודעה שלה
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

// Number field (question 3): empty = missing, letters or not a whole number = invalid (validation), then right or wrong
// שדה מספר (שאלה 3): ריק = חסרה, אותיות או מספר לא שלם = לא תקינה (ולידציה), ואז נכונה או שגויה
function checkNumberField(part) {
    const input = document.getElementById(part.id);
    let status;

    // badInput = the browser could not read the text as a number (for example letters)
    // הדפדפן לא הצליח לקרוא את מה שהוקלד כמספר (למשל אותיות)
    if (input.validity.badInput) {
        status = "invalid";
    } else if (input.value === "") {
        status = "missing";
    } else if (!Number.isInteger(Number(input.value))) {
        status = "invalid";
    } else if (Number(input.value) === part.answer) {
        status = "correct";
    } else {
        status = "wrong";
    }

    showTypedFieldResult(part, input, status);
}

// Text field (question 3): empty = missing. The check ignores spaces, dashes and upper/lower case
// שדה טקסט (שאלה 3): ריק = חסרה. הבדיקה מתעלמת מרווחים, מקפים ואותיות גדולות/קטנות
function checkTextField(part) {
    const input = document.getElementById(part.id);
    let status;

    // Clean the text: remove spaces and dashes, change to upper case (the same for the answer)
    // מנקים את הטקסט: מורידים רווחים ומקפים, ומעבירים לאותיות גדולות (וכך גם את התשובה)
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
// 7. "Check answers": check all the questions and move the focus
// 7. "בדיקת תשובות": בודקים את כל השאלות ומעבירים את הפוקוס
// =========================================================

// The form of the summary quiz
// הטופס המסכם
const quizForm = document.getElementById("quiz-form");

quizForm.addEventListener("submit", function (event) {

    // Stop the form from reloading the page (the default of a form)
    // עוצרים את הטופס מלרענן את העמוד (מה שטופס עושה כברירת מחדל)
    event.preventDefault();

    firstProblemField = null;

    // Check every question with the checking function of its type
    // בודקים כל שאלה עם פונקציית הבדיקה של הסוג שלה
    quizQuestions.forEach(function (question) {

        if (question.type === "checkbox") {
            checkCheckboxGroup(question.id, question.options, question.feedback);
        } else if (question.type === "radio") {
            checkRadioGroup(question);
        } else {

            // Question 3: check each of its parts
            // שאלה 3: בודקים כל אחד מהחלקים שלה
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

    // If something is missing or invalid – move the focus to the first such field, so it is easy to fix
    // אם משהו חסר או לא תקין – מעבירים את הפוקוס לשדה הראשון כזה, כדי שיהיה קל לתקן
    if (firstProblemField !== null) {
        firstProblemField.focus();
    }
});
