// The summary of the quiz for download: after the submit a button appears, it fills the summary and opens the print window,
// where the learner saves it as PDF (the CSS prints only the summary). Nothing is sent to the LMS or saved.
// Uses what already exists: the questions (quizData.js), the answers (collectAnswers in quizStorage.js),
// the score and the check results (quizSubmit.js), and the feedback that the check showed (quiz.js).
// הסיכום של הטופס להורדה: אחרי ההגשה מופיע כפתור, שממלא את הסיכום ופותח את חלון ההדפסה,
// ושם הלומד שומר אותו כקובץ (העיצוב מדפיס רק את הסיכום). שום דבר לא נשלח למערכת ולא נשמר.
// משתמש במה שכבר קיים: השאלות, התשובות, הציון ותוצאות הבדיקה, והמשוב שהבדיקה הציגה.


// =========================================================
// 1. Building the summary
// 1. בניית הסיכום
// =========================================================

const summaryActions = document.getElementById("quiz-summary-actions");
const summaryContainer = document.getElementById("quiz-print-summary");

// The page title, so it can come back after printing (while printing, the title is the name of the PDF file)
// כותרת העמוד, כדי שתחזור אחרי ההדפסה (בזמן ההדפסה הכותרת היא שם קובץ ההורדה)
const pageTitle = document.title;

// The real learner name, read now while the connection is still open (after the submit it is closed).
// Empty outside the LMS or when there is no name – then the name line is not shown
// השם האמיתי של הלומד, נקרא עכשיו כשהחיבור עוד פתוח (אחרי ההגשה הוא נסגר).
// ריק מחוץ למערכת או כשאין שם – ואז שורת השם לא מוצגת
const summaryLearnerName = isLmsConnected ? formatLearnerName(scorm.get("cmi.core.student_name")) : "";

// Add an element with plain text (textContent = typed text is shown as text, never as code)
// הוספת אלמנט עם טקסט רגיל (טקסט שהוקלד מוצג כטקסט ולא כקוד)
function addSummaryElement(parent, tagName, text, className) {
    const element = document.createElement(tagName);
    element.textContent = text;
    if (className) {
        element.className = className;
    }
    parent.appendChild(element);
    return element;
}

// The answer as text: number / text = what was typed; choices = the texts of the chosen options (not values or letters)
// התשובה כטקסט: מספר או טקסט = מה שהוקלד; בחירה = הטקסטים של האפשרויות שנבחרו (לא ערכים ולא אותיות)
function getAnswerText(item, answer) {
    if (item.type === "number" || item.type === "text") {
        return answer;
    }
    const chosenValues = item.type === "radio" ? [answer] : answer;
    return item.options.filter(function (option) {
        return chosenValues.includes(option.value);
    }).map(function (option) {
        return option.text;
    }).join(", ");
}

// A line with a bold title and plain text after it (for example "התשובה שלך:" and the answer)
// שורה עם כותרת מודגשת וטקסט רגיל אחריה (למשל "התשובה שלך:" והתשובה)
function addTitledLine(parent, title, text, className) {
    const line = addSummaryElement(parent, "p", "", className);
    addSummaryElement(line, "strong", title + " ");
    line.append(text);
}

// One question or part, as a card: number and question, the answer, the result tag and the feedback.
// The tag gets the same feedback class as on screen (quiz-feedback-correct / partial / wrong), so it has the same colors.
// The feedback box holds the tag and then the message, so its last part is the message the learner saw
// שאלה או חלק אחד, ככרטיס: מספר ושאלה, התשובה, תגית התוצאה והמשוב.
// התגית מקבלת את אותה מחלקת משוב כמו במסך (נכונה, חלקית, שגויה), ולכן יש לה אותם צבעים.
// בתיבת המשוב יש קודם תגית ואחריה ההודעה, ולכן החלק האחרון שלה הוא ההודעה שהלומד ראה
function addSummaryItem(item, number, answer) {
    const itemCard = addSummaryElement(summaryContainer, "section", "", "print-summary-item");
    const questionText = item.label || item.question || item.instructions;
    const status = getCheckStatus(item);
    const feedbackBox = document.getElementById(item.id + "-feedback");

    addSummaryElement(itemCard, "h2", "שאלה " + number + ": " + questionText);
    addTitledLine(itemCard, "התשובה שלך:", getAnswerText(item, answer));
    addSummaryElement(itemCard, "p", quizMessages.statusLabels[status], "print-summary-result quiz-feedback-" + status);
    addTitledLine(itemCard, "משוב:", feedbackBox.lastChild.textContent.trim(), "print-summary-feedback");
}

// The whole summary: a title bar, a box with the name (only a real name), date and time and the score, and every question (3 split into 3.1–3.4)
// הסיכום כולו: פס כותרת, תיבה עם השם (רק שם אמיתי), התאריך והשעה והציון, וכל השאלות (שאלה 3 בחלקים 3.1 עד 3.4)
function buildSummary() {
    const answers = collectAnswers();
    const score = calculateScore(lastCheckResults);
    const hasPassed = score >= passingScore;
    const dateText = new Date().toLocaleString("he-IL", {
        day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit"
    });

    summaryContainer.replaceChildren();
    addSummaryElement(summaryContainer, "h1", "סיכום הטופס המסכם: בודקים משלוח ומדווחים על אי־התאמה");

    const infoBox = addSummaryElement(summaryContainer, "div", "", "print-summary-info");
    if (summaryLearnerName !== "") {
        addTitledLine(infoBox, "שם:", summaryLearnerName);
    }
    addTitledLine(infoBox, "תאריך ושעה:", dateText);
    addTitledLine(infoBox, "ציון:", score + ", " + (hasPassed ? "עבר" : "לא עבר") + " (ציון המעבר: " + passingScore + ")",
        hasPassed ? "print-summary-passed" : "print-summary-failed");

    quizQuestions.forEach(function (question, questionIndex) {
        const questionNumber = questionIndex + 1;

        if (question.type === "group") {
            question.parts.forEach(function (part, partIndex) {
                addSummaryItem(part, questionNumber + "." + (partIndex + 1), answers[part.id]);
            });
        } else {
            addSummaryItem(question, questionNumber, answers[question.id]);
        }
    });
}


// =========================================================
// 2. Events
// 2. אירועים
// =========================================================

// After "Submit" – this listener runs after the submit in quizSubmit.js (it was added after it).
// The button appears only if the submit really happened
// אחרי "הגשה" – המאזין הזה רץ אחרי ההגשה בקובץ ההגשה (כי הוא נוסף אחריו).
// הכפתור מופיע רק אם ההגשה באמת קרתה
quizFinalSubmitButton.addEventListener("click", function () {
    if (hasSubmitted) {
        summaryActions.hidden = false;
    }
});

// "Download summary": fill the summary, change the page title (= the file name: "סיכום - name", or only "סיכום"),
// mark the page as printing the summary (the CSS hides everything else), and open the print window
// "הורדת סיכום": ממלאים את הסיכום, משנים את כותרת העמוד (= שם הקובץ: "סיכום - שם", או רק "סיכום"),
// מסמנים שהעמוד מדפיס את הסיכום (העיצוב מסתיר את כל השאר), ופותחים את חלון ההדפסה
document.getElementById("quiz-summary-download").addEventListener("click", function () {
    buildSummary();
    document.title = summaryLearnerName !== "" ? "סיכום - " + summaryLearnerName : "סיכום";
    document.body.classList.add("is-printing-summary");
    window.print();
});

// When the print window closes, the page goes back to normal: its title and its regular print
// כשחלון ההדפסה נסגר, העמוד חוזר לרגיל: הכותרת שלו וההדפסה הרגילה שלו
window.addEventListener("afterprint", function () {
    document.title = pageTitle;
    document.body.classList.remove("is-printing-summary");
});
