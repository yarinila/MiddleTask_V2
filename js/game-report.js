// The game (section 4), stage 2: the learner reports the packages in the warehouse system, and then sees the end screen.
// The report has the same 4 steps as the example in section 3. The texts come from game-data.js, and the results from game.js.
// Parts: 1. The fields and the search  2. Showing the current report  3. The guide and the hint button  4. Checking the report
// 5. The end screen and "play again"


// =========================================================
// 1. The fields and the search
// =========================================================

// The places on the page that this file uses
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
const gameHostColumn = document.getElementById("game-host-column");
const gameProgressColumn = document.getElementById("game-progress-column");

// All the fields of the report, from top to bottom
const reportFields = [reportOrderInput, reportProblemsGroup, reportQuantityInput, reportSkuInput,
    reportProductInput, reportDamageInput];

// Clean a code that was typed: no spaces at the sides, and capital letters.
// This way "po-2026-2001 " is the same as "PO-2026-2001"
function normalizeCode(text) {
    return text.trim().toUpperCase();
}

// Was the order found?
let isReportOrderFound = false;

// Show the order details in the table, or "—" when there is no order
function showOrderDetails(order) {
    document.getElementById("report-order-sku").textContent = order === undefined ? "—" : order.sku;
    document.getElementById("report-order-product").textContent = order === undefined ? "—" : order.product;
    document.getElementById("report-order-quantity").textContent = order === undefined ? "—" : order.quantity;
}

// Search for the order number that was typed, and show its details. If it is not found, Tzachi explains why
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
function getCheckedProblems() {
    const checkedProblems = [];
    document.querySelectorAll('input[name="report-problem"]:checked').forEach(function (checkbox) {
        checkedProblems.push(checkbox.value);
    });
    return checkedProblems;
}

// Show only the fields of the types that were chosen
function showExceptionFields() {
    const checkedProblems = getCheckedProblems();
    reportExceptionRows.forEach(function (row) {
        row.classList.toggle("invisible", !checkedProblems.includes(row.dataset.exception));
    });
}

reportProblemsGroup.addEventListener("change", showExceptionFields);

// Is this field shown now? Hidden fields are not checked
function isFieldShown(field) {
    return field.closest(".invisible") === null;
}


// =========================================================
// 2. Showing the current report
// =========================================================

// The place of the current report in the list. It is also the number of reports that were finished
let currentReportIndex = 0;

// Show the current report: the progress, the pile tag, the label and an empty form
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
const FIELD_NAME_SPACE = 36;

// Is the phone keyboard open? If so, the part of the page that we can see is much lower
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
function setTyping(isTyping) {
    if (gameLayout.classList.contains("is-typing") !== isTyping) {
        gameLayout.classList.toggle("is-typing", isTyping);
        showFieldUnderLabel();
    }
}

// true at the end = these run first, so Tzachi is already back when he gives feedback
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
function setReportLayout(isReport) {
    gameHostColumn.classList.toggle("col-xl-8", isReport);
    gameProgressColumn.classList.toggle("col-xl-4", isReport);
}

// Put the pile tag in its place: under the progress, or on a phone next to the carton button.
// Checked again when the size of the screen changes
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
// =========================================================

// Is the guide on, and which step is shown now
let isGuideOn = true;
let guideStepIndex = 0;

// Remove the mark from the last step
function hideGameGuideStep() {
    reportForm.querySelectorAll(".is-highlighted").forEach(function (area) {
        area.classList.remove("is-highlighted");
    });
}

// Mark the area of the current step
function highlightGuideFields() {
    hideGameGuideStep();
    const firstFieldId = reportMessages.guideSteps[guideStepIndex].fields[0];
    document.getElementById(firstFieldId).closest(".wms-area").classList.add("is-highlighted");
}

// Show the current step: mark its area, and Tzachi explains it
function showGameGuideStep() {
    highlightGuideFields();
    tzachiSays(null, reportMessages.guideSteps[guideStepIndex].text);
}

// Is this step done? Step 1: the order was found. Other steps: none of their fields is missing
function isGuideStepDone(step, missingFields) {
    if (step.fields.includes("report-order")) {
        return isReportOrderFound;
    }
    return !missingFields.some(function (field) {
        return step.fields.includes(field.id);
    });
}

// Move the guide to the first step that is not done yet. It can also go back, if the learner erased something.
// A step without fields to fill in ("no exception") is skipped. Tzachi speaks only when the step changes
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
// =========================================================

// Get the list of the fields that are still empty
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
function checkReportFields() {
    const label = gameSortedPackages[currentReportIndex].label;
    const problems = gameSortedPackages[currentReportIndex].problems;
    const checkedProblems = getCheckedProblems();

    // 1. Are there empty fields?
    const missingFields = getMissingFields();
    if (missingFields.length > 0) {
        const names = missingFields.map(function (field) {
            return reportMessages.fieldNames[field.id];
        }).join(", ");
        return { status: "missing", fields: missingFields, message: reportMessages.missing.replace("{fields}", names) };
    }

    // 2. Do the answers make sense? The quantity must be a whole number, and "no exception" cannot come with a problem
    const quantity = Number(reportQuantityInput.value);
    if (isFieldShown(reportQuantityInput) && (!Number.isInteger(quantity) || quantity < 0)) {
        return { status: "invalid", fields: [reportQuantityInput], message: reportMessages.invalidQuantity };
    }
    if (checkedProblems.includes("none") && checkedProblems.length > 1) {
        return { status: "invalid", fields: [reportProblemsGroup], message: reportMessages.noneWithProblem };
    }

    // 3. Is it the right order number?
    if (normalizeCode(reportOrderInput.value) !== label.orderNumber) {
        return { status: "wrong", fields: [reportOrderInput], message: reportMessages.wrongOrder };
    }

    // 4. Are these the right exception types? Only some of them = partly correct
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
    if (checkedProblems.includes("quantity") && quantity !== parseInt(label.quantity)) {
        return { status: "wrong", fields: [reportQuantityInput], message: reportMessages.wrongQuantity };
    }
    if (checkedProblems.includes("sku") && normalizeCode(reportSkuInput.value) !== label.sku) {
        return { status: "wrong", fields: [reportSkuInput], message: reportMessages.wrongSku };
    }

    return { status: "correct", fields: [], message: reportMessages.reportDone };
}

// Remove the red frame from all the fields
function clearInvalidFields() {
    reportFields.forEach(function (field) {
        field.removeAttribute("aria-invalid");
    });
}

// "Confirm report": check the report. If it is right, continue. If not, mark the fields, and Tzachi explains.
// Only wrong and partly correct reports count as mistakes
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
    const firstField = check.fields[0];
    const focusTarget = firstField === reportProblemsGroup ? firstField.querySelector("input") : firstField;
    focusTarget.focus();
});

// The report is right: stop the guide, and go to the next report or to the end screen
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
// =========================================================

// The end screen
const gameEndCard = document.getElementById("game-end");

// Hide or show Tzachi and the progress (they are hidden on the end screen)
function setGameHostHidden(isHidden) {
    gameHostColumn.classList.toggle("d-none", isHidden);
    gameProgressColumn.classList.toggle("d-none", isHidden);
}

// Show the end screen with the results. The focus moves to it, so screen readers read it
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
