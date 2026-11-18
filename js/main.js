// Close the mobile menu after a nav link is clicked
// סגירת התפריט במובייל אחרי לחיצה על קישור
const navLinksContainer = document.getElementById("nav-links");
const navLinks = navLinksContainer.querySelectorAll(".nav-link");

navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
        // Only close if the menu is currently open (small screens)
        // סוגרים רק אם התפריט פתוח כרגע (מסכים קטנים)
        if (navLinksContainer.classList.contains("show")) {
            bootstrap.Collapse.getOrCreateInstance(navLinksContainer).hide();
        }
    });
});
