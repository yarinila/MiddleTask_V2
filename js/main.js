// This file has 3 parts:
// 1. Close the mobile menu after a link is clicked
// 2. A pulse on the label numbers when the label comes into view
// 3. The label explanations: all open on small screens, closed on large screens
// בקובץ הזה 3 חלקים:
// 1. סגירת התפריט במובייל אחרי לחיצה על קישור
// 2. גל הבהוב על המספרים שבמדבקה כשהמדבקה נכנסת למסך
// 3. ההסברים של המדבקה: כולם פתוחים במסך קטן, וסגורים במסך גדול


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
