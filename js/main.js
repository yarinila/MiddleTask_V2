// This file has 4 parts:
// 1. Close the mobile menu after a link is clicked
// 2. The label explanations: all open on small screens, closed on large screens
// 3. The guided walkthrough in the sample warehouse system (section 3)
// 4. The videos: a hidden player is stopped and not loaded (sections 1 and 2)
// בקובץ הזה 4 חלקים:
// 1. סגירת התפריט במובייל אחרי לחיצה על קישור
// 2. ההסברים של המדבקה: כולם פתוחים במסך קטן, וסגורים במסך גדול
// 3. הסיור המודרך במערכת המחסן לדוגמה (מקטע 3)
// 4. הסרטונים: נגן מוסתר נעצר ולא נטען (מקטעים 1 ו-2)


// =========================================================
// 1. Close the mobile menu after a nav link is clicked
// 1. סגירת התפריט במובייל אחרי לחיצה על קישור
// =========================================================

// Save the menu in a variable (the part that opens and closes on mobile) – find the main div that wraps the links
// שומרים במשתנה את התפריט (החלק שנפתח ונסגר במובייל) – מוצאים את הדיב הראשי שעוטף את הקישורים
const navLinksContainer = document.getElementById("nav-links");

// Search the saved div for all the links by their class name, and save them in a list
// מחפשים בדיב ששמרנו את כל הקישורים לפי שם המחלקה, ושומרים אותם ברשימה
const navLinks = navLinksContainer.querySelectorAll(".nav-link");

// Go over the links one by one: for each link, run a function that gets the link as a parameter
// עוברים על הקישורים אחד אחד: לכל קישור מפעילים פונקציה שמקבלת כפרמטר את הקישור
navLinks.forEach(function (link) {

    // Add a click listener to the link: on click, a function checks if the menu is open, and if so closes it
    // מוסיפים מאזין לקישור שפועל בלחיצה, ובלחיצה מפעיל פונקציה שבודקת אם התפריט סגור או פתוח, אם פתוח סוגרת
    link.addEventListener("click", function () {

        // Check if the menu is open: look in the div's class list for a class named "show"
        // בודקים אם התפריט פתוח: עוברים על רשימת המחלקות שבדיב, ובודקים אם יש מחלקה בשם שואו
        if (navLinksContainer.classList.contains("show")) {

            // If so, close it through Bootstrap
            // אם כן, סוגרים אותו דרך בוטסטרפ
            bootstrap.Collapse.getOrCreateInstance(navLinksContainer).hide();
        }
    });
});


// =========================================================
// 2. Label explanations by screen size
// 2. ההסברים של המדבקה לפי גודל המסך
//    Small screens (list under the label): all open. Large screens: all closed, discovered with the numbers
//    מסך קטן (רשימה מתחת למדבקה): כולם פתוחים. מסך גדול: כולם סגורים, ומגלים אותם עם המספרים
// =========================================================

// The screen condition – narrower than 1200px (the same width where the CSS puts the list under the label)
// תנאי המסך – צר מ-1200 פיקסלים (אותו רוחב שבו העיצוב מציב את הרשימה מתחת למדבקה)
const smallScreenQuery = window.matchMedia("(max-width: 1199.98px)");

// Save the 8 explanation boxes in a list
// שומרים ברשימה את 8 קופסאות ההסבר
const explanationBoxes = document.querySelectorAll(".label-explanations .collapse");

// Open or close all the boxes according to the screen width (through Bootstrap, so the numbers on the label update too)
// פתיחה או סגירה של כל הקופסאות לפי רוחב המסך (דרך בוטסטרפ, כדי שגם המספרים שעל המדבקה יתעדכנו)
function updateExplanationsForScreen() {

    // Go over the boxes one by one
    // עוברים על הקופסאות אחת אחת
    explanationBoxes.forEach(function (explanationBox) {

        // Get Bootstrap's "remote control" for this box (without opening or closing it yet)
        // מקבלים מבוטסטרפ "שלט רחוק" לקופסה הזו (בלי לפתוח או לסגור אותה עדיין)
        const boxCollapse = bootstrap.Collapse.getOrCreateInstance(explanationBox, { toggle: false });

        // Small screen – open the box, large screen – close it
        // מסך קטן – פותחים את הקופסה, מסך גדול – סוגרים אותה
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

// Run again every time the screen crosses the 1200px width (in either direction)
// מריצים שוב בכל פעם שרוחב המסך עובר את 1200 הפיקסלים (לכל כיוון)
smallScreenQuery.addEventListener("change", updateExplanationsForScreen);


// =========================================================
// 3. Guided walkthrough (section 3)
// 3. הסיור המודרך (מקטע 3)
//    One function (showGuideStep) updates everything on the screen according to the current step.
//    The "next" and "previous" buttons only change the step number and call it
//    פונקציה אחת מעדכנת את כל מה שבמסך לפי השלב הנוכחי.
//    כפתורי "הבא" ו"הקודם" רק משנים את מספר השלב וקוראים לה
// =========================================================

// The texts of the 4 steps (guideSteps), of the exception types (guideExceptionTexts) and the sample order (guideOrder)
// are in js/guide-data.js
// הטקסטים של 4 השלבים, של סוגי החריגה וההזמנה לדוגמה נמצאים בקובץ נתוני המדריך

// The current step (starts at 1), and what the learner already did: searched the order, checked the exception types, confirmed the report
// השלב הנוכחי (מתחיל ב-1), ומה שהלומד כבר עשה: חיפש את ההזמנה, בדק את סוגי החריגה, אישר את הדיווח
let currentStep = 1;
let isOrderFound = false;
const checkedExceptionTypes = [];
let isReportConfirmed = false;

// Save the elements that change between steps (found by their id in the HTML). They only find and save – the changes happen in showGuideStep
// שומרים את האלמנטים שמשתנים בין השלבים (לפי המזהה שלהם בקובץ העמוד). הם רק מוצאים ושומרים – השינויים קורים בפונקציה שמציגה את השלב

// The progress (the 4 numbered circles together – tells the screen reader which step we are on)
// ההתקדמות (4 העיגולים הממוספרים יחד – מודיעה לקורא המסך באיזה שלב אנחנו)
const guideProgress = document.getElementById("guide-progress");

// The 4 circles, one for each step (only the circles of the guide – the game has its own circles)
// 4 העיגולים, אחד לכל שלב (רק העיגולים של המדריך – למשחק יש עיגולים משלו)
const guideDots = guideProgress.querySelectorAll(".guide-dot");

// The title and the text of the explanation bubble
// הכותרת והטקסט של בועת ההסבר
const guideBubbleTitle = document.getElementById("guide-bubble-title");
const guideBubbleText = document.getElementById("guide-bubble-text");

// Step 1: the search button. Step 3: the 4 exception type radio buttons and their field groups. Step 4: the confirm button and its message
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

// The "let's go to the game" button and the message "you passed the theory..." (shown only after "confirm report")
// כפתור "יאללה, למשחק!" וההודעה "את התיאוריה עברתם..." (מוצגים רק אחרי "אישור דיווח")
const goToGameButton = document.getElementById("go-to-game");
const guideFinishMessage = document.getElementById("guide-finish-message");

// All the areas of the sample screen that can be highlighted (they have data-step)
// כל האזורים של המסך לדוגמה שאפשר להדגיש (יש להם סימון של שלב)
const guideAreas = document.querySelectorAll(".wms-screen [data-step]");

// "Next" is locked on step 1 until the search, and on step 3 until all the exception types were checked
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

// Update everything on the screen according to the current step
// עדכון כל מה שבמסך לפי השלב הנוכחי
function showGuideStep() {

    // The data of the current step (the list starts from 0, so step 1 is place 0)
    // הנתונים של השלב הנוכחי (הרשימה מתחילה מ-0, ולכן שלב 1 נמצא במקום 0)
    const stepData = guideSteps[currentStep - 1];

    // The circles: every circle up to the current step is filled (for example: step 2 = 2 filled circles),
    // and the current one is also marked. The screen reader hears the step in words ("שלב 2 מתוך 4")
    // העיגולים: כל עיגול עד השלב הנוכחי ממולא (לדוגמה: שלב 2 = 2 עיגולים ממולאים),
    // והעיגול הנוכחי גם מסומן. קורא המסך שומע את השלב במילים
    guideDots.forEach(function (dot, dotIndex) {
        dot.classList.toggle("is-done", dotIndex < currentStep);
        dot.classList.toggle("is-current", dotIndex === currentStep - 1);
    });
    guideProgress.setAttribute("aria-valuenow", currentStep);
    guideProgress.setAttribute("aria-valuetext", "שלב " + currentStep + " מתוך " + guideSteps.length);

    // Explanation bubble: the step number and title (for example "שלב 1: איתור ההזמנה"), and the text of the step
    // בועת ההסבר: מספר השלב והכותרת שלו, והטקסט של השלב
    guideBubbleTitle.textContent = "שלב " + currentStep + ": " + stepData.title;
    guideBubbleText.textContent = stepData.text;

    // A step with an instruction (step 3): it is added after the text, marked (the look is in the CSS)
    // שלב שיש בו הנחיה (שלב 3): היא מתווספת אחרי הטקסט, מודגשת (המראה נמצא בעיצוב)
    if (stepData.instruction) {
        const instruction = document.createElement("strong");
        instruction.textContent = stepData.instruction;
        guideBubbleText.append(" ", instruction);
    }

    // Highlight only the area of the current step (the CSS decides how the highlight looks)
    // מדגישים רק את האזור של השלב הנוכחי (העיצוב קובע איך ההדגשה נראית)
    guideAreas.forEach(function (area) {
        area.classList.toggle("is-highlighted", area.dataset.step === String(currentStep));
    });

    // Step 3 always starts clean: no exception type is chosen, so no fields are shown and the bubble has the general text
    // (the types that were already checked are remembered, so "next" stays open)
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

    // Each control of the screen works only in its step
    // כל פקד במסך פועל רק בשלב שלו
    wmsSearchButton.disabled = currentStep !== 1;
    wmsExceptionRadios.forEach(function (radio) {
        radio.disabled = currentStep !== 3;
    });
    wmsConfirmButton.disabled = currentStep !== 4;

    // Lock "previous" on the first step, and "next" until the step is done
    // נועלים את "הקודם" בשלב הראשון, ואת "הבא" עד שהשלב בוצע
    guidePrevButton.disabled = currentStep === 1;
    guideNextButton.disabled = isNextLocked();

    // On the last step "next" is hidden. After "confirm report" the confirmation message, the finish message
    // and the game button (in the place of "next", in the same row, so nothing scrolls) are shown
    // בשלב האחרון "הבא" מוסתר. אחרי "אישור דיווח" מוצגים הודעת האישור, הודעת הסיום
    // והכפתור למשחק (במקום "הבא", באותה שורה, כך ששום דבר לא נגלל)
    const isLastStep = currentStep === guideSteps.length;
    guideNextButton.hidden = isLastStep;
    wmsConfirmation.hidden = !isReportConfirmed;
    goToGameButton.hidden = !(isLastStep && isReportConfirmed);
    guideFinishMessage.hidden = !(isLastStep && isReportConfirmed);
}

// The order details are written in the table when the page loads, but stay invisible until the search
// (so the table keeps its height and nothing jumps when they appear)
// פרטי ההזמנה נכתבים בטבלה כשהעמוד נטען, אבל נשארים בלתי נראים עד החיפוש
// (כך שהטבלה שומרת על הגובה שלה ושום דבר לא קופץ כשהם מופיעים)
document.getElementById("wms-order-sku").textContent = guideOrder.sku;
document.getElementById("wms-order-product").textContent = guideOrder.product;
document.getElementById("wms-order-quantity").textContent = guideOrder.quantity;

// "Search" (step 1): the order details appear in the table, and the guide moves to step 2 by itself.
// The search button gets locked there, so the keyboard focus moves to "next" – without scrolling to it
// (preventScroll), so on a phone the page does not jump down to the buttons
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

// Choosing an exception type (step 3): only its fields are shown, the bubble explains it,
// and after all the types were checked "next" opens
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

// "Confirm report" (step 4): the confirmation message, the finish message and the game button appear,
// and the keyboard focus moves to the game button – without scrolling to it, so on a phone the page does not jump
// "אישור דיווח" (שלב 4): מופיעים הודעת האישור, הודעת הסיום והכפתור למשחק,
// והפוקוס של המקלדת עובר לכפתור המשחק – בלי לגלול אליו, כדי שבטלפון הדף לא יקפוץ
wmsConfirmButton.addEventListener("click", function () {
    isReportConfirmed = true;
    showGuideStep();
    goToGameButton.focus({ preventScroll: true });
});

// "Next": move one step forward. The focus moves to what the learner does in the new step when "next" is hidden or locked:
// the confirm button on the last step, or the exception types on step 3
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

// "Previous": move one step back. On the first step "previous" gets locked, so the focus moves to "next",
// or to "search" if "next" is still locked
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

// "Let's go to the game": scroll to the game section (it stops below the fixed menu, thanks to scroll-padding in the CSS)
// "יאללה, למשחק!": גלילה למקטע המשחק (היא עוצרת מתחת לתפריט הקבוע, בזכות הריווח שהוגדר בעיצוב)
goToGameButton.addEventListener("click", function () {
    document.getElementById("game").scrollIntoView();
});

// Show the first step when the page loads
// מציגים את השלב הראשון כשהעמוד נטען
showGuideStep();

// The search button starts pulsing only when the section comes into the screen (at least half of it), once:
// the browser tells us (IntersectionObserver), we add a class that the CSS uses, and stop watching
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
// 4. The videos: a hidden player is stopped and not loaded (sections 1 and 2)
// 4. הסרטונים: נגן מוסתר נעצר ולא נטען (מקטעים 1 ו-2)
// =========================================================

// The browser tells us when the size of a player changes (ResizeObserver). A hidden player has no width. It happens when the video window closes,
// and when the screen changes between a phone and a wide screen (a turned phone, a resized window).
// Hidden: stop the video, so it does not keep playing unseen (except on an iPhone in full screen, which is a separate player).
// Shown: load the basic information (the length), so a click on the cover picture plays it. This way a hidden video is never loaded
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
