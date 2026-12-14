// The code of the menu, the label, the guide and the videos. It has 4 parts:
// 1. The menu on a phone
// 2. The explanations of the label (section 1)
// 3. The guide in the example warehouse system (section 3)
// 4. The videos (sections 1 and 2)


// =========================================================
// 1. The menu on a phone
// =========================================================

// The menu that opens and closes on a phone, and the links in it
const navLinksContainer = document.getElementById("nav-links");

const navLinks = navLinksContainer.querySelectorAll(".nav-link");

// After a click on a link, close the menu if it is open
navLinks.forEach(function (link) {

    link.addEventListener("click", function () {

        if (navLinksContainer.classList.contains("show")) {

            bootstrap.Collapse.getOrCreateInstance(navLinksContainer).hide();
        }
    });
});


// =========================================================
// 2. The explanations of the label
//    Small screens: all of them are open. Very wide screens: all closed, and they open from the numbers
// =========================================================

// Is the screen smaller than 1200 pixels? The CSS changes the label at the same size
const smallScreenQuery = window.matchMedia("(max-width: 1199.98px)");

// The 8 explanations
const explanationBoxes = document.querySelectorAll(".label-explanations .collapse");

// Open or close all the explanations, by the size of the screen
function updateExplanationsForScreen() {

    explanationBoxes.forEach(function (explanationBox) {

        // The Bootstrap tool that opens and closes this explanation
        const boxCollapse = bootstrap.Collapse.getOrCreateInstance(explanationBox, { toggle: false });

        if (smallScreenQuery.matches) {
            boxCollapse.show();
        } else {
            boxCollapse.hide();
        }
    });
}

// Run once when the page loads
updateExplanationsForScreen();

// Run again when the size of the screen changes
smallScreenQuery.addEventListener("change", updateExplanationsForScreen);


// =========================================================
// 3. The guide in the example warehouse system
//    One function (showGuideStep) updates the whole screen. The buttons only change the step number and call it
// =========================================================

// The texts come from js/guide-data.js

// The current step, and what the learner already did: searched, chose exception types, confirmed the report
let currentStep = 1;
let isOrderFound = false;
const checkedExceptionTypes = [];
let isReportConfirmed = false;

// The parts of the page that change between the steps

// The progress
const guideProgress = document.getElementById("guide-progress");

// The 4 circles of the guide
const guideDots = guideProgress.querySelectorAll(".guide-dot");

// The title and the text in the bubble
const guideBubbleTitle = document.getElementById("guide-bubble-title");
const guideBubbleText = document.getElementById("guide-bubble-text");

// What the learner presses in each step, and what appears after it
const wmsSearchButton = document.getElementById("wms-search");
const wmsExceptionRadios = document.querySelectorAll('input[name="wms-exception"]');
const wmsExceptionDetails = document.querySelectorAll("#how-to-report [data-exception]");
const wmsConfirmButton = document.getElementById("wms-confirm");
const wmsConfirmation = document.getElementById("wms-confirmation");

// The "previous" and "next" buttons
const guidePrevButton = document.getElementById("guide-prev");
const guideNextButton = document.getElementById("guide-next");

// What appears at the end of the guide: the button to the game and the finish message
const goToGameButton = document.getElementById("go-to-game");
const guideFinishMessage = document.getElementById("guide-finish-message");

// The parts of the example screen that can be marked
const guideAreas = document.querySelectorAll(".wms-screen [data-step]");

// Is "next" locked? Step 1: until the search. Step 3: until all the exception types were chosen
function isNextLocked() {
    if (currentStep === 1) {
        return !isOrderFound;
    }
    if (currentStep === 3) {
        return checkedExceptionTypes.length < wmsExceptionRadios.length;
    }
    return false;
}

// Show the current step: update everything on the screen
function showGuideStep() {

    // The texts of the current step (the list starts from 0, so step 1 is in place 0)
    const stepData = guideSteps[currentStep - 1];

    // Fill the circles up to the current step. Screen readers hear a sentence instead, like "step 2 of 4"
    guideDots.forEach(function (dot, dotIndex) {
        dot.classList.toggle("is-done", dotIndex < currentStep);
        dot.classList.toggle("is-current", dotIndex === currentStep - 1);
    });
    guideProgress.setAttribute("aria-valuenow", currentStep);
    guideProgress.setAttribute("aria-valuetext", "שלב " + currentStep + " מתוך " + guideSteps.length);

    // Write the title and the text in the bubble
    guideBubbleTitle.textContent = "שלב " + currentStep + ": " + stepData.title;
    guideBubbleText.textContent = stepData.text;

    // If the step has an instruction, add it after the text
    if (stepData.instruction) {
        const instruction = document.createElement("strong");
        instruction.textContent = stepData.instruction;
        guideBubbleText.append(" ", instruction);
    }

    // Mark only the part of the current step
    guideAreas.forEach(function (area) {
        area.classList.toggle("is-highlighted", area.dataset.step === String(currentStep));
    });

    // Step 3 always starts clean, without a chosen type. The types that were already chosen are remembered, so "next" stays open
    if (currentStep === 3) {
        wmsExceptionRadios.forEach(function (radio) {
            radio.checked = false;
        });
        wmsExceptionDetails.forEach(function (details) {
            details.classList.add("invisible");
        });
    }

    // Each part of the screen works only in its own step
    wmsSearchButton.disabled = currentStep !== 1;
    wmsExceptionRadios.forEach(function (radio) {
        radio.disabled = currentStep !== 3;
    });
    wmsConfirmButton.disabled = currentStep !== 4;

    // Lock "previous" in the first step, and "next" until the step is done
    guidePrevButton.disabled = currentStep === 1;
    guideNextButton.disabled = isNextLocked();

    // Last step: "next" is hidden. After "confirm report", the finish message and the button to the game appear
    const isLastStep = currentStep === guideSteps.length;
    guideNextButton.hidden = isLastStep;
    wmsConfirmation.hidden = !isReportConfirmed;
    goToGameButton.hidden = !(isLastStep && isReportConfirmed);
    guideFinishMessage.hidden = !(isLastStep && isReportConfirmed);
}

// Write the order details in the table. They are seen only after the search
document.getElementById("wms-order-sku").textContent = guideOrder.sku;
document.getElementById("wms-order-product").textContent = guideOrder.product;
document.getElementById("wms-order-quantity").textContent = guideOrder.quantity;

// "Search": show the order details and go to step 2.
// The search button gets locked, so the focus moves to "next". preventScroll = the page does not jump
wmsSearchButton.addEventListener("click", function () {
    document.querySelectorAll(".wms-order-value").forEach(function (value) {
        value.classList.remove("invisible");
    });
    isOrderFound = true;
    currentStep = 2;
    showGuideStep();
    guideNextButton.focus({ preventScroll: true });
});

// Choosing an exception type: show its fields and its explanation.
// After all the types were chosen, "next" opens
wmsExceptionRadios.forEach(function (radio) {
    radio.addEventListener("change", function () {
        wmsExceptionDetails.forEach(function (details) {
            details.classList.toggle("invisible", details.dataset.exception !== radio.value);
        });
        guideBubbleText.textContent = guideExceptionTexts[radio.value];

        if (!checkedExceptionTypes.includes(radio.value)) {
            checkedExceptionTypes.push(radio.value);
        }
        guideNextButton.disabled = isNextLocked();
    });
});

// "Confirm report": show the messages and the button to the game, and move the focus to it
wmsConfirmButton.addEventListener("click", function () {
    isReportConfirmed = true;
    showGuideStep();
    goToGameButton.focus({ preventScroll: true });
});

// "Next": go one step forward. The focus moves to what the learner has to press in the new step
guideNextButton.addEventListener("click", function () {
    currentStep = currentStep + 1;
    showGuideStep();

    if (currentStep === guideSteps.length) {
        wmsConfirmButton.focus();
    } else if (guideNextButton.disabled) {
        wmsExceptionRadios[0].focus();
    }
});

// "Previous": go one step back. In the first step the button gets locked, so the focus moves to another button
guidePrevButton.addEventListener("click", function () {
    currentStep = currentStep - 1;
    showGuideStep();

    if (currentStep === 1) {
        if (guideNextButton.disabled) {
            wmsSearchButton.focus();
        } else {
            guideNextButton.focus();
        }
    }
});

// "Let's go to the game": scroll to the game
goToGameButton.addEventListener("click", function () {
    document.getElementById("game").scrollIntoView();
});

// Show the first step when the page loads
showGuideStep();

// When half of the section is on the screen, start the movement of the search button (the CSS does it). Only once
const guideSection = document.getElementById("how-to-report");
const guideSectionObserver = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) {
        guideSection.classList.add("is-in-view");
        guideSectionObserver.disconnect();
    }
}, { threshold: 0.5 });
guideSectionObserver.observe(guideSection);


// =========================================================
// 4. The videos
// =========================================================

// This runs when the size of a player changes. A hidden player has no width.
// Hidden: stop the video, so it does not play without being seen. This can happen when the phone is turned or when the video window closes.
// Shown: load the basic information, so a click on the picture plays the video. This way hidden videos are never loaded.
// webkitDisplayingFullscreen = an iPhone in full screen. There the video is still being watched, so we do not stop it
const videoObserver = new ResizeObserver(function (entries) {
    entries.forEach(function (entry) {
        const video = entry.target;
        if (entry.contentRect.width > 0) {
            video.preload = "metadata";
        } else if (!video.webkitDisplayingFullscreen) {
            video.pause();
        }
    });
});
document.querySelectorAll(".guide-video").forEach(function (video) {
    videoObserver.observe(video);
});
