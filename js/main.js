// This file has 4 parts:
// 1. Close the mobile menu after a link is clicked
// 2. A pulse on the label numbers when the label comes into view
// 3. The label explanations: all open on small screens, closed on large screens
// 4. The guided walkthrough in the sample warehouse system (section 3)
// בקובץ הזה 4 חלקים:
// 1. סגירת התפריט במובייל אחרי לחיצה על קישור
// 2. גל הבהוב על המספרים שבמדבקה כשהמדבקה נכנסת למסך
// 3. ההסברים של המדבקה: כולם פתוחים במסך קטן, וסגורים במסך גדול
// 4. הסיור המודרך במערכת המחסן לדוגמה (מקטע 3)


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
// 2. Pulse on the label numbers when the label comes into view (once)
// 2. הפעלת הגל על המספרים שבמדבקה כשהמדבקה נכנסת למסך (פעם אחת)
//    JS decides WHEN (adds a class), the CSS decides HOW (the ring animation)
//    הקוד מחליט מתי (מוסיף מחלקה), העיצוב מחליט איך (אנימציית הטבעת)
// =========================================================

// Save the label in a variable – querySelector finds the element with the given class
// שומרים במשתנה את המדבקה – קוואיירי סלקטור מחפש אלמנט עם המחלקה שנותנים לו
const shippingLabel = document.querySelector(".shipping-label");

// IntersectionObserver – a browser tool that tells us when an element enters the screen.
// entries – the report the browser sends: a list that says if the label is on the screen
// שומר הכניסה למסך – כלי של הדפדפן שמודיע לנו כשאלמנט נכנס למסך.
// הרשומות – הדוח שהדפדפן שולח: רשימה שאומרת אם המדבקה נמצאת על המסך
const labelObserver = new IntersectionObserver(function (entries) {

    // When at least half of the label is on screen (threshold 0.5)
    // כשלפחות חצי מהמדבקה על המסך (סף של חצי)
    if (entries[0].isIntersecting) {

        // Add the class that turns on the animation in the CSS
        // מוסיפים מחלקה שמדליקה את האנימציה בקובץ העיצוב
        shippingLabel.classList.add("is-pulsing");

        // Stop watching, so the pulse happens only once
        // מפסיקים לשמור, כדי שהגל יקרה רק פעם אחת
        labelObserver.disconnect();
    }
}, { threshold: 0.5 });

// Start watching the label
// מתחילים לשמור על המדבקה
labelObserver.observe(shippingLabel);


// =========================================================
// 3. Label explanations by screen size
// 3. ההסברים של המדבקה לפי גודל המסך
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
// 4. Guided walkthrough (section 3)
// 4. הסיור המודרך (מקטע 3)
//    One function (showGuideStep) updates everything on the screen according to the current step.
//    The "next" and "previous" buttons only change the step number and call it
//    פונקציה אחת מעדכנת את כל מה שבמסך לפי השלב הנוכחי.
//    כפתורי "הבא" ו"הקודם" רק משנים את מספר השלב וקוראים לה
// =========================================================

// The texts of the 5 steps: a title and a text for the explanation bubble
// הטקסטים של 5 השלבים: כותרת וטקסט לבועת ההסבר
const guideSteps = [
    {
        title: "איתור ההזמנה",
        text: "קודם כול מוצאים את ההזמנה. מקלידים את מספר ההזמנה מהמדבקה, והמערכת שולפת אותה."
    },
    {
        title: "זיהוי הפריט",
        text: "זה באמת הפריט? משווים את המק\"ט במערכת למק\"ט שעל המדבקה. אותו קוד? ממשיכים."
    },
    {
        title: "עדכון הכמות",
        text: "הזמנו 100, הגיעו 50? מדווחים 50. המערכת לא עובדת על משאלות."
    },
    {
        title: "דיווח על חריגה",
        text: "חסר? לא מסתירים. ב\"סוג חריגה\" בוחרים מה קרה – למשל פער בכמות, פריט פגום או פריט לא נכון. ב\"תיאור החריגה\" מפרטים במילים, לדוגמה: \"התקבלו 50 מתוך 100, חסרות 50 יחידות\" או \"3 עטים הגיעו שבורים\"."
    },
    {
        title: "סיום הדיווח",
        text: "בודקים שהכול נכון ולוחצים \"אישור דיווח\". עכשיו גם המערכת יודעת."
    }
];

// The current step (starts at 1) and whether the learner finished the guide
// השלב הנוכחי (מתחיל ב-1), והאם הלומד סיים את המדריך
let currentStep = 1;
let isGuideCompleted = false;

// Save the elements that change between steps (found by their id in the HTML). They only find and save – the changes happen in showGuideStep
// שומרים את האלמנטים שמשתנים בין השלבים (לפי המזהה שלהם בקובץ העמוד). הם רק מוצאים ושומרים – השינויים קורים בפונקציה שמציגה את השלב

// The text "step 1 of 5"
// הטקסט "שלב 1 מתוך 5"
const guideStepCounter = document.getElementById("guide-step-counter");

// The frame of the progress bar (tells the screen reader which step we are on)
// המסגרת של פס ההתקדמות (מודיעה לקורא המסך באיזה שלב אנחנו)
const guideProgress = document.querySelector(".wms-guide .progress");

// The filled part of the progress bar (its width grows: 20%, 40%...)
// החלק הממולא בפס ההתקדמות (הרוחב שלו גדל: 20, 40 אחוז...)
const guideProgressBar = document.getElementById("guide-progress-bar");

// The title of the explanation bubble
// הכותרת של בועת ההסבר
const guideBubbleTitle = document.getElementById("guide-bubble-title");

// The text of the explanation bubble
// הטקסט של בועת ההסבר
const guideBubbleText = document.getElementById("guide-bubble-text");

// The "received" cell in the table ("—" or 50)
// התא "התקבל" בטבלה (קו או 50)
const wmsReceived = document.getElementById("wms-received");

// The "exception type" field ("—" or "quantity gap")
// השדה "סוג חריגה" (קו או "פער בכמות")
const wmsExceptionType = document.getElementById("wms-exception-type");

// The "exception description" field ("—" or "50 units missing")
// השדה "תיאור החריגה" (קו או "חסרות 50 יחידות")
const wmsExceptionDescription = document.getElementById("wms-exception-description");

// The summary and confirmation message (shown only on step 5)
// הסיכום והודעת האישור (מוצגים רק בשלב 5)
const wmsConfirmation = document.getElementById("wms-confirmation");

// The "previous" button
// כפתור "הקודם"
const guidePrevButton = document.getElementById("guide-prev");

// The "next" button
// כפתור "הבא"
const guideNextButton = document.getElementById("guide-next");

// The "let's go to the game" button (unlocked only after finishing)
// כפתור "יאללה, למשחק!" (נפתח רק אחרי הסיום)
const goToGameButton = document.getElementById("go-to-game");

// The message "you passed the theory..." (shown only after finishing)
// ההודעה "את התיאוריה עברתם..." (מוצגת רק אחרי הסיום)
const guideFinishMessage = document.getElementById("guide-finish-message");
// All the areas of the sample screen that can be highlighted (they have data-step)
// כל האזורים במסך לדוגמה שאפשר להדגיש (יש להם סימון של מספר שלב)
const guideAreas = document.querySelectorAll(".wms-screen [data-step]");

// Update everything on the screen according to the current step
// עדכון כל מה שבמסך לפי השלב הנוכחי
function showGuideStep() {

    // The data of the current step (the list starts from 0, so step 1 is place 0)
    // הנתונים של השלב הנוכחי (הרשימה מתחילה מ-0, ולכן שלב 1 נמצא במקום 0)
    const stepData = guideSteps[currentStep - 1];

    // Step counter and progress bar (for example: step 2 of 5 = 40%)
    // מונה השלבים ופס ההתקדמות (לדוגמה: שלב 2 מתוך 5 = 40 אחוז)
    guideStepCounter.textContent = "שלב " + currentStep + " מתוך " + guideSteps.length;
    guideProgressBar.style.width = (currentStep / guideSteps.length * 100) + "%";
    guideProgress.setAttribute("aria-valuenow", currentStep);

    // Explanation bubble: title and text of the step
    // בועת ההסבר: הכותרת והטקסט של השלב
    guideBubbleTitle.textContent = stepData.title;
    guideBubbleText.textContent = stepData.text;

    // Highlight only the area of the current step (the CSS decides how the highlight looks)
    // מדגישים רק את האזור של השלב הנוכחי (העיצוב קובע איך ההדגשה נראית)
    guideAreas.forEach(function (area) {
        if (area.dataset.step === String(currentStep)) {
            area.classList.add("is-highlighted");
        } else {
            area.classList.remove("is-highlighted");
        }
    });

    // The screen fills up step by step: from step 3 the received quantity appears
    // המסך מתמלא בהדרגה: משלב 3 מופיעה הכמות שהתקבלה
    if (currentStep >= 3) {
        wmsReceived.textContent = "50";
    } else {
        wmsReceived.textContent = "—";
    }

    // From step 4 the exception appears (type + description)
    // משלב 4 מופיעה החריגה (סוג החריגה ותיאור החריגה)
    if (currentStep >= 4) {
        wmsExceptionType.textContent = "פער בכמות";
        wmsExceptionDescription.textContent = "חסרות 50 יחידות";
    } else {
        wmsExceptionType.textContent = "—";
        wmsExceptionDescription.textContent = "—";
    }

    // The summary and confirmation message appear only on step 5
    // הסיכום והודעת האישור מופיעים רק בשלב 5
    wmsConfirmation.hidden = currentStep < guideSteps.length;

    // Lock "previous" on the first step and "next" on the last step
    // נועלים את "הקודם" בשלב הראשון ואת "הבא" בשלב האחרון
    guidePrevButton.disabled = currentStep === 1;
    guideNextButton.disabled = currentStep === guideSteps.length;

    // Reaching the last step completes the guide (it stays completed even when going back)
    // הגעה לשלב האחרון משלימה את המדריך (הוא נשאר מושלם גם כשחוזרים אחורה)
    if (currentStep === guideSteps.length) {
        isGuideCompleted = true;
    }

    // Only when the guide is completed: really unlock the game button and show the message
    // רק כשהמדריך הושלם: פותחים באמת את הכפתור למשחק ומציגים את ההודעה
    if (isGuideCompleted) {
        goToGameButton.disabled = false;
        guideFinishMessage.hidden = false;
    }
}

// "Next": move one step forward. On the last step, move the keyboard focus to the game button (because "next" gets locked)
// "הבא": מתקדמים שלב אחד. בשלב האחרון מעבירים את הפוקוס של המקלדת לכפתור המשחק (כי "הבא" ננעל)
guideNextButton.addEventListener("click", function () {
    currentStep = currentStep + 1;
    showGuideStep();

    if (currentStep === guideSteps.length) {
        goToGameButton.focus();
    }
});

// "Previous": move one step back. On the first step, move the keyboard focus to "next" (because "previous" gets locked)
// "הקודם": חוזרים שלב אחד. בשלב הראשון מעבירים את הפוקוס של המקלדת ל"הבא" (כי "הקודם" ננעל)
guidePrevButton.addEventListener("click", function () {
    currentStep = currentStep - 1;
    showGuideStep();

    if (currentStep === 1) {
        guideNextButton.focus();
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
