// The summary quiz (section 5).
// The questions are not written in the HTML. This file builds them from quiz-data.js.
// Parts 1-4: building the quiz when the page loads. Parts 5-7: checking the answers and showing feedback
// הטופס המסכם (מקטע 5)
// השאלות לא כתובות בקובץ העמוד – הקובץ הזה בונה אותן מהנתונים שבקובץ נתוני הבוחן.
// חלקים 1 עד 4: בניית הטופס כשהעמוד נטען. חלקים 5 עד 7: בדיקת התשובות והצגת משוב.


// =========================================================
// 1. Small functions that build the pieces of the quiz.
//    Each one returns HTML as text. Part 4 puts it all on the page
// 1. פונקציות עזר לבנייה – כל אחת בונה חתיכה קטנה אחת של הטופס
//    (היא לא מכניסה אותה לעמוד, רק מחזירה את הקוד שלה כטקסט; חלק 4 מכניס הכל לעמוד)
// =========================================================

// Is the answer typed (a number or a text), and not chosen from a list? The other quiz files use it too
// אמת כשהתשובה מוקלדת (שדה מספר או טקסט), ולא נבחרת מתוך אפשרויות.
// משמש בכל הטופס: בנייה, הגשה, שמירה וסיכום
function isTypedAnswer(item) {
    return item.type === "number" || item.type === "text";
}

// Build the answers of a question: checkboxes or radio buttons.
// groupId = the name that connects all the answers of the same question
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

// Build the empty place for the feedback. aria-live = screen readers read it when the text changes
// מקום ריק למשוב של שאלה (מתמלא אחרי הבדיקה, בחלק 5). קורא המסך מקריא אותו כשהוא משתנה
function buildFeedback(id) {
    return `<div class="quiz-feedback" id="${id}-feedback" aria-live="polite"></div>`;
}

// Build the delivery note of question 3. It has the same design as the label in section 1. The game uses it too
// תעודת המשלוח (שאלה 3): אותו מבנה ואותן מחלקות כמו המדבקה במקטע 1
// (כרטיס המדבקה, שדה אחד, ושדה רחב שתופס שורה שלמה)
function buildDeliveryNote(note) {
    let fields = "";

    note.rows.forEach(function (row) {

        // A wide field takes a full row, and the barcode field also gets its lines
        // שדה רחב מקבל את המחלקה של שדה רחב, ושדה הברקוד מקבל גם את המחלקה של הברקוד (הפסים)
        let fieldClass = "label-field";
        if (row.wide) {
            fieldClass = fieldClass + " label-field-wide";
        }
        if (row.barcode) {
            fieldClass = fieldClass + " label-barcode";
        }

        // The title of the barcode is only for screen readers
        // כותרת הברקוד מוסתרת מהעין ונשמעת רק לקורא מסך (כמו במדבקה)
        let titleClass = "";
        if (row.barcode) {
            titleClass = "visually-hidden";
        }

        // Mark English text, so screen readers read it correctly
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
// 2. Building one part of question 3
// 2. בניית חלק אחד של שאלה 3 (מספר, טקסט, תיבות סימון או בחירה אחת)
// =========================================================

// Build one part of question 3, by its type
function buildPart(part) {

    // Typing a number or a text. aria-describedby connects the feedback to the field, for screen readers.
    // 255 = the longest answer that the LMS can save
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

    // Choosing one answer
    // בחירה אחת (כפתורי בחירה): מסגרת פנימית עם כותרת משלה
    if (part.type === "radio") {
        return `
            <fieldset class="quiz-part">
                <legend class="form-label">${part.label}</legend>
                ${buildOptions(part.id, "radio", part.options)}
                ${buildFeedback(part.id)}
            </fieldset>`;
    }

    // Choosing a few answers, shown in 2 columns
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
//    fieldset and legend = screen readers hear the question together with its answers
//    כל שאלה היא מסגרת עם כותרת – קורא המסך מקריא את הכותרת לפני כל אפשרות
// =========================================================

// Build one question, by its type
function buildQuestion(question) {

    // A question with a few right answers. The answers are short, so they are side by side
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

    // A question with one right answer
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

    // A question with a few parts and a delivery note (question 3).
    // On a large screen the note stays next to the parts while they scroll. On a tablet it comes before them.
    // On a phone it is hidden, and quiz-note.js shows another one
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
// 4. Building the whole quiz when the page loads
// 4. בניית הטופס כולו כשהעמוד נטען
// =========================================================

// The place of the questions, and the "check answers" button
// מוצאים את המקום הריק לשאלות ואת כפתור "בדיקת תשובות"
const quizQuestionsContainer = document.getElementById("quiz-questions");
const quizCheckButton = document.getElementById("quiz-submit");

// Build all the questions and put them on the page
// בונים את כל השאלות אחת אחרי השנייה, ומכניסים אותן למקום הריק
let quizHtml = "";
quizQuestions.forEach(function (question) {
    quizHtml += buildQuestion(question);
});
quizQuestionsContainer.innerHTML = quizHtml;

// The text of the button comes from quiz-data.js
// הטקסט של הכפתור מגיע מקובץ הנתונים
quizCheckButton.textContent = quizMessages.submitButton;


// =========================================================
// 5. Showing feedback
// 5. הצגת משוב
// =========================================================

// The first field that is missing or invalid. After the check, the focus moves to it
// השדה הראשון שיש בו תשובה חסרה או לא תקינה (הפוקוס עובר אליו אחרי הבדיקה)
let firstProblemField = null;

// Show feedback under a question: a tag with the result, and a message. The game uses it too.
// status = "correct" / "partial" / "wrong" / "missing" / "invalid". The CSS colors the box by it
// הצגת משוב מתחת לשאלה או לחלק: תגית (סמל ומילה) וההודעה מקובץ הנתונים.
// הסטטוס = נכונה / חלקית / שגויה / חסרה / לא תקינה – העיצוב צובע את התיבה לפיו
function showFeedback(id, status, message) {
    const feedbackBox = document.getElementById(id + "-feedback");

    // Clean the box first, so the movement runs again in every check
    // קודם מאפסים את התיבה, כדי שהאנימציה תרוץ מחדש בכל בדיקה
    feedbackBox.className = "quiz-feedback";
    void feedbackBox.offsetWidth;

    feedbackBox.classList.add("quiz-feedback-" + status);
    feedbackBox.innerHTML = `<span class="quiz-feedback-label">${quizMessages.statusLabels[status]}</span> ${message}`;
}

// Is the answer missing or invalid? (A wrong answer does not count here)
// האם יש בתשובה בעיה שצריך לתקן: חסרה או לא תקינה (לא תשובה שגויה)
function isMissingOrInvalid(status) {
    return status === "missing" || status === "invalid";
}

// Remember the first field that is missing or invalid
// זוכרים את השדה הראשון שיש בו בעיה (חסרה או לא תקינה), כדי להעביר אליו את הפוקוס
function rememberProblem(status, field) {
    if (isMissingOrInvalid(status) && firstProblemField === null) {
        firstProblemField = field;
    }
}

// The last step in checking a typed answer: show the feedback, and mark the field if it is missing or invalid.
// aria-invalid = screen readers hear that the field has a problem
// הסוף של בדיקת שדה הקלדה (מספר או טקסט): מסמנים לקורא המסך תשובה חסרה או לא תקינה,
// מציגים את המשוב, וזוכרים את השדה אם יש בו בעיה
function showTypedFieldResult(part, input, status) {
    input.setAttribute("aria-invalid", isMissingOrInvalid(status));
    showFeedback(part.id, status, part.feedback[status]);
    rememberProblem(status, input);
}


// =========================================================
// 6. Checking the answers: one function for each type of question
// 6. פונקציות בדיקה – כל אחת בודקת שאלה או חלק אחד ומציגה את המשוב שלה
// =========================================================

// Check a question with a few right answers.
// Nothing chosen = missing, only right answers and all of them = correct, only wrong answers = wrong, all the rest = partly correct
// תיבות סימון (שאלה 1 וחלק 3 של שאלה 3):
// לא סומן כלום = חסרה, כל הנכונות ואף שגויה = נכונה, אף אחת מהנכונות = שגויה, כל מצב אחר = חלקית
function checkCheckboxGroup(groupId, options, feedback) {
    let correctTotal = 0;
    let correctChecked = 0;
    let wrongChecked = 0;

    // Count the right answers, and what the learner chose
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

    // Decide the result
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

    // If the learner chose all the right answers and also a wrong one, there is a special message
    // בוחרים את ההודעה. חלקית כשכל הנכונות סומנו = סומנה גם תשובה מיותרת:
    // הסטטוס נשאר חלקית, רק הטקסט שונה
    let message = feedback[status];
    if (status === "partial" && correctChecked === correctTotal) {
        message = feedback.partialExtra;
    }

    showFeedback(groupId, status, message);
    rememberProblem(status, document.querySelector(`input[name="${groupId}"]`));
}

// Check a question with one right answer. Each answer has its own message
// כפתורי בחירה (שאלה 2 וחלק התיאור של שאלה 3): לא נבחר כלום = חסרה, אחרת ההודעה של התשובה שנבחרה
function checkRadioGroup(question) {
    const checkedInput = document.querySelector(`input[name="${question.id}"]:checked`);

    if (checkedInput === null) {
        showFeedback(question.id, "missing", question.feedback.missing);
        rememberProblem("missing", document.querySelector(`input[name="${question.id}"]`));
        return;
    }

    // Find the chosen answer in quiz-data.js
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

// Check a typed number. Letters or a number that is not whole = invalid
// שדה מספר (שאלה 3): ריק = חסרה, אותיות או מספר לא שלם = לא תקינה (ולידציה), ואז נכונה או שגויה
function checkNumberField(part) {
    const input = document.getElementById(part.id);
    let status;

    // badInput = the learner typed something that is not a number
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

// Check a typed text. Spaces, dashes and small or capital letters do not matter
// שדה טקסט (שאלה 3): ריק = חסרה. הבדיקה מתעלמת מרווחים, מקפים ואותיות גדולות/קטנות
function checkTextField(part) {
    const input = document.getElementById(part.id);
    let status;

    // Clean both texts in the same way, and then compare them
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
// 7. "Check answers": checking the whole quiz
// 7. "בדיקת תשובות": בודקים את כל השאלות ומעבירים את הפוקוס
// =========================================================

const quizForm = document.getElementById("quiz-form");

// Runs when the learner clicks "check answers"
quizForm.addEventListener("submit", function (event) {

    // Without this, the browser reloads the page
    // עוצרים את הטופס מלרענן את העמוד (מה שטופס עושה כברירת מחדל)
    event.preventDefault();

    firstProblemField = null;

    // Check every question, by its type
    // בודקים כל שאלה עם פונקציית הבדיקה של הסוג שלה
    quizQuestions.forEach(function (question) {

        if (question.type === "checkbox") {
            checkCheckboxGroup(question.id, question.options, question.feedback);
        } else if (question.type === "radio") {
            checkRadioGroup(question);
        } else {

            // Question 3: check each part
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

    // If something is missing or invalid, move the focus there
    // אם משהו חסר או לא תקין – מעבירים את הפוקוס לשדה הראשון כזה, כדי שיהיה קל לתקן
    if (firstProblemField !== null) {
        firstProblemField.focus();
    }
});
