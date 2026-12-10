// The game (section 4), stage 2 – reporting the sorted packages in the warehouse system (a WMS simulation), and the end screen.
// It uses the results that game.js saved (gameSortedPackages, gameMistakes, gameFirstTryProblems) and Tzachi (tzachiSays),
// the texts from gameData.js (reportMessages), and buildOptions from quiz.js.
// Part 1: the fields, the search button and the orders table. Part 2: showing the current report. Part 3: the guide of the first report
// and the hint button. Part 4: checking the report. Part 5: the end screen and "play again".
// המשחק (מקטע 4), שלב 2 – דיווח על החבילות שמוינו במערכת המחסן (הדמיה), ומסך הסיום.
// הוא משתמש בתוצאות שקובץ המשחק שמר ובצחי, בטקסטים מקובץ נתוני המשחק, ובבונה האפשרויות מקובץ הבוחן.
// חלק 1: השדות, כפתור החיפוש וטבלת ההזמנות. חלק 2: הצגת הדיווח הנוכחי. חלק 3: ההדרכה של הדיווח הראשון
// וכפתור הרמז. חלק 4: בדיקת הדיווח. חלק 5: מסך הסיום ו"משחק חוזר".


// =========================================================
// 1. The fields, the search button and the orders table
// 1. השדות, כפתור החיפוש וטבלת ההזמנות
// =========================================================

// The places in the HTML that this file uses
// המקומות בקובץ העמוד שהקובץ הזה משתמש בהם
const reportStage = document.getElementById("game-report-stage");
const reportForm = document.getElementById("report-form");
const reportOrderInput = document.getElementById("report-order");
const reportOrderedCell = document.getElementById("report-ordered");
const reportSkuInput = document.getElementById("report-sku");
const reportItemDescriptionInput = document.getElementById("report-item-description");
const reportQuantityInput = document.getElementById("report-quantity");
const reportProblemsGroup = document.getElementById("report-problems");
const reportExceptionDescriptionInput = document.getElementById("report-exception-description");
const reportHintButton = document.getElementById("report-hint");
const reportOrdersTable = document.getElementById("report-orders");

// The 6 report fields, in the order of the screen
// 6 שדות הדיווח, לפי הסדר במסך
const reportFields = [reportOrderInput, reportSkuInput, reportItemDescriptionInput, reportQuantityInput,
    reportProblemsGroup, reportExceptionDescriptionInput];

// Build the problem check boxes once ("no problem" first, then the problem types)
// בונים פעם אחת את תיבות הסימון של החריגות ("אין חריגה" קודם, ואז סוגי הבעיות)
document.getElementById("report-problem-options").innerHTML = buildOptions(
    "report-problem", "checkbox", [reportMessages.noProblemOption].concat(gameMessages.problemOptions));

// A typed code (order number or item code) without spaces at the sides and in capital letters, so "po-2026-2001 " = "PO-2026-2001"
// קוד שהוקלד (מספר הזמנה או מק"ט) בלי רווחים בצדדים ובאותיות גדולות, כך שאותיות קטנות ורווחים לא משנים
function normalizeCode(text) {
    return text.trim().toUpperCase();
}

// "Search": find the open order with the typed number, and show its ordered quantity in the table (or explain why not)
// "חיפוש": מוצאים את ההזמנה הפתוחה עם המספר שהוקלד, ומציגים בטבלה את הכמות שהוזמנה (או מסבירים למה לא)
function searchOrder() {
    const orderNumber = normalizeCode(reportOrderInput.value);
    const foundPackage = gamePackages.find(function (gamePackage) {
        return gamePackage.order.number === orderNumber;
    });

    reportOrderedCell.textContent = foundPackage === undefined ? "—" : foundPackage.order.quantity;
    if (orderNumber === "") {
        tzachiSays("missing", reportMessages.searchEmpty);
    } else if (foundPackage === undefined) {
        tzachiSays("invalid", reportMessages.orderNotFound);
    }
}

document.getElementById("report-search").addEventListener("click", searchOrder);

// Enter in the order number field searches (and does not send the whole report)
// אנטר בשדה מספר ההזמנה מחפש (ולא שולח את כל הדיווח)
reportOrderInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        event.preventDefault();
        searchOrder();
    }
});

// The order numbers that were already reported
// מספרי ההזמנה שכבר דווחו
const reportedOrders = [];

// The open orders table: one row for each package's order, with its status (waiting / reported)
// טבלת ההזמנות הפתוחות: שורה להזמנה של כל חבילה, עם הסטטוס שלה (ממתין / דווח)
function buildOrdersTable() {
    let rows = "";
    gamePackages.forEach(function (gamePackage) {
        const order = gamePackage.order;
        const isReported = reportedOrders.includes(order.number);
        rows += `
            <tr class="${isReported ? "is-reported" : ""}">
                <td lang="en">${order.number}</td>
                <td lang="en">${order.sku}</td>
                <td>${order.product}</td>
                <td>${order.quantity}</td>
                <td>${isReported ? reportMessages.statusDone : reportMessages.statusWaiting}</td>
            </tr>`;
    });
    reportOrdersTable.innerHTML = rows;
}


// =========================================================
// 2. Showing the current report
// 2. הצגת הדיווח הנוכחי
// =========================================================

// The place of the current report in the sorted packages list
// המקום של הדיווח הנוכחי ברשימת החבילות שמוינו
let currentReportIndex = 0;

// Show the package to report: the counter, its pile, its shipping label, an empty form, and the guide (only in the first report)
// הצגת המשלוח לדיווח: המונה, הערמה שלו, מדבקת המשלוח שלו, טופס ריק, וההדרכה (רק בדיווח הראשון)
function showReport() {
    const gamePackage = gameSortedPackages[currentReportIndex];
    const pileName = gamePackage.problems.length > 0 ? "problem" : "ok";

    document.getElementById("game-counter").textContent = reportMessages.counter
        .replace("{current}", currentReportIndex + 1)
        .replace("{total}", gameSortedPackages.length);
    showGameProgress(currentReportIndex + 1, gameSortedPackages.length);
    document.getElementById("report-sorted-tag").textContent = reportMessages.sortedTo
        .replace("{pile}", reportMessages.pileNames[pileName]);
    document.getElementById("report-package").innerHTML = buildPackageLabel(gamePackage.label);

    reportForm.reset();
    reportOrderedCell.textContent = "—";
    clearInvalidFields();
    buildOrdersTable();

    if (isGuideOn) {
        guideStepIndex = 0;
        showGameGuideStep();
    }
}

// The button between the stages: show the report stage and the first report. The focus moves to the system title
// הכפתור שבין השלבים: מציגים את שלב הדיווח ואת הדיווח הראשון. הפוקוס עובר לכותרת המערכת
document.getElementById("game-to-report").addEventListener("click", function () {
    document.getElementById("game-transition").hidden = true;
    reportStage.hidden = false;
    currentReportIndex = 0;
    showReport();
    document.getElementById("report-title").focus();
});


// =========================================================
// 3. The guide of the first report (bubbles on the fields) and the hint button (from the second report)
// 3. ההדרכה של הדיווח הראשון (בועות על השדות) וכפתור הרמז (מהדיווח השני)
// =========================================================

// true while the guide is on (only in the first report), and the current step of the guide
// אמת כל עוד ההדרכה פועלת (רק בדיווח הראשון), והשלב הנוכחי של ההדרכה
let isGuideOn = true;
let guideStepIndex = 0;
let guidePopover = null;

// Remove the bubble and the highlight of the last step
// הסרת הבועה וההדגשה של השלב הקודם
function hideGameGuideStep() {
    if (guidePopover !== null) {
        guidePopover.dispose();
        guidePopover = null;
    }
    document.querySelectorAll(".is-guided").forEach(function (element) {
        element.classList.remove("is-guided");
    });
}

// Show the current step: highlight its fields, show a bubble on the first one (Bootstrap popover), and Tzachi says the same text
// (so screen readers hear it too)
// הצגת השלב הנוכחי: מדגישים את השדות שלו, מציגים בועה על הראשון (חלונית קופצת של בוטסטרפ), וצחי אומר את אותו טקסט
// (כדי שגם קורא המסך ישמע אותו)
function showGameGuideStep() {
    hideGameGuideStep();
    const step = reportMessages.guideSteps[guideStepIndex];
    if (step === undefined) {
        return;
    }
    step.fields.forEach(function (fieldId) {
        document.getElementById(fieldId).classList.add("is-guided");
    });
    guidePopover = new bootstrap.Popover(document.getElementById(step.fields[0]), {
        content: step.text,
        placement: "top",
        trigger: "manual",
        customClass: "wms-guide-popover"
    });
    guidePopover.show();
    tzachiSays(null, step.text);
}

// When a field changes and all the fields of the current step are filled, the guide moves to the next step
// כששדה משתנה וכל השדות של השלב הנוכחי מלאים, ההדרכה עוברת לשלב הבא
reportForm.addEventListener("change", function () {
    if (!isGuideOn) {
        return;
    }
    const step = reportMessages.guideSteps[guideStepIndex];
    const missingIds = getMissingFields().map(function (field) {
        return field.id;
    });
    const isStepFilled = step !== undefined && step.fields.every(function (fieldId) {
        return !missingIds.includes(fieldId);
    });
    if (isStepFilled && !step.fields.includes("report-submit")) {
        guideStepIndex = guideStepIndex + 1;
        showGameGuideStep();
    }
});

// "Need a hint?": Tzachi tells how to fill the first field that is empty or wrong (the same text as the guide step of that field)
// "צריכים רמז?": צחי אומר איך למלא את השדה הראשון שריק או שגוי (אותו טקסט כמו שלב ההדרכה של השדה הזה)
reportHintButton.addEventListener("click", function () {
    const check = checkReportFields();
    const fieldId = check.fields.length > 0 ? check.fields[0].id : "report-submit";
    const step = reportMessages.guideSteps.find(function (guideStep) {
        return guideStep.fields.includes(fieldId);
    });
    tzachiSays(null, step.text);
});


// =========================================================
// 4. Checking the report
// 4. בדיקת הדיווח
// =========================================================

// The codes of the checked problem boxes (for example ["quantity", "sku"])
// הקודים של תיבות החריגה שסומנו (למשל כמות ומק"ט)
function getCheckedProblems() {
    const checkedProblems = [];
    document.querySelectorAll('input[name="report-problem"]:checked').forEach(function (checkbox) {
        checkedProblems.push(checkbox.value);
    });
    return checkedProblems;
}

// The fields that are still empty. The exception description is needed only when a problem is marked (not "no problem")
// השדות שעדיין ריקים. תיאור החריגה נדרש רק כשמסומנת חריגה (לא "אין חריגה")
function getMissingFields() {
    const checkedProblems = getCheckedProblems();
    const hasProblem = checkedProblems.some(function (code) {
        return code !== "none";
    });
    return reportFields.filter(function (field) {
        if (field === reportProblemsGroup) {
            return checkedProblems.length === 0;
        }
        if (field === reportExceptionDescriptionInput) {
            return hasProblem && field.value.trim() === "";
        }
        return field.value.trim() === "";
    });
}

// Check the report without changing anything on the screen. Returns the result: status, the fields with a problem, and the message.
// The order of the checks: missing fields, invalid values, and then wrong answers (field by field)
// בדיקת הדיווח בלי לשנות כלום במסך. מחזירה את התוצאה: סטטוס, השדות עם הבעיה, וההודעה.
// סדר הבדיקות: שדות חסרים, ערכים לא תקינים, ואז תשובות שגויות (שדה אחרי שדה)
function checkReportFields() {
    const label = gameSortedPackages[currentReportIndex].label;
    const problems = gameSortedPackages[currentReportIndex].problems;
    const checkedProblems = getCheckedProblems();

    // 1. Missing fields
    // 1. שדות חסרים
    const missingFields = getMissingFields();
    if (missingFields.length > 0) {
        const names = missingFields.map(function (field) {
            return reportMessages.fieldNames[field.id];
        }).join(", ");
        return { status: "missing", fields: missingFields, message: reportMessages.missing.replace("{fields}", names) };
    }

    // 2. Invalid values: the quantity must be a whole number, 0 or more; "no problem" cannot come with a problem
    // 2. ערכים לא תקינים: הכמות חייבת להיות מספר שלם, 0 או יותר; "אין חריגה" לא יכול לבוא יחד עם חריגה
    const quantity = Number(reportQuantityInput.value);
    if (!Number.isInteger(quantity) || quantity < 0) {
        return { status: "invalid", fields: [reportQuantityInput], message: reportMessages.invalidQuantity };
    }
    if (checkedProblems.includes("none") && checkedProblems.length > 1) {
        return { status: "invalid", fields: [reportProblemsGroup], message: reportMessages.noneWithProblem };
    }

    // 3. Wrong answers: compared with the label of the package (what really arrived). The descriptions are free text, so any text is OK
    // 3. תשובות שגויות: משווים למדבקה של החבילה (מה שהגיע בפועל). התיאורים הם טקסט חופשי, ולכן כל טקסט מתקבל
    if (normalizeCode(reportOrderInput.value) !== label.orderNumber) {
        return { status: "wrong", fields: [reportOrderInput], message: reportMessages.wrongOrder };
    }
    if (normalizeCode(reportSkuInput.value) !== label.sku) {
        return { status: "wrong", fields: [reportSkuInput], message: reportMessages.wrongSku };
    }
    if (quantity !== parseInt(label.quantity)) {
        return { status: "wrong", fields: [reportQuantityInput], message: reportMessages.wrongQuantity };
    }

    // 4. The problem types: exactly the problems of the package ("none" when it has no problems).
    //    Only right boxes but not all of them = partial
    // 4. סוגי החריגה: בדיוק הבעיות של החבילה ("אין חריגה" כשאין לה בעיות).
    //    רק תיבות נכונות אבל לא כולן = חלקי
    const expectedProblems = problems.length > 0 ? problems : ["none"];
    const rightChecked = checkedProblems.filter(function (code) {
        return expectedProblems.includes(code);
    }).length;

    if (rightChecked === expectedProblems.length && checkedProblems.length === expectedProblems.length) {
        return { status: "correct", fields: [], message: reportMessages.reportDone };
    }
    if (rightChecked > 0 && rightChecked === checkedProblems.length) {
        return { status: "partial", fields: [reportProblemsGroup], message: reportMessages.partialProblems };
    }
    return { status: "wrong", fields: [reportProblemsGroup], message: reportMessages.wrongProblems };
}

// Remove the red marks from all the fields
// הסרת הסימון האדום מכל השדות
function clearInvalidFields() {
    reportFields.forEach(function (field) {
        field.removeAttribute("aria-invalid");
    });
}

// "Confirm report": check, and then either accept the report, or mark the fields, let Tzachi explain and move the focus to the first field.
// A wrong report never passes. Wrong and partial answers count as mistakes; missing and invalid are only reminders
// "אישור דיווח": בודקים, ואז או שהדיווח נקלט, או שמסמנים את השדות, צחי מסביר, והפוקוס עובר לשדה הראשון.
// דיווח שגוי אף פעם לא עובר. תשובה שגויה או חלקית נספרת כטעות; חסר ולא תקין הם רק תזכורת
reportForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const check = checkReportFields();
    clearInvalidFields();

    if (check.status === "correct") {
        reportAccepted();
        return;
    }

    if (check.status === "wrong" || check.status === "partial") {
        gameMistakes = gameMistakes + 1;
    }
    check.fields.forEach(function (field) {
        field.setAttribute("aria-invalid", "true");
    });
    tzachiSays(check.status, check.message);

    // A group of check boxes cannot get the focus – its first box gets it
    // קבוצה של תיבות סימון לא יכולה לקבל פוקוס – התיבה הראשונה שלה מקבלת אותו
    const firstField = check.fields[0];
    const focusTarget = firstField === reportProblemsGroup ? firstField.querySelector("input") : firstField;
    focusTarget.focus();
});

// The report was accepted: mark the order as reported, stop the guide (it was only for the first report),
// and move to the next report – or to the end screen after the last one
// הדיווח נקלט: מסמנים את ההזמנה כמדווחת, עוצרים את ההדרכה (היא הייתה רק לדיווח הראשון),
// ועוברים לדיווח הבא – או למסך הסיום אחרי האחרון
function reportAccepted() {
    reportedOrders.push(gameSortedPackages[currentReportIndex].label.orderNumber);

    if (isGuideOn) {
        isGuideOn = false;
        hideGameGuideStep();
        reportHintButton.hidden = false;
    }

    currentReportIndex = currentReportIndex + 1;
    if (currentReportIndex < gameSortedPackages.length) {
        tzachiSays("correct", reportMessages.reportDone);
        showReport();
        reportOrderInput.focus();
    } else {
        tzachiSays("correct", reportMessages.allReportsDone);
        showEndScreen();
    }
}


// =========================================================
// 5. The end screen and "play again"
// 5. מסך הסיום ו"משחק חוזר"
// =========================================================

const gameEndCard = document.getElementById("game-end");

// Hide the report stage and show the summary of the shift. The focus moves to the summary, so screen readers read it
// מסתירים את שלב הדיווח ומציגים את סיכום המשמרת. הפוקוס עובר לסיכום, כדי שקורא המסך יקריא אותו
function showEndScreen() {
    reportStage.hidden = true;
    document.getElementById("game-counter").textContent = "";
    showGameProgress(0, 0);

    document.getElementById("stat-packages").textContent = gamePackages.length;
    document.getElementById("stat-problems").textContent = gameFirstTryProblems;
    document.getElementById("stat-reports").textContent = reportedOrders.length;
    document.getElementById("stat-mistakes").textContent = gameMistakes;

    gameEndCard.hidden = false;
    gameEndCard.focus();
}

// "Play again": reset the report stage (with the guide again), and start the sorting stage from the beginning (game.js).
// The focus moves to the open button of the first carton
// "משחק חוזר": מאפסים את שלב הדיווח (כולל ההדרכה מחדש), ומתחילים את שלב המיון מההתחלה (קובץ המשחק).
// הפוקוס עובר לכפתור הפתיחה של הקרטון הראשון
document.getElementById("game-replay").addEventListener("click", function () {
    gameEndCard.hidden = true;
    reportedOrders.length = 0;
    currentReportIndex = 0;
    isGuideOn = true;
    reportHintButton.hidden = true;
    startSorting();
    document.getElementById("game-open-button").focus();
});
