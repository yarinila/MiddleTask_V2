// Close the mobile menu after a nav link is clicked
// סגירת התפריט במובייל אחרי לחיצה על קישור

// Save the menu in a variable (the part that opens and closes on mobile) – find the main div that wraps the links
// שומרים במשתנה את התפריט (החלק שנפתח ונסגר במובייל) – מוצאים את הדיב הראשי שעוטף את הקישורים
const navLinksContainer = document.getElementById("nav-links");

// Search the saved div for all the links by their class name, and save them in a list
// מחפשים בדיב ששמרנו את כל הקישורים לפי שם המחלקה, ושומרים אותם ברשימה
const navLinks = navLinksContainer.querySelectorAll(".nav-link");

// Go over the links one by one ("link" is the current link in each round)
// עוברים על הקישורים אחד-אחד-לכל קישור מפעילים פונקציה שמקבלת כפרמטר אתה קישור
navLinks.forEach(function (link) {

    // Listen for a click on the link – when clicked, the code inside the curly braces runs
    // מוסיפים מאזין לקישור שפועל בלחיצה ובלחיצה מפעיל פונקציה שובדקת אם התפריט סגור או פתוח
    link.addEventListener("click", function () {
        // Only close if the menu is currently open (small screens)
        //בודקים אם התפריט פתוח- עוברים על רשימת המחלקות שבדיב(קלאס ליסט), ובודקים אם יש מחלקה בשם שואו
        if (navLinksContainer.classList.contains("show")) {
            //אם כן סוגרים אותו
            bootstrap.Collapse.getOrCreateInstance(navLinksContainer).hide();
        }
    });
});
