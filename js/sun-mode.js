// The sun display (strong contrast). A button in the top menu turns it on and off, and the browser remembers the choice.
// This file only adds the class "sun-mode" to the page. The colors are in css/style.css, part 11.
// It loads at the top of the page, so the regular colors are not seen for a moment after a refresh

// The name of the saved choice in the browser
const sunModeKey = "tzomet-sun-mode";

// Was the sun display on last time? If the browser blocks saving, the answer is no
function readSunMode() {
    try {
        return localStorage.getItem(sunModeKey) === "on";
    } catch {
        return false;
    }
}

// Save the choice. If the browser blocks saving, the button still works
function saveSunMode(isOn) {
    try {
        localStorage.setItem(sunModeKey, isOn ? "on" : "off");
    } catch {
        // Nothing to do: the display changes anyway
    }
}

// Turn the display on right away, before the page is seen
document.documentElement.classList.toggle("sun-mode", readSunMode());

// When the page is ready: the button shows if the display is on, and a click changes it.
// aria-pressed = screen readers hear if it is on or off
document.addEventListener("DOMContentLoaded", function () {
    const sunModeButton = document.getElementById("sun-mode-button");
    sunModeButton.setAttribute("aria-pressed", readSunMode());

    sunModeButton.addEventListener("click", function () {
        const isOn = document.documentElement.classList.toggle("sun-mode");
        sunModeButton.setAttribute("aria-pressed", isOn);
        saveSunMode(isOn);
    });
});
