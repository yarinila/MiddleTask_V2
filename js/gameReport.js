// The game (section 4), stage 2 – reporting the sorted packages in the warehouse system (a WMS simulation), and the end screen.
// The report has the same 4 steps as the sample of section 3: order number + search, the order details, the exception type and its fields, confirm.
// It uses the results that game.js saved (gameSortedPackages, gameMistakes, gameFirstTryProblems) and Tzachi (tzachiSays),
// and the texts from gameData.js (reportMessages).
// Part 1: the fields, the search and the exception types. Part 2: showing the current report. Part 3: the guide of the first report
// and the hint button. Part 4: checking the report. Part 5: the end screen and "play again".
// המשחק (מקטע 4), שלב 2 – דיווח על החבילות שמוינו במערכת המחסן (הדמיה), ומסך הסיום.
// לדיווח יש אותם 4 שלבים כמו הדוגמה של מקטע 3: מספר הזמנה וחיפוש, פרטי ההזמנה, סוג החריגה והשדות שלו, אישור.
// הוא משתמש בתוצאות שקובץ המשחק שמר ובצחי, ובטקסטים מקובץ נתוני המשחק.
// חלק 1: השדות, החיפוש וסוגי החריגה. חלק 2: הצגת הדיווח הנוכחי. חלק 3: ההדרכה של הדיווח הראשון
// וכפתור הרמז. חלק 4: בדיקת הדיווח. חלק 5: מסך הסיום ו"משחק חוזר".


// =========================================================
// 1. The fields, the search and the exception types
// 1. השדות, החיפוש וסוגי החריגה
// =========================================================

// The places in the HTML that this file uses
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

// The 6 report fields, in the order of the screen
// 6 שדות הדיווח, לפי הסדר במסך
const reportFields = [reportOrderInput, reportProblemsGroup, reportQuantityInput, reportSkuInput,
    reportProductInput, reportDamageInput];

// A typed code (order number or item code) without spaces at the sides and in capital letters, so "po-2026-2001 " = "PO-2026-2001"
// קוד שהוקלד (מספר הזמנה או מק"ט) בלי רווחים בצדדים ובאותיות גדולות, כך שאותיות קטנות ורווחים לא משנים
function normalizeCode(text) {
    return text.trim().toUpperCase();
}

// true after the search found an order (step 1 of the guide is done)
// אמת אחרי שהחיפוש מצא הזמנה (שלב 1 של ההדרכה הושלם)
let isReportOrderFound = false;

// Show the details of an order in the table (item code, product type, ordered quantity), or "—" when there is no order
// הצגת הפרטים של הזמנה בטבלה (מק"ט, סוג המוצר, הכמות שהוזמנה), או קו כשאין הזמנה
function showOrderDetails(order) {
    document.getElementById("report-order-sku").textContent = order === undefined ? "—" : order.sku;
    document.getElementById("report-order-product").textContent = order === undefined ? "—" : order.product;
    document.getElementById("report-order-quantity").textContent = order === undefined ? "—" : order.quantity;
}

// "Search": find the open order with the typed number and show its details in the table (or explain why not)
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

// Enter never sends the report (only the "confirm report" button does): in the order number field it searches,
// on an exception type check box it does nothing, and in the other fields it only leaves the field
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

// The codes of the marked exception types (for example ["quantity", "sku"])
// הקודים של סוגי החריגה שסומנו (למשל כמות ומק"ט)
function getCheckedProblems() {
    const checkedProblems = [];
    document.querySelectorAll('input[name="report-problem"]:checked').forEach(function (checkbox) {
        checkedProblems.push(checkbox.value);
    });
    return checkedProblems;
}

// Show the fields of every marked type, and make the others invisible (they keep their place, so the screen does not jump)
// מציגים את השדות של כל סוג שסומן, ואת השאר הופכים לבלתי נראים (הם שומרים על המקום שלהם, כדי שהמסך לא יקפוץ)
function showExceptionFields() {
    const checkedProblems = getCheckedProblems();
    reportExceptionRows.forEach(function (row) {
        row.classList.toggle("invisible", !checkedProblems.includes(row.dataset.exception));
    });
}

reportProblemsGroup.addEventListener("change", showExceptionFields);

// true when a field is shown (its type is marked). Invisible fields are not checked
// אמת כששדה מוצג (הסוג שלו סומן). שדות בלתי נראים לא נבדקים
function isFieldShown(field) {
    return field.closest(".invisible") === null;
}

// The order numbers that were already reported (their count is shown on the end screen)
// מספרי ההזמנה שכבר דווחו (הכמות שלהם מוצגת במסך הסיום)
const reportedOrders = [];


// =========================================================
// 2. Showing the current report
// 2. הצגת הדיווח הנוכחי
// =========================================================

// The place of the current report in the sorted packages list
// המקום של הדיווח הנוכחי ברשימת החבילות שמוינו
let currentReportIndex = 0;

// Show the package to report: the progress circles, its pile, its shipping label, an empty form, and the guide (only in the first report)
// הצגת המשלוח לדיווח: עיגולי ההתקדמות, הערמה שלו, מדבקת המשלוח שלו, טופס ריק, וההדרכה (רק בדיווח הראשון)
function showReport() {
    const gamePackage = gameSortedPackages[currentReportIndex];
    const pileName = gamePackage.problems.length > 0 ? "problem" : "ok";

    const counterText = reportMessages.counter
        .replace("{current}", currentReportIndex + 1)
        .replace("{total}", gameSortedPackages.length);
    showGameProgress(currentReportIndex + 1, gameSortedPackages.length, counterText);
    reportSortedTag.dataset.pile = pileName;
    reportSortedTag.textContent = reportMessages.sortedTo
        .replace("{pile}", reportMessages.pileNames[pileName]);
    document.getElementById("report-package").innerHTML = buildPackageLabel(gamePackage.label);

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

// Phone only (when the label floats, see the CSS): a field must not hide under the floating label.
// When the field in focus is hidden under it, or when the phone keyboard is open and the learner types,
// the page scrolls so the field is right under the label
// רק בטלפון (כשהמדבקה מרחפת, לפי העיצוב): אסור ששדה יסתתר מתחת למדבקה המרחפת.
// כשהשדה שבפוקוס מוסתר מתחתיה, או כשהמקלדת של הטלפון פתוחה ומקלידים,
// הדף נגלל כך שהשדה נמצא בדיוק מתחת למדבקה
const gameLayout = document.querySelector(".game-layout");
const reportLabel = document.getElementById("report-package");
const FIELD_NAME_SPACE = 36;

// The keyboard is open when the visible part of the screen is much lower than the page area (and the page is not zoomed)
// המקלדת פתוחה כשהחלק הגלוי של המסך נמוך בהרבה מאזור הדף (והדף לא מוגדל)
function isKeyboardOpen() {
    return window.visualViewport.scale === 1
        && window.visualViewport.height < document.documentElement.clientHeight * 0.75;
}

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

// Phone only: while the learner types, Tzachi stops floating and the label moves up to the menu (is-typing, see the CSS),
// because Tzachi, the label and the keyboard together leave no room for the field. He comes back with his feedback
// when a button or a check box is pressed, when Enter is pressed, and when the keyboard closes
// רק בטלפון: בזמן ההקלדה צחי מפסיק לרחף והמדבקה עולה עד התפריט (לפי העיצוב),
// כי צחי, המדבקה והמקלדת יחד לא משאירים מקום לשדה. הוא חוזר עם המשוב שלו
// כשלוחצים על כפתור, על תיבת סימון או על אנטר, וכשהמקלדת נסגרת
function setTyping(isTyping) {
    if (gameLayout.classList.contains("is-typing") !== isTyping) {
        gameLayout.classList.toggle("is-typing", isTyping);
        showFieldUnderLabel();
    }
}

// These run before the other actions of the form (capture), so Tzachi is already back when his feedback is shown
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

// The widths above the stage (Bootstrap grid): in the sorting stage Tzachi is as wide as the station and the progress is above the purchase order;
// in the report stage Tzachi is as wide as the system screen and the progress is above the label (from 1200 pixels the report columns are 8 and 4)
// הרוחב של מה שמעל השלב (רשת של בוטסטרפ): בשלב המיון צחי ברוחב של העמדה וההתקדמות מעל הזמנת הרכש;
// בשלב הדיווח צחי ברוחב של מסך המערכת וההתקדמות מעל המדבקה (מ־1200 פיקסלים העמודות של הדיווח הן 8 ו־4)
function setReportLayout(isReport) {
    const hostColumn = document.getElementById("game-host-column");
    const progressColumn = document.getElementById("game-progress-column");
    hostColumn.classList.toggle("col-xl-8", isReport);
    progressColumn.classList.toggle("col-xl-4", isReport);
}

// The place of the pile tag: under the progress strip, and on a phone in the row of the "view the carton" button (before it),
// so the form starts higher on the screen. It is checked when the page loads and when the screen changes its size (a turned phone)
// המקום של תגית הערמה: מתחת לפס ההתקדמות, ובטלפון בשורה של הכפתור "צפייה בקרטון" (לפניו),
// כדי שהטופס יתחיל גבוה יותר במסך. נבדק כשהדף נטען וכשגודל המסך משתנה (טלפון שסובבו)
function placeSortedTag() {
    if (phoneScreen.matches) {
        document.getElementById("report-carton-row").prepend(reportSortedTag);
    } else {
        document.getElementById("game-progress-column").append(reportSortedTag);
    }
}

placeSortedTag();
phoneScreen.addEventListener("change", placeSortedTag);

// "View the carton": the carton of the reported package in a window (Bootstrap modal), to check again what was wrong with it.
// The inspection station of the sorting (hidden in this stage) moves into the window with a new closed carton of the package (game.js),
// so it turns exactly like in the sorting; when the window closes the station goes back to its place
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

// The button between the stages: show the report stage and the first report. The pile tag is shown too
// (the sound button in the strip is the same button as in the sorting, so the sounds stay on or off). The page scrolls to the top of the game (Tzachi and the progress),
// and the focus moves to the system title without scrolling again (so the page does not jump down past the label on a phone)
// הכפתור שבין השלבים: מציגים את שלב הדיווח ואת הדיווח הראשון. גם תגית הערמה מוצגת
// (כפתור הצליל שבפס הוא אותו כפתור כמו במיון, ולכן הצלילים נשארים פועלים או כבויים). הדף נגלל לראש המשחק (צחי וההתקדמות),
// והפוקוס עובר לכותרת המערכת בלי לגלול שוב (כדי שבטלפון הדף לא יקפוץ למטה אחרי המדבקה)
document.getElementById("game-to-report").addEventListener("click", function () {
    document.getElementById("game-transition").hidden = true;
    reportStage.hidden = false;
    reportSortedTag.hidden = false;
    setReportLayout(true);
    currentReportIndex = 0;
    showReport();
    gameLayout.scrollIntoView({ block: "start" });
    document.getElementById("report-title").focus({ preventScroll: true });
});


// =========================================================
// 3. The guide of the first report (in Tzachi's bubble) and the hint button (from the second report)
// 3. ההדרכה של הדיווח הראשון (בבועה של צחי) וכפתור הרמז (מהדיווח השני)
// =========================================================

// true while the guide is on (only in the first report), and the current step of the guide
// אמת כל עוד ההדרכה פועלת (רק בדיווח הראשון), והשלב הנוכחי של ההדרכה
let isGuideOn = true;
let guideStepIndex = 0;

// Remove the highlight of the last step
// הסרת ההדגשה של השלב הקודם
function hideGameGuideStep() {
    reportForm.querySelectorAll(".is-highlighted").forEach(function (area) {
        area.classList.remove("is-highlighted");
    });
}

// Highlight the area of the current step, like in the sample of section 3 (orange frame and a light background).
// The area is the one around the step's fields (steps 2 and 3 – the exception types and their fields – are in the same area)
// הדגשת האזור של השלב הנוכחי, כמו בדוגמה של מקטע 3 (מסגרת כתומה ורקע בהיר).
// האזור הוא זה שמסביב לשדות של השלב (שלבים 2 ו-3 – סוגי החריגה והשדות שלהם – נמצאים באותו אזור)
function highlightGuideFields() {
    hideGameGuideStep();
    const firstFieldId = reportMessages.guideSteps[guideStepIndex].fields[0];
    document.getElementById(firstFieldId).closest(".wms-area").classList.add("is-highlighted");
}

// Show the current step: highlight its area, and Tzachi says its text in his bubble (screen readers hear it too)
// הצגת השלב הנוכחי: מדגישים את האזור שלו, וצחי אומר את הטקסט שלו בבועה (גם קורא המסך שומע אותו)
function showGameGuideStep() {
    highlightGuideFields();
    tzachiSays(null, reportMessages.guideSteps[guideStepIndex].text);
}

// Is a step done? Step 1 – the search found the order; the other steps – none of their shown fields is missing
// האם שלב הושלם? שלב 1 – החיפוש מצא את ההזמנה; שאר השלבים – אף שדה מוצג שלהם לא חסר
function isGuideStepDone(step) {
    if (step.fields.includes("report-order")) {
        return isReportOrderFound;
    }
    const missingIds = getMissingFields().map(function (field) {
        return field.id;
    });
    return step.fields.every(function (fieldId) {
        return !missingIds.includes(fieldId);
    });
}

// The guide shows the first step that is not done yet (up to the last step, "confirm"). So step 3 is skipped when it has no fields
// ("no exception"), and the guide goes back if something was erased. Tzachi speaks only when the step changes
// ההדרכה מציגה את השלב הראשון שעוד לא הושלם (עד השלב האחרון, "אישור"). כך שלב 3 מדולג כשאין לו שדות
// ("אין חריגה"), וההדרכה חוזרת אחורה אם משהו נמחק. צחי מדבר רק כשהשלב משתנה
function updateGuideStep() {
    if (!isGuideOn) {
        return;
    }
    const lastStepIndex = reportMessages.guideSteps.length - 1;
    let stepIndex = 0;
    while (stepIndex < lastStepIndex && isGuideStepDone(reportMessages.guideSteps[stepIndex])) {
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

// The fields that are still empty: the order number, at least one exception type, and the shown fields of the marked types
// השדות שעדיין ריקים: מספר ההזמנה, לפחות סוג חריגה אחד, והשדות המוצגים של הסוגים שסומנו
function getMissingFields() {
    return reportFields.filter(function (field) {
        if (field === reportProblemsGroup) {
            return getCheckedProblems().length === 0;
        }
        return isFieldShown(field) && field.value.trim() === "";
    });
}

// Check the report without changing anything on the screen. Returns the result: status, the fields with a problem, and the message.
// The order of the checks: missing fields, invalid values, and then wrong answers (the order number, the exception types, the values)
// בדיקת הדיווח בלי לשנות כלום במסך. מחזירה את התוצאה: סטטוס, השדות עם הבעיה, וההודעה.
// סדר הבדיקות: שדות חסרים, ערכים לא תקינים, ואז תשובות שגויות (מספר ההזמנה, סוגי החריגה, הערכים)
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

    // 2. Invalid values: the received quantity (when "quantity" is marked) must be a whole number, 0 or more;
    //    "no exception" cannot come with a problem
    // 2. ערכים לא תקינים: הכמות שהתקבלה (כשמסומן "כמות") חייבת להיות מספר שלם, 0 או יותר;
    //    "אין חריגה" לא יכול לבוא יחד עם חריגה
    const quantity = Number(reportQuantityInput.value);
    if (isFieldShown(reportQuantityInput) && (!Number.isInteger(quantity) || quantity < 0)) {
        return { status: "invalid", fields: [reportQuantityInput], message: reportMessages.invalidQuantity };
    }
    if (checkedProblems.includes("none") && checkedProblems.length > 1) {
        return { status: "invalid", fields: [reportProblemsGroup], message: reportMessages.noneWithProblem };
    }

    // 3. The order number: compared with the label of the package
    // 3. מספר ההזמנה: משווים למדבקה של החבילה
    if (normalizeCode(reportOrderInput.value) !== label.orderNumber) {
        return { status: "wrong", fields: [reportOrderInput], message: reportMessages.wrongOrder };
    }

    // 4. The exception types: exactly the problems of the package ("none" when it has no problems).
    //    Only right types but not all of them = partial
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

    // 5. The values of the marked types, compared with the label (what really arrived).
    //    The product type and the damage description are free text, so any text is OK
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
        playSound("correct");
        showEndScreen();
    }
}


// =========================================================
// 5. The end screen and "play again"
// 5. מסך הסיום ו"משחק חוזר"
// =========================================================

// The card of the end screen
// הכרטיס של מסך הסיום
const gameEndCard = document.getElementById("game-end");

// Tzachi with his bubble, and the progress next to him: hidden on the end screen (Bootstrap d-none), so only the summary is seen
// צחי עם הבועה שלו, וההתקדמות שלידו: מוסתרים במסך הסיום (מחלקה של בוטסטרפ), כדי שיראו רק את הסיכום
function setGameHostHidden(isHidden) {
    document.getElementById("game-host-column").classList.toggle("d-none", isHidden);
    document.getElementById("game-progress-column").classList.toggle("d-none", isHidden);
}

// Hide the report stage (and its pile tag) and show the summary of the shift. The focus moves to the summary, so screen readers read it
// מסתירים את שלב הדיווח (ואת תגית הערמה שלו) ומציגים את סיכום המשמרת. הפוקוס עובר לסיכום, כדי שקורא המסך יקריא אותו
function showEndScreen() {
    reportStage.hidden = true;
    reportSortedTag.hidden = true;
    showGameProgress(0, 0, "");
    setGameHostHidden(true);

    document.getElementById("stat-packages").textContent = gamePackages.length;
    document.getElementById("stat-problems").textContent = gameFirstTryProblems;
    document.getElementById("stat-reports").textContent = reportedOrders.length;
    document.getElementById("stat-mistakes").textContent = gameMistakes;

    gameEndCard.hidden = false;
    gameEndCard.focus({ preventScroll: phoneScreen.matches });
    scrollToGameTop();
}

// "Play again": reset the report stage (with the guide again) and the widths of the sorting stage,
// and start the sorting stage from the beginning (game.js). The focus moves to the open button of the first carton
// "משחק חוזר": מאפסים את שלב הדיווח (כולל ההדרכה מחדש) ואת הרוחב של שלב המיון,
// ומתחילים את שלב המיון מההתחלה (קובץ המשחק). הפוקוס עובר לכפתור הפתיחה של הקרטון הראשון
document.getElementById("game-replay").addEventListener("click", function () {
    gameEndCard.hidden = true;
    reportedOrders.length = 0;
    currentReportIndex = 0;
    isGuideOn = true;
    reportHintButton.hidden = true;
    setReportLayout(false);
    setGameHostHidden(false);
    startSorting();
    document.getElementById("game-open-button").focus({ preventScroll: phoneScreen.matches });
    scrollToGameTop();
});
