// The code of the menu, the label, the guide and the videos. It has 4 parts:
// 1. The menu on a phone
// 2. The explanations of the label (section 1)
// 3. The guide in the example warehouse system (section 3)
// 4. The videos (sections 1 and 2)
// בקובץ הזה 4 חלקים:
// 1. סגירת התפריט במובייל אחרי לחיצה על קישור
// 2. ההסברים של המדבקה: כולם פתוחים במסך קטן, וסגורים במסך גדול
// 3. הסיור המודרך במערכת המחסן לדוגמה (מקטע 3)
// 4. הסרטונים: נגן מוסתר נעצר ולא נטען (מקטעים 1 ו-2)


// =========================================================
// 1. The menu on a phone
// 1. סגירת התפריט במובייל אחרי לחיצה על קישור
// =========================================================

// The menu that opens and closes on a phone, and the links in it
// שומרים במשתנה את התפריט (החלק שנפתח ונסגר במובייל) – מוצאים את הדיב הראשי שעוטף את הקישורים
const navLinksContainer = document.getElementById("nav-links");

const navLinks = navLinksContainer.querySelectorAll(".nav-link");

// After a click on a link, close the menu if it is open
// עוברים על הקישורים אחד אחד: לכל קישור מפעילים פונקציה שמקבלת כפרמטר את הקישור
navLinks.forEach(function (link) {

    link.addEventListener("click", function () {

        if (navLinksContainer.classList.contains("show")) {

            bootstrap.Collapse.getOrCreateInstance(navLinksContainer).hide();
        }
    });
});


// =========================================================
// 2. The explanations of the label
// 2. ההסברים של המדבקה לפי גודל המסך
//    Small screens: all of them are open. Very wide screens: all closed, and they open from the numbers
//    מסך קטן (רשימה מתחת למדבקה): כולם פתוחים. מסך גדול: כולם סגורים, ומגלים אותם עם המספרים
// =========================================================

// Is the screen smaller than 1200 pixels? The CSS changes the label at the same size
// תנאי המסך – צר מ-1200 פיקסלים (אותו רוחב שבו העיצוב מציב את הרשימה מתחת למדבקה)
const smallScreenQuery = window.matchMedia("(max-width: 1199.98px)");

// The 8 explanations
// שומרים ברשימה את 8 קופסאות ההסבר
const explanationBoxes = document.querySelectorAll(".label-explanations .collapse");

// Open or close all the explanations, by the size of the screen
// פתיחה או סגירה של כל הקופסאות לפי רוחב המסך (דרך בוטסטרפ, כדי שגם המספרים שעל המדבקה יתעדכנו)
function updateExplanationsForScreen() {

    explanationBoxes.forEach(function (explanationBox) {

        // The Bootstrap tool that opens and closes this explanation
        // מקבלים מבוטסטרפ "שלט רחוק" לקופסה הזו (בלי לפתוח או לסגור אותה עדיין)
        const boxCollapse = bootstrap.Collapse.getOrCreateInstance(explanationBox, { toggle: false });

        if (smallScreenQuery.matches) {
            boxCollapse.show();
        } else {
            boxCollapse.hide();
        }
    });
}

// Run once when the page loads
// מריצים פעם אחת כשהעמוד נטען
updateExplanationsForScreen();

// Run again when the size of the screen changes
// מריצים שוב בכל פעם שרוחב המסך עובר את 1200 הפיקסלים (לכל כיוון)
smallScreenQuery.addEventListener("change", updateExplanationsForScreen);


// =========================================================
// 3. The guide in the example warehouse system
// 3. הסיור המודרך (מקטע 3)
//    One function (showGuideStep) updates the whole screen. The buttons only change the step number and call it
//    פונקציה אחת מעדכנת את כל מה שבמסך לפי השלב הנוכחי.
//    כפתורי "הבא" ו"הקודם" רק משנים את מספר השלב וקוראים לה
// =========================================================

// The texts come from js/guide-data.js
// הטקסטים של 4 השלבים, של סוגי החריגה וההזמנה לדוגמה נמצאים בקובץ נתוני המדריך

// The current step, and what the learner already did: searched, chose exception types, confirmed the report
// השלב הנוכחי (מתחיל ב-1), ומה שהלומד כבר עשה: חיפש את ההזמנה, בדק את סוגי החריגה, אישר את הדיווח
let currentStep = 1;
let isOrderFound = false;
const checkedExceptionTypes = [];
let isReportConfirmed = false;

// The parts of the page that change between the steps
// שומרים את האלמנטים שמשתנים בין השלבים (לפי המזהה שלהם בקובץ העמוד). הם רק מוצאים ושומרים – השינויים קורים בפונקציה שמציגה את השלב

// The progress
// ההתקדמות (4 העיגולים הממוספרים יחד – מודיעה לקורא המסך באיזה שלב אנחנו)
const guideProgress = document.getElementById("guide-progress");

// The 4 circles of the guide
// 4 העיגולים, אחד לכל שלב (רק העיגולים של המדריך – למשחק יש עיגולים משלו)
const guideDots = guideProgress.querySelectorAll(".guide-dot");

// The title and the text in the bubble
// הכותרת והטקסט של בועת ההסבר
const guideBubbleTitle = document.getElementById("guide-bubble-title");
const guideBubbleText = document.getElementById("guide-bubble-text");

// What the learner presses in each step, and what appears after it
// שלב 1: כפתור החיפוש. שלב 3: 4 כפתורי הבחירה של סוג החריגה וקבוצות השדות שלהם. שלב 4: כפתור האישור וההודעה שלו
const wmsSearchButton = document.getElementById("wms-search");
const wmsExceptionRadios = document.querySelectorAll('input[name="wms-exception"]');
const wmsExceptionDetails = document.querySelectorAll("#how-to-report [data-exception]");
const wmsConfirmButton = document.getElementById("wms-confirm");
const wmsConfirmation = document.getElementById("wms-confirmation");

// The "previous" and "next" buttons
// כפתורי "הקודם" ו"הבא"
const guidePrevButton = document.getElementById("guide-prev");
const guideNextButton = document.getElementById("guide-next");

// What appears at the end of the guide: the button to the game and the finish message
// כפתור "יאללה, למשחק!" וההודעה "את התיאוריה עברתם..." (מוצגים רק אחרי "אישור דיווח")
const goToGameButton = document.getElementById("go-to-game");
const guideFinishMessage = document.getElementById("guide-finish-message");

// The parts of the example screen that can be marked
// כל האזורים של המסך לדוגמה שאפשר להדגיש (יש להם סימון של שלב)
const guideAreas = document.querySelectorAll(".wms-screen [data-step]");

// Is "next" locked? Step 1: until the search. Step 3: until all the exception types were chosen
// "הבא" נעול בשלב 1 עד החיפוש, ובשלב 3 עד שבודקים את כל סוגי החריגה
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
// עדכון כל מה שבמסך לפי השלב הנוכחי
function showGuideStep() {

    // The texts of the current step (the list starts from 0, so step 1 is in place 0)
    // הנתונים של השלב הנוכחי (הרשימה מתחילה מ-0, ולכן שלב 1 נמצא במקום 0)
    const stepData = guideSteps[currentStep - 1];

    // Fill the circles up to the current step. Screen readers hear a sentence instead, like "step 2 of 4"
    // העיגולים: כל עיגול עד השלב הנוכחי ממולא (לדוגמה: שלב 2 = 2 עיגולים ממולאים),
    // והעיגול הנוכחי גם מסומן. קורא המסך שומע את השלב במילים
    guideDots.forEach(function (dot, dotIndex) {
        dot.classList.toggle("is-done", dotIndex < currentStep);
        dot.classList.toggle("is-current", dotIndex === currentStep - 1);
    });
    guideProgress.setAttribute("aria-valuenow", currentStep);
    guideProgress.setAttribute("aria-valuetext", "שלב " + currentStep + " מתוך " + guideSteps.length);

    // Write the title and the text in the bubble
    // בועת ההסבר: מספר השלב והכותרת שלו, והטקסט של השלב
    guideBubbleTitle.textContent = "שלב " + currentStep + ": " + stepData.title;
    guideBubbleText.textContent = stepData.text;

    // If the step has an instruction, add it after the text
    // שלב שיש בו הנחיה (שלב 3): היא מתווספת אחרי הטקסט, מודגשת (המראה נמצא בעיצוב)
    if (stepData.instruction) {
        const instruction = document.createElement("strong");
        instruction.textContent = stepData.instruction;
        guideBubbleText.append(" ", instruction);
    }

    // Mark only the part of the current step
    // מדגישים רק את האזור של השלב הנוכחי (העיצוב קובע איך ההדגשה נראית)
    guideAreas.forEach(function (area) {
        area.classList.toggle("is-highlighted", area.dataset.step === String(currentStep));
    });

    // Step 3 always starts clean, without a chosen type
    // שלב 3 תמיד מתחיל נקי: אף סוג חריגה לא בחור, ולכן לא מוצגים שדות והבועה מציגה את ההסבר הכללי
    // (הסוגים שכבר נבדקו נשמרים, ולכן "הבא" נשאר פתוח)
    if (currentStep === 3) {
        wmsExceptionRadios.forEach(function (radio) {
            radio.checked = false;
        });
        wmsExceptionDetails.forEach(function (details) {
            details.classList.add("invisible");
        });
    }

    // Each part of the screen works only in its own step
    // כל פקד במסך פועל רק בשלב שלו
    wmsSearchButton.disabled = currentStep !== 1;
    wmsExceptionRadios.forEach(function (radio) {
        radio.disabled = currentStep !== 3;
    });
    wmsConfirmButton.disabled = currentStep !== 4;

    // Lock "previous" in the first step, and "next" until the step is done
    // נועלים את "הקודם" בשלב הראשון, ואת "הבא" עד שהשלב בוצע
    guidePrevButton.disabled = currentStep === 1;
    guideNextButton.disabled = isNextLocked();

    // Last step: "next" is hidden. After "confirm report", the finish message and the button to the game appear
    // בשלב האחרון "הבא" מוסתר. אחרי "אישור דיווח" מוצגים הודעת האישור, הודעת הסיום
    // והכפתור למשחק (במקום "הבא", באותה שורה, כך ששום דבר לא נגלל)
    const isLastStep = currentStep === guideSteps.length;
    guideNextButton.hidden = isLastStep;
    wmsConfirmation.hidden = !isReportConfirmed;
    goToGameButton.hidden = !(isLastStep && isReportConfirmed);
    guideFinishMessage.hidden = !(isLastStep && isReportConfirmed);
}

// Write the order details in the table. They are seen only after the search
// פרטי ההזמנה נכתבים בטבלה כשהעמוד נטען, אבל נשארים בלתי נראים עד החיפוש
// (כך שהטבלה שומרת על הגובה שלה ושום דבר לא קופץ כשהם מופיעים)
document.getElementById("wms-order-sku").textContent = guideOrder.sku;
document.getElementById("wms-order-product").textContent = guideOrder.product;
document.getElementById("wms-order-quantity").textContent = guideOrder.quantity;

// "Search": show the order details and go to step 2.
// The search button gets locked, so the focus moves to "next". preventScroll = the page does not jump
// "חיפוש" (שלב 1): פרטי ההזמנה מופיעים בטבלה, וההדרכה עוברת לבד לשלב 2.
// כפתור החיפוש ננעל שם, ולכן הפוקוס של המקלדת עובר ל"הבא" – בלי לגלול אליו,
// כדי שבטלפון הדף לא יקפוץ למטה אל הכפתורים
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
// בחירת סוג חריגה (שלב 3): מוצגים רק השדות שלו, הבועה מסבירה אותו,
// ואחרי שכל הסוגים נבדקו "הבא" נפתח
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
// "אישור דיווח" (שלב 4): מופיעים הודעת האישור, הודעת הסיום והכפתור למשחק,
// והפוקוס של המקלדת עובר לכפתור המשחק – בלי לגלול אליו, כדי שבטלפון הדף לא יקפוץ
wmsConfirmButton.addEventListener("click", function () {
    isReportConfirmed = true;
    showGuideStep();
    goToGameButton.focus({ preventScroll: true });
});

// "Next": go one step forward. The focus moves to what the learner has to press in the new step
// "הבא": מתקדמים שלב אחד. הפוקוס עובר למה שהלומד עושה בשלב החדש כש"הבא" מוסתר או נעול:
// כפתור האישור בשלב האחרון, או סוגי החריגה בשלב 3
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
// "הקודם": חוזרים שלב אחד. בשלב הראשון "הקודם" ננעל, ולכן הפוקוס עובר ל"הבא",
// או ל"חיפוש" אם "הבא" עדיין נעול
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
// "יאללה, למשחק!": גלילה למקטע המשחק (היא עוצרת מתחת לתפריט הקבוע, בזכות הריווח שהוגדר בעיצוב)
goToGameButton.addEventListener("click", function () {
    document.getElementById("game").scrollIntoView();
});

// Show the first step when the page loads
// מציגים את השלב הראשון כשהעמוד נטען
showGuideStep();

// When half of the section is on the screen, start the movement of the search button (the CSS does it). Only once
// כפתור החיפוש מתחיל לפעום רק כשהמקטע נכנס למסך (לפחות חצי ממנו), פעם אחת:
// הדפדפן מודיע לנו, מוסיפים מחלקה שהעיצוב משתמש בה, ומפסיקים לעקוב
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
// 4. הסרטונים: נגן מוסתר נעצר ולא נטען (מקטעים 1 ו-2)
// =========================================================

// This runs when the size of a player changes. A hidden player has no width.
// Hidden: stop the video, so it does not play without being seen. This can happen when the phone is turned or when the video window closes.
// Shown: load the basic information, so a click on the picture plays the video. This way hidden videos are never loaded.
// webkitDisplayingFullscreen = an iPhone in full screen. There the video is still being watched, so we do not stop it
// הדפדפן מודיע לנו כשהגודל של נגן משתנה. לנגן מוסתר אין רוחב. זה קורה כשחלונית הסרטון נסגרת,
// וכשהמסך עובר בין טלפון למסך רחב (טלפון שסובבו, חלון ששינו לו גודל).
// מוסתר: עוצרים את הסרטון, כדי שלא ימשיך להתנגן בלי שרואים אותו (חוץ מאייפון במסך מלא, שהוא נגן נפרד).
// מוצג: טוענים את המידע הבסיסי (האורך), כדי שלחיצה על תמונת השער תפעיל אותו. כך סרטון מוסתר אף פעם לא נטען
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
