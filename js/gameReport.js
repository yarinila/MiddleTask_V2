// The game (section 4), stage 2 – reporting the sorted packages in the warehouse system (a WMS simulation), and the end screen.
// It uses the results that game.js saved (gameSortedPackages, gameMistakes, gameFirstTryProblems) and Tzachi (tzachiSays),
// the texts from gameData.js (reportMessages), and buildOptions from quiz.js.
// Part 1: building the lists and the orders table. Part 2: showing the current report. Part 3: the guide of the first report
// and the hint button. Part 4: checking the report. Part 5: the end screen and "play again".
// המשחק (מקטע 4), שלב 2 – דיווח על החבילות שמוינו במערכת המחסן (הדמיה), ומסך הסיום.
// הוא משתמש בתוצאות שקובץ המשחק שמר ובצחי, בטקסטים מקובץ נתוני המשחק, ובבונה האפשרויות מקובץ הבוחן.
// חלק 1: בניית הרשימות וטבלת ההזמנות. חלק 2: הצגת הדיווח הנוכחי. חלק 3: ההדרכה של הדיווח הראשון
// וכפתור הרמז. חלק 4: בדיקת הדיווח. חלק 5: מסך הסיום ו"משחק חוזר".


// =========================================================
// 1. Building the lists and the orders table
// 1. בניית הרשימות וטבלת ההזמנות
// =========================================================

// The places in the HTML that this file uses
// המקומות בקובץ העמוד שהקובץ הזה משתמש בהם
const reportStage = document.getElementById("game-report-stage");
const reportForm = document.getElementById("report-form");
const reportOrderSelect = document.getElementById("report-order");
const reportSkuSelect = document.getElementById("report-sku");
const reportQuantityInput = document.getElementById("report-quantity");
const reportProblemsFieldset = document.getElementById("report-problems");
const reportSubmitButton = document.getElementById("report-submit");
const reportHintButton = document.getElementById("report-hint");
const reportOrdersTable = document.getElementById("report-orders");

// The 4 report fields, in the order of the form
// 4 שדות הדיווח, לפי הסדר בטופס
const reportFields = [reportOrderSelect, reportSkuSelect, reportQuantityInput, reportProblemsFieldset];

// The options of a list: an empty first option ("choose…"), and then one option for each value
// האפשרויות של רשימה: אפשרות ראשונה ריקה ("בחרו…"), ואחריה אפשרות לכל ערך
function buildSelectOptions(placeholder, values) {
    let options = `<option value="">${placeholder}</option>`;
    values.forEach(function (value) {
        options += `<option value="${value}" lang="en">${value}</option>`;
    });
    return options;
}

// The order numbers of all the packages, and all the item codes (from the orders and from the labels – without repeats), sorted
// מספרי ההזמנה של כל החבילות, וכל המק"טים (מההזמנות ומהמדבקות – בלי כפילויות), ממוינים
const reportOrderNumbers = gamePackages.map(function (gamePackage) {
    return gamePackage.order.number;
}).sort();

const reportSkus = [];
gamePackages.forEach(function (gamePackage) {
    [gamePackage.order.sku, gamePackage.label.sku].forEach(function (sku) {
        if (!reportSkus.includes(sku)) {
            reportSkus.push(sku);
        }
    });
});
reportSkus.sort();

// Build the two lists and the problem check boxes once ("no problem" first, then the problem types)
// בונים פעם אחת את שתי הרשימות ואת תיבות הסימון של החריגות ("אין חריגה" קודם, ואז סוגי הבעיות)
reportOrderSelect.innerHTML = buildSelectOptions("בחרו הזמנה…", reportOrderNumbers);
reportSkuSelect.innerHTML = buildSelectOptions("בחרו מק\"ט…", reportSkus);
document.getElementById("report-problem-options").innerHTML = buildOptions(
    "report-problem", "checkbox", [reportMessages.noProblemOption].concat(gameMessages.problemOptions));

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
    document.getElementById("report-sorted-tag").textContent = reportMessages.sortedTo
        .replace("{pile}", reportMessages.pileNames[pileName]);
    document.getElementById("report-package").innerHTML = buildPackageLabel(gamePackage.label);

    reportForm.reset();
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

// Show the current step: highlight its field, show a bubble on it (Bootstrap popover), and Tzachi says the same text
// (so screen readers hear it too)
// הצגת השלב הנוכחי: מדגישים את השדה שלו, מציגים עליו בועה (חלונית קופצת של בוטסטרפ), וצחי אומר את אותו טקסט
// (כדי שגם קורא המסך ישמע אותו)
function showGameGuideStep() {
    hideGameGuideStep();
    const step = reportMessages.guideSteps[guideStepIndex];
    if (step === undefined) {
        return;
    }
    const field = document.getElementById(step.field);
    field.classList.add("is-guided");
    guidePopover = new bootstrap.Popover(field, {
        content: step.text,
        placement: "top",
        trigger: "manual",
        customClass: "wms-guide-popover"
    });
    guidePopover.show();
    tzachiSays(null, step.text);
}

// When the field of the current step changes, the guide moves to the next step
// כשהשדה של השלב הנוכחי משתנה, ההדרכה עוברת לשלב הבא
reportForm.addEventListener("change", function (event) {
    if (!isGuideOn) {
        return;
    }
    const step = reportMessages.guideSteps[guideStepIndex];
    if (step !== undefined && document.getElementById(step.field).contains(event.target)) {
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
        return guideStep.field === fieldId;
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
    const missingFields = reportFields.filter(function (field) {
        if (field === reportProblemsFieldset) {
            return checkedProblems.length === 0;
        }
        return field.value === "";
    });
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
        return { status: "invalid", fields: [reportProblemsFieldset], message: reportMessages.noneWithProblem };
    }

    // 3. Wrong answers: compared with the label of the package (what really arrived)
    // 3. תשובות שגויות: משווים למדבקה של החבילה (מה שהגיע בפועל)
    if (reportOrderSelect.value !== label.orderNumber) {
        return { status: "wrong", fields: [reportOrderSelect], message: reportMessages.wrongOrder };
    }
    if (reportSkuSelect.value !== label.sku) {
        return { status: "wrong", fields: [reportSkuSelect], message: reportMessages.wrongSku };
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
        return { status: "partial", fields: [reportProblemsFieldset], message: reportMessages.partialProblems };
    }
    return { status: "wrong", fields: [reportProblemsFieldset], message: reportMessages.wrongProblems };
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
    const focusTarget = firstField === reportProblemsFieldset ? firstField.querySelector("input") : firstField;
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
        reportOrderSelect.focus();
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
