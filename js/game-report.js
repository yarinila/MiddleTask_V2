// The game (section 4), stage 2: the learner reports the packages in the warehouse system, and then sees the end screen.
// The report has the same 4 steps as the example in section 3. The texts come from game-data.js, and the results from game.js.
// Parts: 1. The fields and the search  2. Showing the current report  3. The guide and the hint button  4. Checking the report
// 5. The end screen and "play again"
// המשחק (מקטע 4), שלב 2 – דיווח על החבילות שמוינו במערכת המחסן (הדמיה), ומסך הסיום.
// לדיווח יש אותם 4 שלבים כמו הדוגמה של מקטע 3: מספר הזמנה וחיפוש, פרטי ההזמנה, סוג החריגה והשדות שלו, אישור.
// הוא משתמש בתוצאות שקובץ המשחק שמר ובצחי, ובטקסטים מקובץ נתוני המשחק.
// חלק 1: השדות, החיפוש וסוגי החריגה. חלק 2: הצגת הדיווח הנוכחי. חלק 3: ההדרכה של הדיווח הראשון
// וכפתור הרמז. חלק 4: בדיקת הדיווח. חלק 5: מסך הסיום ו"משחק חוזר".


// =========================================================
// 1. The fields and the search
// 1. השדות, החיפוש וסוגי החריגה
// =========================================================

// The places on the page that this file uses
// המקומות בקובץ העמוד שהקובץ הזה משתמש בהם
const reportStage = document.getElementById("game-report-stage");
const reportForm = document.getElementById("report-form");
const reportOrderInput = document.getElementById("report-order");
const reportProblemsGroup = document.getElementById("report-problems");
const reportQuantityInput = document.getElementById("report-quantity");
const reportSkuInput = document.getElementById("report-sku");
const reportProductInput = document.getElementById("report-product");
const reportDamageInput = document.getElementById("report-damage-description");
const reportExceptionRows = reportForm.querySelectorAll("[data-exception]");
const reportHintButton = document.getElementById("report-hint");
const reportSortedTag = document.getElementById("report-sorted-tag");
const reportLabel = document.getElementById("report-package");

// The columns above the stages: Tzachi, and the progress
// מה שנמצא מעל השלבים: העמודה של צחי, והעמודה של עיגולי ההתקדמות
const gameHostColumn = document.getElementById("game-host-column");
const gameProgressColumn = document.getElementById("game-progress-column");

// All the fields of the report, from top to bottom
// 6 שדות הדיווח, לפי הסדר במסך
const reportFields = [reportOrderInput, reportProblemsGroup, reportQuantityInput, reportSkuInput,
    reportProductInput, reportDamageInput];

// Clean a code that was typed: no spaces at the sides, and capital letters.
// This way "po-2026-2001 " is the same as "PO-2026-2001"
// קוד שהוקלד (מספר הזמנה או מק"ט) בלי רווחים בצדדים ובאותיות גדולות, כך שאותיות קטנות ורווחים לא משנים
function normalizeCode(text) {
    return text.trim().toUpperCase();
}

// Was the order found?
// אמת אחרי שהחיפוש מצא הזמנה (שלב 1 של ההדרכה הושלם)
let isReportOrderFound = false;

// Show the order details in the table, or "—" when there is no order
// הצגת הפרטים של הזמנה בטבלה (מק"ט, סוג המוצר, הכמות שהוזמנה), או קו כשאין הזמנה
function showOrderDetails(order) {
    document.getElementById("report-order-sku").textContent = order === undefined ? "—" : order.sku;
    document.getElementById("report-order-product").textContent = order === undefined ? "—" : order.product;
    document.getElementById("report-order-quantity").textContent = order === undefined ? "—" : order.quantity;
}

// Search for the order number that was typed, and show its details. If it is not found, Tzachi explains why
// "חיפוש": מוצאים את ההזמנה הפתוחה עם המספר שהוקלד ומציגים את הפרטים שלה בטבלה (או מסבירים למה לא)
function searchOrder() {
    const orderNumber = normalizeCode(reportOrderInput.value);
    const foundPackage = gamePackages.find(function (gamePackage) {
        return gamePackage.order.number === orderNumber;
    });

    isReportOrderFound = foundPackage !== undefined;
    showOrderDetails(isReportOrderFound ? foundPackage.order : undefined);
    if (orderNumber === "") {
        tzachiSays("missing", reportMessages.searchEmpty);
    } else if (!isReportOrderFound) {
        tzachiSays("invalid", reportMessages.orderNotFound);
    }
    updateGuideStep();
}

document.getElementById("report-search").addEventListener("click", searchOrder);

// Enter never sends the report. In the order number field it searches, and in the other fields it only leaves the field
// אנטר אף פעם לא שולח את הדיווח (רק כפתור "אישור דיווח" שולח): בשדה מספר ההזמנה הוא מחפש,
// על תיבת סימון של סוג חריגה הוא לא עושה כלום, ובשאר השדות הוא רק יוצא מהשדה
reportForm.addEventListener("keydown", function (event) {
    if (event.key !== "Enter" || !event.target.matches("input, textarea")) {
        return;
    }
    event.preventDefault();
    if (event.target === reportOrderInput) {
        searchOrder();
    } else if (event.target.type !== "checkbox") {
        event.target.blur();
    }
});

// Get the list of the exception types that were chosen
// הקודים של סוגי החריגה שסומנו (למשל כמות ומק"ט)
function getCheckedProblems() {
    const checkedProblems = [];
    document.querySelectorAll('input[name="report-problem"]:checked').forEach(function (checkbox) {
        checkedProblems.push(checkbox.value);
    });
    return checkedProblems;
}

// Show only the fields of the types that were chosen
// מציגים את השדות של כל סוג שסומן, ואת השאר הופכים לבלתי נראים (הם שומרים על המקום שלהם, כדי שהמסך לא יקפוץ)
function showExceptionFields() {
    const checkedProblems = getCheckedProblems();
    reportExceptionRows.forEach(function (row) {
        row.classList.toggle("invisible", !checkedProblems.includes(row.dataset.exception));
    });
}

reportProblemsGroup.addEventListener("change", showExceptionFields);

// Is this field shown now? Hidden fields are not checked
// אמת כששדה מוצג (הסוג שלו סומן). שדות בלתי נראים לא נבדקים
function isFieldShown(field) {
    return field.closest(".invisible") === null;
}


// =========================================================
// 2. Showing the current report
// 2. הצגת הדיווח הנוכחי
// =========================================================

// The place of the current report in the list. It is also the number of reports that were finished
// המקום של הדיווח הנוכחי ברשימת החבילות שמוינו. זה גם מספר הדיווחים שנקלטו (מוצג במסך הסיום)
let currentReportIndex = 0;

// Show the current report: the progress, the pile tag, the label and an empty form
// הצגת המשלוח לדיווח: עיגולי ההתקדמות, הערמה שלו, מדבקת המשלוח שלו, טופס ריק, וההדרכה (רק בדיווח הראשון)
function showReport() {
    const gamePackage = gameSortedPackages[currentReportIndex];
    const pileName = gamePackage.problems.length > 0 ? "problem" : "ok";

    showGameProgress(currentReportIndex + 1, gameSortedPackages.length, reportMessages.counter);
    reportSortedTag.dataset.pile = pileName;
    reportSortedTag.textContent = reportMessages.sortedTo
        .replace("{pile}", reportMessages.pileNames[pileName]);
    reportLabel.innerHTML = buildPackageLabel(gamePackage.label);

    reportForm.reset();
    isReportOrderFound = false;
    showOrderDetails(undefined);
    showExceptionFields();
    clearInvalidFields();

    if (isGuideOn) {
        guideStepIndex = 0;
        showGameGuideStep();
    }
}

// Space for the name of the field, above the field (in pixels)
// רק בטלפון (כשהמדבקה מרחפת, לפי העיצוב): אסור ששדה יסתתר מתחת למדבקה המרחפת.
// כשהשדה שבפוקוס מוסתר מתחתיה, או כשהמקלדת של הטלפון פתוחה ומקלידים,
// הדף נגלל כך שהשדה נמצא בדיוק מתחת למדבקה
const FIELD_NAME_SPACE = 36;

// Is the phone keyboard open? If so, the part of the page that we can see is much lower
// המקלדת פתוחה כשהחלק הגלוי של המסך נמוך בהרבה מאזור הדף (והדף לא מוגדל)
function isKeyboardOpen() {
    return window.visualViewport.scale === 1
        && window.visualViewport.height < document.documentElement.clientHeight * 0.75;
}

// Phone only: scroll the page so the field the learner is filling is not hidden under the label
function showFieldUnderLabel() {
    const labelStyle = getComputedStyle(reportLabel);
    const field = document.activeElement;
    if (labelStyle.position !== "sticky" || !field.closest("#report-form")) {
        return;
    }

    const isTyping = gameLayout.classList.contains("is-typing") && isKeyboardOpen();
    const labelBottom = parseFloat(labelStyle.top) + reportLabel.offsetHeight;
    const distance = field.getBoundingClientRect().top - labelBottom - FIELD_NAME_SPACE;
    if (isTyping || distance < 0) {
        window.scrollBy({ top: distance, behavior: "instant" });
    }
}

reportForm.addEventListener("focusin", showFieldUnderLabel);

// Phone only: while the learner is typing, Tzachi moves away, to leave more room for the field.
// He comes back when the learner presses a button or Enter, or closes the keyboard
// רק בטלפון: בזמן ההקלדה צחי מפסיק לרחף והמדבקה עולה עד התפריט (לפי העיצוב),
// כי צחי, המדבקה והמקלדת יחד לא משאירים מקום לשדה. הוא חוזר עם המשוב שלו
// כשלוחצים על כפתור, על תיבת סימון או על אנטר, וכשהמקלדת נסגרת
function setTyping(isTyping) {
    if (gameLayout.classList.contains("is-typing") !== isTyping) {
        gameLayout.classList.toggle("is-typing", isTyping);
        showFieldUnderLabel();
    }
}

// true at the end = these run first, so Tzachi is already back when he gives feedback
// אלה פועלים לפני שאר הפעולות של הטופס, כך שצחי כבר חזר כשהמשוב שלו מוצג
reportForm.addEventListener("click", function (event) {
    setTyping(event.target.matches(".wms-field"));
}, true);

reportForm.addEventListener("input", function (event) {
    if (event.target.matches(".wms-field")) {
        setTyping(true);
    }
}, true);

reportForm.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        setTyping(false);
    }
}, true);

window.visualViewport.addEventListener("resize", function () {
    if (isKeyboardOpen()) {
        showFieldUnderLabel();
    } else {
        setTyping(false);
    }
});

// Change the width of the columns above the stage, so they fit the sorting or the report
// הרוחב של מה שמעל השלב (רשת של בוטסטרפ): בשלב המיון צחי ברוחב של העמדה וההתקדמות מעל הזמנת הרכש;
// בשלב הדיווח צחי ברוחב של מסך המערכת וההתקדמות מעל המדבקה (מ־1200 פיקסלים העמודות של הדיווח הן 8 ו־4)
function setReportLayout(isReport) {
    gameHostColumn.classList.toggle("col-xl-8", isReport);
    gameProgressColumn.classList.toggle("col-xl-4", isReport);
}

// Put the pile tag in its place: under the progress, or on a phone next to the carton button.
// Checked again when the size of the screen changes
// המקום של תגית הערמה: מתחת לפס ההתקדמות, ובטלפון בשורה של הכפתור "צפייה בקרטון" (לפניו),
// כדי שהטופס יתחיל גבוה יותר במסך. נבדק כשהדף נטען וכשגודל המסך משתנה (טלפון שסובבו)
function placeSortedTag() {
    if (phoneScreen.matches) {
        document.getElementById("report-carton-row").prepend(reportSortedTag);
    } else {
        gameProgressColumn.append(reportSortedTag);
    }
}

placeSortedTag();
phoneScreen.addEventListener("change", placeSortedTag);

// "View the carton": opens a window with the carton of this report, to look at it again.
// The check station from stage 1 moves into the window, and goes back when the window closes
// "צפייה בקרטון": הקרטון של החבילה שמדווחים עליה בחלונית (חלונית של בוטסטרפ), כדי לבדוק שוב מה לא היה בסדר בו.
// עמדת הבדיקה של המיון (מוסתרת בשלב הזה) עוברת לחלונית עם קרטון חדש וסגור של החבילה (קובץ המשחק),
// כך שהיא מסתובבת בדיוק כמו במיון; כשהחלונית נסגרת העמדה חוזרת למקום שלה
const cartonModalElement = document.getElementById("game-carton-modal");
const cartonModal = new bootstrap.Modal(cartonModalElement);
const stationFrame = document.querySelector(".game-station-frame");

document.getElementById("report-carton-button").addEventListener("click", function () {
    placeCarton(gameSortedPackages[currentReportIndex]);
    document.getElementById("game-carton-modal-body").appendChild(stationFrame);
    cartonModal.show();
});

cartonModalElement.addEventListener("hidden.bs.modal", function () {
    document.querySelector(".game-station-column").appendChild(stationFrame);
});

// The button between the stages: start the report stage, from the first package
// הכפתור שבין השלבים: מציגים את שלב הדיווח ואת הדיווח הראשון. גם תגית הערמה מוצגת
// (כפתור הצליל שבפס הוא אותו כפתור כמו במיון, ולכן הצלילים נשארים פועלים או כבויים). הדף נגלל לראש המשחק (צחי וההתקדמות),
// והפוקוס עובר לכותרת המערכת בלי לגלול שוב (כדי שבטלפון הדף לא יקפוץ למטה אחרי המדבקה)
document.getElementById("game-to-report").addEventListener("click", function () {
    gameTransitionCard.hidden = true;
    reportStage.hidden = false;
    reportSortedTag.hidden = false;
    setReportLayout(true);
    currentReportIndex = 0;
    showReport();
    gameLayout.scrollIntoView({ block: "start" });
    document.getElementById("report-title").focus({ preventScroll: true });
});


// =========================================================
// 3. The guide and the hint button. The guide is only in the first report, and the hint button comes after it
// 3. ההדרכה של הדיווח הראשון (בבועה של צחי) וכפתור הרמז (מהדיווח השני)
// =========================================================

// Is the guide on, and which step is shown now
// אמת כל עוד ההדרכה פועלת (רק בדיווח הראשון), והשלב הנוכחי של ההדרכה
let isGuideOn = true;
let guideStepIndex = 0;

// Remove the mark from the last step
// הסרת ההדגשה של השלב הקודם
function hideGameGuideStep() {
    reportForm.querySelectorAll(".is-highlighted").forEach(function (area) {
        area.classList.remove("is-highlighted");
    });
}

// Mark the area of the current step
// הדגשת האזור של השלב הנוכחי, כמו בדוגמה של מקטע 3 (מסגרת כתומה ורקע בהיר).
// האזור הוא זה שמסביב לשדות של השלב (שלבים 2 ו-3 – סוגי החריגה והשדות שלהם – נמצאים באותו אזור)
function highlightGuideFields() {
    hideGameGuideStep();
    const firstFieldId = reportMessages.guideSteps[guideStepIndex].fields[0];
    document.getElementById(firstFieldId).closest(".wms-area").classList.add("is-highlighted");
}

// Show the current step: mark its area, and Tzachi explains it
// הצגת השלב הנוכחי: מדגישים את האזור שלו, וצחי אומר את הטקסט שלו בבועה (גם קורא המסך שומע אותו)
function showGameGuideStep() {
    highlightGuideFields();
    tzachiSays(null, reportMessages.guideSteps[guideStepIndex].text);
}

// Is this step done? Step 1: the order was found. Other steps: none of their fields is missing
// האם שלב הושלם? שלב 1 – החיפוש מצא את ההזמנה; שאר השלבים – אף שדה שלהם לא נמצא ברשימת השדות החסרים
function isGuideStepDone(step, missingFields) {
    if (step.fields.includes("report-order")) {
        return isReportOrderFound;
    }
    return !missingFields.some(function (field) {
        return step.fields.includes(field.id);
    });
}

// Move the guide to the first step that is not done yet. It can also go back, if the learner erased something
// ההדרכה מציגה את השלב הראשון שעוד לא הושלם (עד השלב האחרון, "אישור"). כך שלב 3 מדולג כשאין לו שדות
// ("אין חריגה"), וההדרכה חוזרת אחורה אם משהו נמחק. צחי מדבר רק כשהשלב משתנה
function updateGuideStep() {
    if (!isGuideOn) {
        return;
    }
    const lastStepIndex = reportMessages.guideSteps.length - 1;
    const missingFields = getMissingFields();
    let stepIndex = 0;
    while (stepIndex < lastStepIndex && isGuideStepDone(reportMessages.guideSteps[stepIndex], missingFields)) {
        stepIndex = stepIndex + 1;
    }
    if (stepIndex !== guideStepIndex) {
        guideStepIndex = stepIndex;
        showGameGuideStep();
    } else {
        highlightGuideFields();
    }
}

reportForm.addEventListener("change", updateGuideStep);

// The hint button: Tzachi explains the first field that is missing or wrong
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

// Get the list of the fields that are still empty
// השדות שעדיין ריקים: מספר ההזמנה, לפחות סוג חריגה אחד, והשדות המוצגים של הסוגים שסומנו
function getMissingFields() {
    return reportFields.filter(function (field) {
        if (field === reportProblemsGroup) {
            return getCheckedProblems().length === 0;
        }
        return isFieldShown(field) && field.value.trim() === "";
    });
}

// Check the report, and return the result: the status, the fields with a problem and the message.
// It only checks, and does not change anything on the screen
// בדיקת הדיווח בלי לשנות כלום במסך. מחזירה את התוצאה: סטטוס, השדות עם הבעיה, וההודעה.
// סדר הבדיקות: שדות חסרים, ערכים לא תקינים, ואז תשובות שגויות (מספר ההזמנה, סוגי החריגה, הערכים)
function checkReportFields() {
    const label = gameSortedPackages[currentReportIndex].label;
    const problems = gameSortedPackages[currentReportIndex].problems;
    const checkedProblems = getCheckedProblems();

    // 1. Are there empty fields?
    // 1. שדות חסרים
    const missingFields = getMissingFields();
    if (missingFields.length > 0) {
        const names = missingFields.map(function (field) {
            return reportMessages.fieldNames[field.id];
        }).join(", ");
        return { status: "missing", fields: missingFields, message: reportMessages.missing.replace("{fields}", names) };
    }

    // 2. Do the answers make sense? The quantity must be a whole number, and "no exception" cannot come with a problem
    // 2. ערכים לא תקינים: הכמות שהתקבלה (כשמסומן "כמות") חייבת להיות מספר שלם, 0 או יותר;
    //    "אין חריגה" לא יכול לבוא יחד עם חריגה
    const quantity = Number(reportQuantityInput.value);
    if (isFieldShown(reportQuantityInput) && (!Number.isInteger(quantity) || quantity < 0)) {
        return { status: "invalid", fields: [reportQuantityInput], message: reportMessages.invalidQuantity };
    }
    if (checkedProblems.includes("none") && checkedProblems.length > 1) {
        return { status: "invalid", fields: [reportProblemsGroup], message: reportMessages.noneWithProblem };
    }

    // 3. Is it the right order number?
    // 3. מספר ההזמנה: משווים למדבקה של החבילה
    if (normalizeCode(reportOrderInput.value) !== label.orderNumber) {
        return { status: "wrong", fields: [reportOrderInput], message: reportMessages.wrongOrder };
    }

    // 4. Are these the right exception types? Only some of them = partly correct
    // 4. סוגי החריגה: בדיוק הבעיות של החבילה ("אין חריגה" כשאין לה בעיות).
    //    רק סוגים נכונים אבל לא כולם = חלקי
    const expectedProblems = problems.length > 0 ? problems : ["none"];
    const rightChecked = checkedProblems.filter(function (code) {
        return expectedProblems.includes(code);
    }).length;
    const isAllRight = rightChecked === expectedProblems.length && checkedProblems.length === expectedProblems.length;

    if (!isAllRight && rightChecked > 0 && rightChecked === checkedProblems.length) {
        return { status: "partial", fields: [reportProblemsGroup], message: reportMessages.partialProblems };
    }
    if (!isAllRight) {
        return { status: "wrong", fields: [reportProblemsGroup], message: reportMessages.wrongProblems };
    }

    // 5. Are the quantity and the item code the same as on the label? The texts about the product and the damage are free, so any text is OK
    // 5. הערכים של הסוגים שסומנו, בהשוואה למדבקה (מה שהגיע בפועל).
    //    סוג המוצר ותיאור הפגם הם טקסט חופשי, ולכן כל טקסט מתקבל
    if (checkedProblems.includes("quantity") && quantity !== parseInt(label.quantity)) {
        return { status: "wrong", fields: [reportQuantityInput], message: reportMessages.wrongQuantity };
    }
    if (checkedProblems.includes("sku") && normalizeCode(reportSkuInput.value) !== label.sku) {
        return { status: "wrong", fields: [reportSkuInput], message: reportMessages.wrongSku };
    }

    return { status: "correct", fields: [], message: reportMessages.reportDone };
}

// Remove the red frame from all the fields
// הסרת הסימון האדום מכל השדות
function clearInvalidFields() {
    reportFields.forEach(function (field) {
        field.removeAttribute("aria-invalid");
    });
}

// "Confirm report": check the report. If it is right, continue. If not, mark the fields, and Tzachi explains.
// Only wrong and partly correct reports count as mistakes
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

    // The focus cannot move to a group, so it moves to the first checkbox in it
    // קבוצה של תיבות סימון לא יכולה לקבל פוקוס – התיבה הראשונה שלה מקבלת אותו
    const firstField = check.fields[0];
    const focusTarget = firstField === reportProblemsGroup ? firstField.querySelector("input") : firstField;
    focusTarget.focus();
});

// The report is right: stop the guide, and go to the next report or to the end screen
// הדיווח נקלט: עוצרים את ההדרכה (היא הייתה רק לדיווח הראשון),
// ועוברים לדיווח הבא – או למסך הסיום אחרי האחרון
function reportAccepted() {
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
        playSound("correct");
        showEndScreen();
    }
}


// =========================================================
// 5. The end screen and "play again"
// 5. מסך הסיום ו"משחק חוזר"
// =========================================================

// The end screen
// הכרטיס של מסך הסיום
const gameEndCard = document.getElementById("game-end");

// Hide or show Tzachi and the progress (they are hidden on the end screen)
// צחי עם הבועה שלו, וההתקדמות שלידו: מוסתרים במסך הסיום (מחלקה של בוטסטרפ), כדי שיראו רק את הסיכום
function setGameHostHidden(isHidden) {
    gameHostColumn.classList.toggle("d-none", isHidden);
    gameProgressColumn.classList.toggle("d-none", isHidden);
}

// Show the end screen with the results. The focus moves to it, so screen readers read it
// מסתירים את שלב הדיווח (ואת תגית הערמה שלו) ומציגים את סיכום המשמרת. הפוקוס עובר לסיכום, כדי שקורא המסך יקריא אותו
function showEndScreen() {
    reportStage.hidden = true;
    reportSortedTag.hidden = true;
    showGameProgress(0, 0, "");
    setGameHostHidden(true);

    document.getElementById("stat-packages").textContent = gamePackages.length;
    document.getElementById("stat-problems").textContent = gameFirstTryProblems;
    document.getElementById("stat-reports").textContent = currentReportIndex;
    document.getElementById("stat-mistakes").textContent = gameMistakes;

    gameEndCard.hidden = false;
    gameEndCard.focus({ preventScroll: phoneScreen.matches });
    scrollToGameTop();
}

// "Play again": bring back the guide, and start the sorting from the beginning
// "משחק חוזר": מאפסים את שלב הדיווח (כולל ההדרכה מחדש) ואת הרוחב של שלב המיון,
// ומתחילים את שלב המיון מההתחלה (קובץ המשחק). הפוקוס עובר לכפתור הפתיחה של הקרטון הראשון
document.getElementById("game-replay").addEventListener("click", function () {
    gameEndCard.hidden = true;
    isGuideOn = true;
    reportHintButton.hidden = true;
    setReportLayout(false);
    setGameHostHidden(false);
    startSorting();
    gameOpenButton.focus({ preventScroll: phoneScreen.matches });
    scrollToGameTop();
});
