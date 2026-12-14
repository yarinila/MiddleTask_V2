// The summary of the quiz for download. After submitting, a button appears. It opens the print window, where the learner can save a PDF.
// Nothing is sent or saved here. This file uses the questions, the answers, the score and the feedback from the other quiz files
// הסיכום של הטופס להורדה: אחרי ההגשה מופיע כפתור, שממלא את הסיכום ופותח את חלון ההדפסה,
// ושם הלומד שומר אותו כקובץ (העיצוב מדפיס רק את הסיכום). שום דבר לא נשלח למערכת ולא נשמר.
// משתמש במה שכבר קיים: השאלות, התשובות, הציון ותוצאות הבדיקה, המשוב שהבדיקה הציגה, ושם הלומד.


// =========================================================
// 1. Building the summary
// 1. בניית הסיכום
// =========================================================

const summaryActions = document.getElementById("quiz-summary-actions");
const summaryContainer = document.getElementById("quiz-print-summary");

// The name of the page. It changes while printing, because it becomes the name of the PDF file
// כותרת העמוד, כדי שתחזור אחרי ההדפסה (בזמן ההדפסה הכותרת היא שם קובץ ההורדה)
const pageTitle = document.title;

// Add an element with text to the page. textContent = what the learner typed is always shown as text, and never runs as code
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

// The learner's answer as text. In questions with options, it is the text of the chosen answers
// התשובה כטקסט: מספר או טקסט = מה שהוקלד; בחירה = הטקסטים של האפשרויות שנבחרו (לא ערכים ולא אותיות)
function getAnswerText(item, answer) {
    if (isTypedAnswer(item)) {
        return answer;
    }
    const chosenValues = item.type === "radio" ? [answer] : answer;
    return item.options.filter(function (option) {
        return chosenValues.includes(option.value);
    }).map(function (option) {
        return option.text;
    }).join(", ");
}

// Add a line with a bold title and text after it
// שורה עם כותרת מודגשת וטקסט רגיל אחריה (למשל "התשובה שלך:" והתשובה)
function addTitledLine(parent, title, text, className) {
    const line = addSummaryElement(parent, "p", "", className);
    addSummaryElement(line, "strong", title + " ");
    line.append(text);
}

// Add one question to the summary: the question, the answer, the result and the feedback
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

// Build the whole summary: a title, the name, the date, the score and all the questions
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
    if (learnerName !== "") {
        addTitledLine(infoBox, "שם:", learnerName);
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

// After a click on "Submit", show the download button, but only if the quiz was really submitted
// אחרי "הגשה" – המאזין הזה רץ אחרי ההגשה בקובץ ההגשה (כי הוא נוסף אחריו).
// הכפתור מופיע רק אם ההגשה באמת קרתה
quizFinalSubmitButton.addEventListener("click", function () {
    if (hasSubmitted) {
        summaryActions.hidden = false;
    }
});

// "Download summary": build the summary, change the name of the page and open the print window
// "הורדת סיכום": ממלאים את הסיכום, משנים את כותרת העמוד (= שם הקובץ: "סיכום - שם", או רק "סיכום"),
// מסמנים שהעמוד מדפיס את הסיכום (העיצוב מסתיר את כל השאר), ופותחים את חלון ההדפסה
document.getElementById("quiz-summary-download").addEventListener("click", function () {
    buildSummary();
    document.title = learnerName !== "" ? "סיכום - " + learnerName : "סיכום";
    document.body.classList.add("is-printing-summary");
    window.print();
});

// When the print window closes, bring the page back to normal
// כשחלון ההדפסה נסגר, העמוד חוזר לרגיל: הכותרת שלו וההדפסה הרגילה שלו
window.addEventListener("afterprint", function () {
    document.title = pageTitle;
    document.body.classList.remove("is-printing-summary");
});
