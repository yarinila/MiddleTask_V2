// The game (section 4), stage 1 – checking packages on the conveyor and sorting them into two piles: "OK" and "not OK"
// The packages are NOT written in the HTML – this file shows them from the data in gameData.js.
// Part 1: helper functions that build the documents and the carton. Part 2: showing the current package (a 3D carton arrives on the conveyor), and the two check buttons of the phone. Part 3: turning the carton to all directions
// (dragging or arrow buttons) and enlarging the label. Part 4: opening the carton. Part 5: sounds.
// Part 6: Tzachi, the game host. Part 7: the growing piles. Part 8: the pile buttons, feedback, the next package and the end of the sorting.
// Stage 2 (the report) and the end screen are in gameReport.js – they use the results that are saved here.
// It uses functions from quiz.js (buildDeliveryNote, showFeedback), so the documents and the feedback
// look exactly like in the rest of the site.
// המשחק (מקטע 4), שלב 1 – בדיקת חבילות על המסוע ומיון שלהן לשתי ערמות: "תקין" ו"לא תקין"
// החבילות לא כתובות בקובץ העמוד – הקובץ הזה מציג אותן מהנתונים שבקובץ נתוני המשחק.
// חלק 1: פונקציות עזר שבונות את המסמכים ואת הקרטון. חלק 2: הצגת החבילה הנוכחית (קרטון תלת־ממדי מגיע על המסוע), ושני כפתורי הבדיקה של הטלפון. חלק 3: סיבוב הקרטון לכל הכיוונים
// (גרירה או כפתורי חצים) והגדלת המדבקה. חלק 4: פתיחת הקרטון. חלק 5: צלילים.
// חלק 6: צחי, המלווה של המשחק. חלק 7: הערמות שגדלות. חלק 8: כפתורי הערמות, משוב, החבילה הבאה וסוף המיון.
// שלב 2 (הדיווח) ומסך הסיום נמצאים בקובץ הדיווח – הם משתמשים בתוצאות שנשמרות כאן.
// הוא משתמש בפונקציות מקובץ הבוחן (בניית מסמך, הצגת משוב), כדי שהמסמכים והמשוב
// ייראו בדיוק כמו בשאר האתר.


// =========================================================
// 1. Helper functions for building – turn the package data into documents and a carton
// 1. פונקציות עזר לבנייה – הופכות את נתוני החבילה למסמכים ולקרטון
// =========================================================

// The shipping label of a package: the same 8 fields as the label in section 1
// מדבקת המשלוח של חבילה: אותם 8 שדות כמו המדבקה במקטע 1
function buildPackageLabel(label) {
    return buildDeliveryNote({
        title: "מדבקת משלוח",
        rows: [
            { label: "ספק",       value: label.supplier,    wide: true, english: true },
            { label: "מס' הזמנה", value: label.orderNumber, english: true },
            { label: "מק\"ט",      value: label.sku,         english: true },
            { label: "קרטון",     value: label.carton },
            { label: "כמות",      value: label.quantity },
            { label: "תכולה",     value: label.product,     wide: true },
            { label: "ברקוד",     value: label.barcode,     wide: true, barcode: true },
            { label: "יעד",       value: label.destination, wide: true }
        ]
    });
}

// The purchase order: what we ordered (always shown on the inspection desk, to compare).
// It looks like an office form on a clipboard – a header with the order number and a Bootstrap table – so it is not confused with the shipping label
// הזמנת הרכש: מה הזמנו (תמיד מוצגת על שולחן הבדיקה, כדי להשוות).
// היא נראית כמו טופס משרדי על לוח כתיבה – כותרת עם מספר ההזמנה וטבלה של בוטסטרפ – כדי שלא יתבלבלו בינה לבין מדבקת המשלוח
function buildPurchaseOrder(order) {
    return `
        <div class="game-order-sheet">
            <div class="game-order-header">
                <h4 class="game-order-title">הזמנת רכש</h4>
                <p class="game-order-number">מס' הזמנה: <span lang="en">${order.number}</span></p>
            </div>
            <table class="table game-order-table">
                <thead>
                    <tr>
                        <th scope="col" class="w-25">מק"ט</th>
                        <th scope="col" class="w-50">מוצר</th>
                        <th scope="col" class="w-25">כמות</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td lang="en">${order.sku}</td>
                        <td>${order.product}</td>
                        <td>${order.quantity}</td>
                    </tr>
                </tbody>
            </table>
        </div>`;
}

// The printed details on the sides of the carton (decorative, hidden from screen readers):
// right side = packing tape and a barcode sticker; back = "this side up" arrows; left side = a hand hole and packing tape;
// top = the box cutter and the slit it cuts, and the inside of the box with a contents slip – the real contents of the package
// (shown only when the carton is opened; screen readers hear the contents in the side name)
// הפרטים המודפסים על צדי הקרטון (קישוט, מוסתר מקורא המסך):
// צד ימין = סרט הדבקה ומדבקת ברקוד; גב = חצים "הצד הזה למעלה"; צד שמאל = חור אחיזה וסרט הדבקה;
// מכסה = סכין החיתוך והחריץ שהוא חותך, והפנים של הקופסה עם פתק תכולה – התכולה האמיתית של החבילה
// (מוצגים רק כשפותחים את הקרטון; קורא המסך משמיע את התכולה בשם הצד)
function buildCartonDecor(gamePackage, sideName) {
    if (sideName === "top") {
        return `
            <div class="game-carton-slit"></div>
            <div class="game-carton-cutter"></div>
            <div class="game-carton-inside">
                <div class="game-carton-slip">
                    <p class="game-carton-slip-title">תכולה</p>
                    <p class="game-carton-slip-text">${gamePackage.contents}</p>
                </div>
            </div>`;
    }
    if (sideName === "side") {
        return `
            <div class="game-carton-tape"></div>
            <div class="game-carton-barcode">
                <div class="game-carton-barcode-bars"></div>
                <span class="game-carton-barcode-digits">${gamePackage.label.barcode}</span>
            </div>`;
    }
    if (sideName === "back") {
        return `
            <svg class="game-carton-arrows" viewBox="0 0 60 52" focusable="false">
                <path d="M15 44 V10 M6 20 L15 6 L24 20 M45 44 V10 M36 20 L45 6 L54 20 M4 48 H56"></path>
            </svg>`;
    }
    if (sideName === "otherSide") {
        return `
            <div class="game-carton-handle"></div>
            <div class="game-carton-tape"></div>`;
    }
    return "";
}

// One side of the carton: the front has the small label; the other sides have printed details;
// a damaged side also has a tear. data-side tells the CSS where to place this side on the 3D box
// צד אחד של הקרטון: בחזית יש את המדבקה הקטנה; בשאר הצדדים יש פרטים מודפסים;
// בצד פגום יש גם קרע. המאפיין אומר לעיצוב איפה למקם את הצד הזה בקופסה התלת־ממדית
function buildCartonSide(gamePackage, side) {
    let sideContent = "";

    if (side.name === "front") {
        sideContent = `
            <div class="game-carton-label">
                ${buildPackageLabel(gamePackage.label)}
            </div>`;
    } else {
        sideContent = `<div class="game-carton-decor" aria-hidden="true">${buildCartonDecor(gamePackage, side.name)}</div>`;
    }

    if (gamePackage.damagedSide === side.name) {
        sideContent += `<div class="game-carton-damage" role="img" aria-label="${gameMessages.damageText}"></div>`;
    }

    return `<div class="game-carton-side" data-side="${side.name}">${sideContent}</div>`;
}

// The carton: an outer part that moves (arriving, shaking, flying to a pile) and the 3D box with its 6 sides, which turns
// הקרטון: חלק חיצוני שזז (הגעה, רעידה, תעופה לערמה) והקופסה התלת־ממדית עם 6 הצדדים שלה, שמסתובבת
function buildCarton(gamePackage) {
    let sides = "";
    gameMessages.cartonSides.forEach(function (side) {
        sides += buildCartonSide(gamePackage, side);
    });

    return `
        <div class="game-carton">
            <div class="game-carton-box">${sides}</div>
        </div>`;
}


// =========================================================
// 2. Showing the current package
// 2. הצגת החבילה הנוכחית
// =========================================================

// The place of the current package in the list (the list starts from 0, so package 1 is place 0)
// המקום של החבילה הנוכחית ברשימה (הרשימה מתחילה מ-0, ולכן חבילה 1 נמצאת במקום 0)
let currentPackageIndex = 0;

// The places in the HTML that the JS uses
// המקומות בקובץ העמוד שהקוד משתמש בהם
const gameStation = document.getElementById("game-station");
const gameCartonPlace = document.getElementById("game-carton");
const gameOrderPlace = document.getElementById("game-order");
const gameSideName = document.getElementById("game-side-name");
const gameProgress = document.getElementById("game-progress");

// The numbered progress circles (the same design as the guided walkthrough): one circle for each package or report, with its number inside.
// The circles up to the current one are full, and the current one is bigger. total = 0 removes the circles (the end screen).
// counterText ("package 2 of 6") is what screen readers say; the numbers in the circles are only for the eye.
// gameReport.js calls it too, for the reports
// עיגולי ההתקדמות הממוספרים (אותו עיצוב כמו בסיור המודרך): עיגול לכל חבילה או דיווח, עם המספר שלו בפנים.
// העיגולים עד הנוכחי מלאים, והנוכחי גדול יותר. סך הכול 0 מוחק את העיגולים (מסך הסיום).
// טקסט המונה ("חבילה 2 מתוך 6") הוא מה שקורא המסך אומר; המספרים בעיגולים רק לעין.
// גם קובץ הדיווח קורא לה, בשביל הדיווחים
function showGameProgress(current, total, counterText) {
    let dots = "";
    for (let dotNumber = 1; dotNumber <= total; dotNumber++) {
        const doneClass = dotNumber <= current ? " is-done" : "";
        const currentClass = dotNumber === current ? " is-current" : "";
        dots = dots + `<span class="guide-dot${doneClass}${currentClass}" aria-hidden="true">${dotNumber}</span>`;
    }
    gameProgress.innerHTML = dots;
    gameProgress.hidden = total === 0;
    gameProgress.setAttribute("aria-valuenow", current);
    gameProgress.setAttribute("aria-valuemax", total);
    gameProgress.setAttribute("aria-valuetext", counterText);
}

// How long a carton move takes (arriving, flying to a pile, shaking) – the same as --duration-slow in the CSS
// כמה זמן לוקחת תנועה של קרטון (הגעה, תעופה לערמה, רעידה) – אותו זמן כמו משתנה המהירות האיטית בעיצוב
const CARTON_MOVE_TIME = 520;

// true while the carton is moving – then turning, opening and the pile buttons do nothing
// אמת כל עוד הקרטון בתנועה – ואז הסיבוב, הפתיחה וכפתורי הערמות לא עושים כלום
let isCartonBusy = false;

// true after the current carton was opened, and true after a wrong pile was chosen for the current package
// אמת אחרי שהקרטון הנוכחי נפתח, ואמת אחרי שנבחרה ערמה שגויה לחבילה הנוכחית
let isCartonOpen = false;
let hadMistakeOnPackage = false;

// The open button
// כפתור הפתיחה
const gameOpenButton = document.getElementById("game-open-button");

// The carton that is shown now, and its 3D box (they are built again for every package)
// הקרטון שמוצג עכשיו, והקופסה התלת־ממדית שלו (הם נבנים מחדש לכל חבילה)
function getCarton() {
    return gameCartonPlace.querySelector(".game-carton");
}

function getCartonBox() {
    return gameCartonPlace.querySelector(".game-carton-box");
}

// The package whose carton is in the station now (the side names read its damage and contents)
// החבילה שהקרטון שלה נמצא עכשיו בעמדה (שמות הצדדים קוראים ממנה את הנזק ואת התכולה)
let cartonPackage = null;

// Put a new closed carton of a package in the station, with its front facing the learner.
// gameReport.js calls it too, for the carton window of the report
// מכניסים לעמדה קרטון חדש וסגור של חבילה, עם החזית מול הלומדת.
// גם קובץ הדיווח קורא לה, בשביל חלונית הקרטון של הדיווח
function placeCarton(gamePackage) {
    cartonPackage = gamePackage;
    gameCartonPlace.innerHTML = buildCarton(gamePackage);
    isCartonOpen = false;
    isCartonBusy = false;
    gameOpenButton.disabled = false;
    turnX = 0;
    turnY = 0;
    applyTurn();
    showFacingSideName();
}

// Show everything for the current package: the progress circles, the carton (front first), the purchase order,
// the label for the phone, and on a phone the carton check first.
// The conveyor runs while the carton arrives, and stops when it reaches the middle
// מציגים את כל מה ששייך לחבילה הנוכחית: עיגולי ההתקדמות, הקרטון (קודם החזית), הזמנת הרכש,
// המדבקה בשביל הטלפון, ובטלפון קודם בדיקת הקרטון.
// המסוע נע בזמן שהקרטון מגיע, ונעצר כשהוא מגיע לאמצע
function showPackage() {
    const gamePackage = gamePackages[currentPackageIndex];

    // The progress circles, and the counter text from the data file for screen readers (replace {current} and {total} with numbers)
    // עיגולי ההתקדמות, וטקסט המונה מקובץ הנתונים בשביל קורא המסך (מחליפים את המקומות של החבילה הנוכחית ושל הסך הכול במספרים)
    const counterText = gameMessages.counter
        .replace("{current}", currentPackageIndex + 1)
        .replace("{total}", gamePackages.length);
    showGameProgress(currentPackageIndex + 1, gamePackages.length, counterText);

    placeCarton(gamePackage);
    gameOrderPlace.innerHTML = buildPurchaseOrder(gamePackage.order);
    document.getElementById("game-mobile-label").innerHTML = buildPackageLabel(gamePackage.label);
    showMobileTab("carton");

    // A new package has no mistakes yet
    // לחבילה חדשה עוד אין טעויות
    hadMistakeOnPackage = false;

    isCartonBusy = true;
    gameStation.classList.add("is-moving");
    getCarton().classList.add("is-arriving");
    setTimeout(function () {
        gameStation.classList.remove("is-moving");
        getCarton().classList.remove("is-arriving");
        isCartonBusy = false;
    }, CARTON_MOVE_TIME);
}


// Phone only: the two check buttons (carton / data). The chosen check is written on the stage (data-tab),
// and the CSS shows only its parts; the chosen button is pressed (aria-pressed) and the line under the buttons changes.
// Every new package starts with the carton
// רק בטלפון: שני כפתורי הבדיקה (קרטון / נתונים). הבדיקה שנבחרה נכתבת על השלב,
// והעיצוב מציג רק את החלקים שלה; הכפתור שנבחר לחוץ והשורה מתחת לכפתורים מתחלפת.
// כל חבילה חדשה מתחילה בקרטון
const gameTabButtons = document.querySelectorAll(".game-tab");

function showMobileTab(tabName) {
    document.getElementById("game-sorting-stage").dataset.tab = tabName;
    gameTabButtons.forEach(function (button) {
        button.setAttribute("aria-pressed", button.dataset.tab === tabName);
    });
    document.getElementById("game-tab-hint").textContent = gameMessages.tabHints[tabName];
}

gameTabButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        showMobileTab(button.dataset.tab);
    });
});


// =========================================================
// 3. Turning the carton to all directions (dragging with mouse, touch or pen, or the arrow buttons) and enlarging the label
// 3. סיבוב הקרטון לכל הכיוונים (גרירה בעכבר, במגע או בעט, או כפתורי החצים) והגדלת המדבקה
// =========================================================

// How much the box is turned now, in degrees: turnX = up and down, turnY = right and left
// בכמה מעלות הקופסה מסובבת עכשיו: הראשון = למעלה ולמטה, השני = ימינה ושמאלה
let turnX = 0;
let turnY = 0;

// The direction each side faces (x = right, y = down, z = toward the learner). Used to know which side faces the learner
// הכיוון שכל צד פונה אליו (ימינה, למטה, ולכיוון הלומדת). משמש כדי לדעת איזה צד מול הלומדת
const CARTON_SIDE_DIRECTIONS = {
    front:     [0, 0, 1],
    back:      [0, 0, -1],
    side:      [1, 0, 0],
    otherSide: [-1, 0, 0],
    top:       [0, -1, 0],
    bottom:    [0, 1, 0]
};

// Turn the box: the CSS reads the two variables and turns the box by them
// סיבוב הקופסה: העיצוב קורא את שני המשתנים ומסובב את הקופסה לפיהם
function applyTurn() {
    getCartonBox().style.setProperty("--turn-x", turnX + "deg");
    getCartonBox().style.setProperty("--turn-y", turnY + "deg");
}

// Which side faces the learner now: a little math that turns the "toward the learner" direction back by the box turn
// איזה צד מול הלומדת עכשיו: קצת חשבון שמסובב בחזרה את הכיוון "לכיוון הלומדת" לפי הסיבוב של הקופסה
function findFacingSide() {
    const radiansX = turnX * Math.PI / 180;
    const radiansY = turnY * Math.PI / 180;
    const facing = [
        Math.round(-Math.sin(radiansY) * Math.cos(radiansX)),
        Math.round(Math.sin(radiansX)),
        Math.round(Math.cos(radiansY) * Math.cos(radiansX))
    ];

    return gameMessages.cartonSides.find(function (side) {
        const direction = CARTON_SIDE_DIRECTIONS[side.name];
        return direction[0] === facing[0] && direction[1] === facing[1] && direction[2] === facing[2];
    });
}

// Show the name of the side that faces the learner (with the damage, for screen readers too)
// הצגת השם של הצד שמול הלומדת (יחד עם הנזק, גם בשביל קורא המסך)
function showFacingSideName() {
    const gamePackage = cartonPackage;
    const side = findFacingSide();
    let sideText = side.title;

    if (side.name === "top" && isCartonOpen) {
        // An open top: a short name on the screen (the contents are on the slip inside the box),
        // and what is inside only for screen readers (Bootstrap visually-hidden)
        // מכסה פתוח: שם קצר על המסך (התכולה כתובה על הפתק שבתוך הקופסה),
        // ומה יש בפנים רק בשביל קורא המסך (מחלקה של בוטסטרפ שמסתירה מהעין)
        const contentsText = gameMessages.openedContents.replace("{contents}", gamePackage.contents);
        sideText = gameMessages.openedSide + `<span class="visually-hidden">${contentsText}</span>`;
    } else if (gamePackage.damagedSide === side.name) {
        sideText = sideText + " – " + gameMessages.damageText;
    }
    gameSideName.innerHTML = sideText;
}

// After turning: the box settles on the nearest side (whole quarters of a turn), and its name is shown
// אחרי סיבוב: הקופסה מתיישבת על הצד הקרוב (רבעי סיבוב שלמים), והשם שלו מוצג
function settleTurn() {
    turnX = Math.round(turnX / 90) * 90;
    turnY = Math.round(turnY / 90) * 90;
    applyTurn();
    showFacingSideName();
}

// The arrow buttons: each one turns the box a quarter turn (also for keyboard users)
// כפתורי החצים: כל אחד מסובב את הקופסה ברבע סיבוב (גם למשתמשי מקלדת)
document.querySelectorAll(".game-turn-button").forEach(function (button) {
    button.addEventListener("click", function () {
        if (isCartonBusy) {
            return;
        }
        turnX = turnX + Number(button.dataset.turnX);
        turnY = turnY + Number(button.dataset.turnY);
        settleTurn();
    });
});

// How many pixels the pointer moves before it counts as dragging, and how many degrees each pixel turns the box
// כמה פיקסלים המצביע זז עד שזה נחשב גרירה, ובכמה מעלות כל פיקסל מסובב את הקופסה
const DRAG_START_DISTANCE = 6;
const DEGREES_PER_PIXEL = 0.5;

// The drag state: where it started, how the box was turned at the start, whether it really moved, and whether it started on the label
// מצב הגרירה: איפה היא התחילה, איך הקופסה הייתה מסובבת בהתחלה, האם באמת זזה, והאם היא התחילה על המדבקה
let isDragging = false;
let hasDragMoved = false;
let dragStartX = 0;
let dragStartY = 0;
let dragStartTurnX = 0;
let dragStartTurnY = 0;
let pressedOnLabel = false;

// Grab: start dragging (the carton "catches" the pointer, so it keeps getting the moves even outside it)
// תפיסה: מתחילים לגרור (הקרטון "תופס" את המצביע, כדי לקבל את התנועות גם מחוץ לו)
gameCartonPlace.addEventListener("pointerdown", function (event) {
    const carton = event.target.closest(".game-carton");
    if (carton === null || isCartonBusy) {
        return;
    }
    isDragging = true;
    hasDragMoved = false;
    dragStartX = event.clientX;
    dragStartY = event.clientY;
    dragStartTurnX = turnX;
    dragStartTurnY = turnY;
    pressedOnLabel = event.target.closest(".game-carton-label") !== null;
    carton.setPointerCapture(event.pointerId);
});

// Move: the box turns after the pointer – sideways turns it right and left, up and down turns it up and down
// תנועה: הקופסה מסתובבת אחרי המצביע – לצדדים מסובב ימינה ושמאלה, למעלה ולמטה מסובב למעלה ולמטה
gameCartonPlace.addEventListener("pointermove", function (event) {
    if (!isDragging) {
        return;
    }
    const movedX = event.clientX - dragStartX;
    const movedY = event.clientY - dragStartY;

    // A very small move is still a click (for example, on the label)
    // תזוזה קטנה מאוד היא עדיין לחיצה (למשל על המדבקה)
    if (!hasDragMoved && Math.abs(movedX) < DRAG_START_DISTANCE && Math.abs(movedY) < DRAG_START_DISTANCE) {
        return;
    }

    // While dragging, the box follows the pointer right away (no smooth transition)
    // בזמן גרירה, הקופסה עוקבת אחרי המצביע מיד (בלי מעבר רך)
    hasDragMoved = true;
    getCartonBox().classList.add("is-dragging");
    turnX = dragStartTurnX - movedY * DEGREES_PER_PIXEL;
    turnY = dragStartTurnY + movedX * DEGREES_PER_PIXEL;
    applyTurn();
});

// Release: after a drag the box settles on the nearest side; a click on the label without moving enlarges it
// שחרור: אחרי גרירה הקופסה מתיישבת על הצד הקרוב; לחיצה על המדבקה בלי להזיז מגדילה אותה
function endDrag() {
    if (!isDragging) {
        return;
    }
    isDragging = false;

    if (hasDragMoved) {
        getCartonBox().classList.remove("is-dragging");
        settleTurn();
    } else if (pressedOnLabel) {
        openLabelZoom();
    }
}

gameCartonPlace.addEventListener("pointerup", endDrag);

// The browser stopped the drag (for example, a phone call) – the same as releasing
// הדפדפן עצר את הגרירה (למשל שיחת טלפון) – כמו שחרור
gameCartonPlace.addEventListener("pointercancel", function () {
    pressedOnLabel = false;
    endDrag();
});

// The enlarged label: a Bootstrap modal, filled with the label of the current package and, next to it, its purchase order
// (so the learner can compare them while the label is big)
// המדבקה המוגדלת: חלונית של בוטסטרפ, שמתמלאת במדבקה של החבילה הנוכחית ולידה הזמנת הרכש שלה
// (כדי שהלומדת תוכל להשוות ביניהן בזמן שהמדבקה גדולה)
const gameLabelModal = new bootstrap.Modal(document.getElementById("game-label-modal"));

function openLabelZoom() {
    // Inside the carton window of the report the label is not enlarged (only one window at a time)
    // בתוך חלונית הקרטון של הדיווח לא מגדילים את המדבקה (רק חלונית אחת בכל פעם)
    if (gameStation.closest(".modal") !== null) {
        return;
    }
    const gamePackage = gamePackages[currentPackageIndex];
    document.getElementById("game-label-modal-body").innerHTML = buildPackageLabel(gamePackage.label);
    document.getElementById("game-label-modal-order").innerHTML = buildPurchaseOrder(gamePackage.order);
    gameLabelModal.show();
}

// The "enlarge label" button in the button bar under the station (also for keyboard users)
// כפתור "הגדלת מדבקה" בפס הכפתורים שמתחת לעמדה (גם למשתמשי מקלדת)
document.getElementById("game-zoom-label-button").addEventListener("click", openLabelZoom);


// =========================================================
// 4. Opening the carton: turn it to the top, the box cutter cuts the tape, and the flaps open
// 4. פתיחת הקרטון: מסובבים אותו למכסה, סכין החיתוך חותך את סרט ההדבקה, והדשים נפתחים
// =========================================================

// How long the turn to the top takes, and how long the cutting takes – the same as --duration-base and the cutting animation in the CSS
// כמה זמן לוקח הסיבוב למכסה, וכמה זמן לוקח החיתוך – אותם זמנים כמו בעיצוב
const TURN_TIME = 280;
const CUT_TIME = 900;

// Opening takes 3 steps, one after the other. Nothing happens if the carton is moving or already open
// הפתיחה היא ב-3 שלבים, אחד אחרי השני. לא קורה כלום אם הקרטון בתנועה או כבר פתוח
function openCarton() {
    if (isCartonBusy || isCartonOpen) {
        return;
    }
    isCartonBusy = true;

    // 1. Turn the box so its top faces the learner
    // 1. מסובבים את הקופסה כך שהמכסה מול הלומדת
    turnX = -90;
    turnY = 0;
    applyTurn();

    // 2. The box cutter slides along the tape
    // 2. סכין החיתוך מחליק לאורך סרט ההדבקה
    setTimeout(function () {
        getCarton().classList.add("is-cutting");
        playSound("cut");
    }, TURN_TIME);

    // 3. The flaps open: the inside is shown with the contents slip, and the contents are written in the side name
    // 3. הדשים נפתחים: רואים את הפנים עם פתק התכולה, והתכולה נכתבת בשם הצד
    setTimeout(function () {
        getCarton().classList.remove("is-cutting");
        getCarton().classList.add("is-open");
        playSound("open");
        isCartonOpen = true;
        gameOpenButton.disabled = true;
        showFacingSideName();
        isCartonBusy = false;
    }, TURN_TIME + CUT_TIME);
}

gameOpenButton.addEventListener("click", openCarton);


// =========================================================
// 5. Sounds: short, soft tones made by the browser (Web Audio API – no sound files), with a button to turn them off
// 5. צלילים: צלילים קצרים ועדינים שהדפדפן יוצר (בלי קבצי שמע), עם כפתור לכבות אותם
// =========================================================

// Each sound is a list of notes: [frequency (Hz), start (seconds from now), length (seconds)]
// כל צליל הוא רשימה של תווים: [תדר, התחלה (שניות מעכשיו), אורך (שניות)]
const GAME_SOUNDS = {
    correct: [[660, 0, 0.12], [880, 0.12, 0.2]],
    wrong:   [[220, 0, 0.28]],
    land:    [[140, 0, 0.12]],
    cut:     [[1300, 0, 0.06], [1100, 0.15, 0.06], [1300, 0.3, 0.06], [1100, 0.45, 0.06]],
    open:    [[520, 0, 0.1], [700, 0.08, 0.12]]
};

// Are the sounds on (the sound button changes it), and the browser's audio (created on the first sound)
// האם הצלילים פועלים (כפתור הצליל משנה את זה), והשמע של הדפדפן (נוצר בצליל הראשון)
let isSoundOn = true;
let gameAudio = null;

// Play one sound from the list, note after note. When the sounds are off, nothing is played
// השמעת צליל אחד מהרשימה, תו אחרי תו. כשהצלילים כבויים לא מושמע כלום
function playSound(soundName) {
    if (!isSoundOn) {
        return;
    }

    // The browser allows sound only after the user did something, so the audio is created on the first sound
    // הדפדפן מרשה צליל רק אחרי שהמשתמשת עשתה משהו, ולכן השמע נוצר בצליל הראשון
    if (gameAudio === null) {
        gameAudio = new AudioContext();
    }

    GAME_SOUNDS[soundName].forEach(function (note) {
        const tone = gameAudio.createOscillator();
        const volume = gameAudio.createGain();
        const startTime = gameAudio.currentTime + note[1];

        tone.type = soundName === "wrong" ? "triangle" : "sine";
        tone.frequency.value = note[0];

        // Quiet, and fading out quickly
        // שקט, ונעלם מהר
        volume.gain.setValueAtTime(0.08, startTime);
        volume.gain.exponentialRampToValueAtTime(0.001, startTime + note[2]);

        tone.connect(volume);
        volume.connect(gameAudio.destination);
        tone.start(startTime);
        tone.stop(startTime + note[2]);
    });
}

// The sound button (an icon only): turns the sounds on and off. The icon shows the current state,
// and for screen readers the button is "sound" and pressed / not pressed (aria-pressed)
// כפתור הצליל (אייקון בלבד): מפעיל ומכבה את הצלילים. האייקון מראה מה המצב עכשיו,
// ועבור קורא המסך הכפתור נקרא "צליל" והוא לחוץ או לא לחוץ
const gameSoundButton = document.getElementById("game-sound-button");

gameSoundButton.addEventListener("click", function () {
    isSoundOn = !isSoundOn;
    gameSoundButton.textContent = isSoundOn ? gameMessages.soundOn : gameMessages.soundOff;
    gameSoundButton.setAttribute("aria-pressed", isSoundOn);
});


// =========================================================
// 6. Tzachi, the game host: his face and his speech bubble
// 6. צחי, המלווה של המשחק: ההבעה שלו ובועת הדיבור שלו
// =========================================================

// Tzachi's faces (the files in assets/images/tzachi). They are loaded once at the start, so changing a face does not blink
// ההבעות של צחי (הקבצים בתיקיית התמונות של צחי). הן נטענות פעם אחת בהתחלה, כדי שהחלפת הבעה לא תהבהב
const TZACHI_FACES = {
    natural:  "assets/images/tzachi/natural.png",
    happy:    "assets/images/tzachi/happy.png",
    confused: "assets/images/tzachi/confused.png"
};

Object.values(TZACHI_FACES).forEach(function (path) {
    new Image().src = path;
});

// How long Tzachi keeps a happy or confused face before he goes back to his natural face
// כמה זמן צחי נשאר שמח או מבולבל לפני שהוא חוזר להבעה הרגילה שלו
const TZACHI_FACE_TIME = 2200;

const tzachiImage = document.getElementById("game-host-image");
const tzachiIntro = document.getElementById("game-host-intro");
let tzachiFaceTimer = null;

// Tzachi says something.
// status = null: a plain line (a welcome, a guide step, a hint) – shown as text, with his natural face.
// status = a feedback status ("correct" / "wrong" / "partial" / "missing" / "invalid"): the feedback in his bubble
// (the same feedback design as the quiz), a sound, and the face that fits: right = happy, anything else = confused.
// After a while he goes back to his natural face
// צחי אומר משהו.
// בלי סטטוס: משפט רגיל (פתיחה, שלב בהדרכה, רמז) – מוצג כטקסט, עם ההבעה הרגילה שלו.
// עם סטטוס של משוב: המשוב בבועה שלו (אותו עיצוב משוב כמו בטופס), צליל, וההבעה שמתאימה: נכון = שמח, כל השאר = מבולבל.
// אחרי זמן מה הוא חוזר להבעה הרגילה
function tzachiSays(status, message) {
    clearTimeout(tzachiFaceTimer);

    if (status === null) {
        document.getElementById("game-feedback").textContent = "";
        tzachiIntro.textContent = message;
        tzachiIntro.hidden = false;
        tzachiImage.src = TZACHI_FACES.natural;
        return;
    }

    tzachiIntro.hidden = true;
    showFeedback("game", status, message);
    playSound(status === "correct" ? "correct" : "wrong");

    tzachiImage.src = status === "correct" ? TZACHI_FACES.happy : TZACHI_FACES.confused;

    // Start the "back to natural" timer (a new line cancels the old timer, at the start of the function)
    // מפעילים את הטיימר של "חזרה להבעה רגילה" (משפט חדש מבטל את הטיימר הקודם, בתחילת הפונקציה)
    tzachiFaceTimer = setTimeout(function () {
        tzachiImage.src = TZACHI_FACES.natural;
    }, TZACHI_FACE_TIME);
}


// =========================================================
// 7. The piles: the cartons pile up on each pallet
// 7. הערמות: הקרטונים נערמים על כל משטח
// =========================================================

// The places of the cartons in a pile, in the order they arrive: first the floor row, then on top of them.
// x = sideways from the middle of the pallet (in % of the pile width), row = 0 on the pallet, 1 above it, 2 on top,
// tilt = a small angle, so it looks thrown and not arranged
// המקומות של הקרטונים בערמה, לפי סדר ההגעה: קודם השורה שעל המשטח, ואז מעליהם.
// הראשון = הזזה לצד מאמצע המשטח (באחוזים מרוחב הערמה), השני = שורה (0 על המשטח, 1 מעליה, 2 למעלה),
// השלישי = זווית קטנה, כדי שזה ייראה זרוק ולא מסודר
const PILE_PLACES = [
    { x: 0,   row: 0, tilt: "1deg" },
    { x: -31, row: 0, tilt: "-3deg" },
    { x: 31,  row: 0, tilt: "2deg" },
    { x: -15, row: 1, tilt: "-6deg" },
    { x: 16,  row: 1, tilt: "5deg" },
    { x: 1,   row: 2, tilt: "-2deg" }
];

// Add a small carton to a pile, in the next free place. It waits hidden until the big carton reaches it
// הוספת קרטון קטן לערמה, במקום הפנוי הבא. הוא מחכה מוסתר עד שהקרטון הגדול מגיע אליו
function addCartonToPile(pile) {
    const stack = pile.querySelector(".game-pile-stack");
    const place = PILE_PLACES[stack.children.length % PILE_PLACES.length];

    const pileCarton = document.createElement("div");
    pileCarton.className = "game-pile-box is-waiting";
    pileCarton.style.setProperty("--pile-x", place.x);
    pileCarton.style.setProperty("--pile-row", place.row);
    pileCarton.style.setProperty("--pile-tilt", place.tilt);
    stack.appendChild(pileCarton);
    return pileCarton;
}


// =========================================================
// 8. The pile buttons, feedback, the next package and the end of the sorting
// 8. כפתורי הערמות, משוב, החבילה הבאה וסוף המיון
// =========================================================

// The game results – saved for the report stage and the end screen (gameReport.js also adds its mistakes here).
// mistakes = all the mistakes in the game; first-try problems = packages with a problem that were sent to "not OK" with no mistake;
// sorted packages = the packages in the order they were sorted
// תוצאות המשחק – נשמרות לשלב הדיווח ולמסך הסיום (גם קובץ הדיווח מוסיף לכאן את הטעויות שלו).
// טעויות = כל הטעויות במשחק; חריגות בניסיון ראשון = חבילות עם בעיה שנשלחו ל"לא תקין" בלי טעות;
// חבילות שמוינו = החבילות לפי סדר המיון
let gameMistakes = 0;
let gameFirstTryProblems = 0;
const gameSortedPackages = [];

// A click on a pile button sends the carton to that pile
// לחיצה על כפתור של ערמה שולחת את הקרטון לערמה הזו
document.querySelectorAll(".game-pile-button").forEach(function (button) {
    button.addEventListener("click", function () {
        if (!isCartonBusy) {
            sortPackage(button.dataset.pile);
        }
    });
});

// Check the chosen pile: "ok" is right only for a package with no problems, "problem" only for a package with problems
// בדיקת הערמה שנבחרה: "תקין" נכון רק לחבילה בלי בעיות, "לא תקין" רק לחבילה עם בעיות
function sortPackage(pileName) {
    const gamePackage = gamePackages[currentPackageIndex];
    const isPackageOk = gamePackage.problems.length === 0;

    if ((pileName === "ok") === isPackageOk) {
        packageSorted(pileName);
    } else {
        // Wrong pile: count the mistake, give a hint (without revealing the answer) and shake the carton
        // ערמה שגויה: סופרים טעות, נותנים רמז (בלי לחשוף את התשובה) ומרעידים את הקרטון
        gameMistakes = gameMistakes + 1;
        hadMistakeOnPackage = true;
        const message = isPackageOk ? gameMessages.actuallyOk : gameMessages.recheck;
        tzachiSays("wrong", message + " " + gamePackage.hint);
        shakeCarton();
    }
}

// Right pile: feedback, save the result, the carton flies onto the pile, and then the next package arrives
// ערמה נכונה: משוב, שמירת התוצאה, הקרטון עף אל הערמה, ואז מגיעה החבילה הבאה
function packageSorted(pileName) {
    const gamePackage = gamePackages[currentPackageIndex];
    const isLastPackage = currentPackageIndex === gamePackages.length - 1;
    const pile = document.querySelector('.game-pile[data-pile="' + pileName + '"]');

    // After the last package, add the "all done" message to the explanation
    // אחרי החבילה האחרונה, מוסיפים להסבר את הודעת הסיום
    let message = gamePackage.explanation;
    if (isLastPackage) {
        message = message + " " + gameMessages.allPackagesDone;
    }
    tzachiSays("correct", message);
    gameSortedPackages.push(gamePackage);
    if (gamePackage.problems.length > 0 && !hadMistakeOnPackage) {
        gameFirstTryProblems = gameFirstTryProblems + 1;
    }

    const pileCarton = addCartonToPile(pile);
    flyCartonToPile(pileCarton);
    setTimeout(function () {
        // The small carton lands on the pile (with a small bounce and a thud) and stays there
        // הקרטון הקטן נוחת על הערמה (עם קפיצה קטנה וחבטה) ונשאר שם
        pileCarton.classList.remove("is-waiting");
        playSound("land");
        gameStation.classList.remove("is-carton-out");
        currentPackageIndex = currentPackageIndex + 1;

        if (isLastPackage) {
            // The conveyor stops: a short pause to see the full piles, and then the message between the stages
            // המסוע נעצר: הפסקה קצרה כדי לראות את הערמות המלאות, ואז ההודעה שבין השלבים
            gameCartonPlace.innerHTML = "";
            gameSideName.textContent = "";
            setTimeout(showTransition, TZACHI_FACE_TIME);
        } else {
            showPackage();
        }
    }, CARTON_MOVE_TIME);
}

// Phone only: every stage starts from the same place – the top of the game (Tzachi and the progress), so the page does not jump
// to a different place in every stage. gameReport.js calls it too
// רק בטלפון: כל שלב מתחיל מאותו מקום – ראש המשחק (צחי וההתקדמות), כדי שהדף לא יקפוץ למקום אחר בכל שלב.
// גם קובץ הדיווח קורא לה
const phoneScreen = window.matchMedia("(max-width: 767.98px)");

function scrollToGameTop() {
    if (phoneScreen.matches) {
        document.querySelector(".game-layout").scrollIntoView({ block: "start" });
    }
}

// Between the stages: hide the sorting stage, show the "the conveyor stopped" message, and Tzachi says his line.
// The focus moves to the message, so screen readers read it
// בין השלבים: מסתירים את שלב המיון, מציגים את ההודעה "המסוע נעצר", וצחי אומר את המשפט שלו.
// הפוקוס עובר להודעה, כדי שקורא המסך יקריא אותה
function showTransition() {
    document.getElementById("game-sorting-stage").hidden = true;
    const transitionCard = document.getElementById("game-transition");
    transitionCard.hidden = false;
    transitionCard.focus({ preventScroll: phoneScreen.matches });
    scrollToGameTop();
    tzachiSays(null, gameMessages.toReport);
}

// Start (or start again) the sorting stage: empty piles, no results, Tzachi's welcome, and the first package.
// gameReport.js calls it from the "play again" button
// התחלה (או התחלה מחדש) של שלב המיון: ערמות ריקות, בלי תוצאות, הפתיחה של צחי, והחבילה הראשונה.
// קובץ הדיווח קורא לה מכפתור "משחק חוזר"
function startSorting() {
    currentPackageIndex = 0;
    gameMistakes = 0;
    gameFirstTryProblems = 0;
    gameSortedPackages.length = 0;
    document.querySelectorAll(".game-pile-stack").forEach(function (stack) {
        stack.innerHTML = "";
    });
    document.getElementById("game-sorting-stage").hidden = false;
    tzachiSays(null, gameMessages.welcome);
    showPackage();
}

// The carton flies out of the station to its place on the pile, and shrinks to the size of a pile carton.
// The CSS moves and shrinks it by three variables (--fly-x, --fly-y, --fly-scale)
// הקרטון עף מהעמדה למקום שלו בערמה, ומתכווץ לגודל של קרטון בערמה.
// העיצוב מזיז ומכווץ אותו לפי שלושה משתנים
function flyCartonToPile(pileCarton) {
    isCartonBusy = true;
    const carton = getCarton();
    const cartonBox = carton.getBoundingClientRect();
    const targetBox = pileCarton.getBoundingClientRect();

    // The distance between the center of the carton and the center of its place on the pile
    // המרחק בין מרכז הקרטון למרכז המקום שלו בערמה
    const distanceX = (targetBox.left + targetBox.width / 2) - (cartonBox.left + cartonBox.width / 2);
    const distanceY = (targetBox.top + targetBox.height / 2) - (cartonBox.top + cartonBox.height / 2);

    gameStation.classList.add("is-carton-out");
    carton.style.setProperty("--fly-x", distanceX + "px");
    carton.style.setProperty("--fly-y", distanceY + "px");
    carton.style.setProperty("--fly-scale", targetBox.width / cartonBox.width);
    carton.classList.add("is-landing");
}

// Wrong pile: the carton shakes on the conveyor and stays there for another check
// ערמה שגויה: הקרטון רועד על המסוע ונשאר שם לבדיקה נוספת
function shakeCarton() {
    isCartonBusy = true;
    getCarton().classList.add("is-shaking");

    setTimeout(function () {
        getCarton().classList.remove("is-shaking");
        isCartonBusy = false;
    }, CARTON_MOVE_TIME);
}

// Start the game when the page loads
// מתחילים את המשחק כשהעמוד נטען
startSorting();
