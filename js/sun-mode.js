// The "sun display" (strong contrast): the button in the top menu turns it on and off, and the choice is kept in the browser.
// This file only puts the class "sun-mode" on the html element; all the colors are in css/style.css, part 11.
// It is loaded in the head (before the page is drawn), so after a refresh the regular colors are not seen for a moment.
// תצוגה לשמש (ניגודיות חזקה): הכפתור בתפריט העליון מדליק ומכבה אותה, והבחירה נשמרת בדפדפן.
// הקובץ הזה רק שם מחלקה על האלמנט הראשי של הדף; כל הצבעים נמצאים בקובץ העיצוב, חלק 11.
// הוא נטען בראש הדף (לפני שהדף מצויר), כדי שאחרי רענון לא יראו לרגע את הצבעים הרגילים.

// The name of the saved choice in the browser's storage
// השם של הבחירה השמורה באחסון של הדפדפן
const sunModeKey = "tzomet-sun-mode";

// Read the saved choice. When the storage is blocked, the page starts with the regular display
// קריאת הבחירה השמורה. כשהאחסון חסום, הדף מתחיל בתצוגה הרגילה
function readSunMode() {
    try {
        return localStorage.getItem(sunModeKey) === "on";
    } catch (error) {
        return false;
    }
}

// Save the choice. When the storage is blocked, the button still works, only without saving
// שמירת הבחירה. כשהאחסון חסום, הכפתור עדיין עובד, רק בלי שמירה
function saveSunMode(isOn) {
    try {
        localStorage.setItem(sunModeKey, isOn ? "on" : "off");
    } catch (error) {
        // Nothing to do: the display changes anyway
        // אין מה לעשות: התצוגה משתנה בכל מקרה
    }
}

// Turn the display on right away, before the page is drawn
// הדלקת התצוגה מיד, לפני שהדף מצויר
document.documentElement.classList.toggle("sun-mode", readSunMode());

// When the page is ready: the button shows the current state (aria-pressed, for screen readers and for its black color), and a click changes it
// כשהדף מוכן: הכפתור מראה את המצב הנוכחי (עבור קורא מסך ועבור הצבע השחור שלו), ולחיצה משנה אותו
document.addEventListener("DOMContentLoaded", function () {
    const sunModeButton = document.getElementById("sun-mode-button");
    sunModeButton.setAttribute("aria-pressed", readSunMode());

    sunModeButton.addEventListener("click", function () {
        const isOn = document.documentElement.classList.toggle("sun-mode");
        sunModeButton.setAttribute("aria-pressed", isOn);
        saveSunMode(isOn);
    });
});
