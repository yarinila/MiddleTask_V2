// The game (section 4), stage 1: the learner checks packages on the conveyor and sorts them into two piles, "OK" and "not OK".
// The packages are not written in the HTML. This file shows them from game-data.js.
// Parts: 1. Building the label, the order and the carton  2. Showing the current package  3. Turning the carton and enlarging the label
// 4. Opening the carton  5. Sounds  6. Tzachi  7. The piles  8. Sorting, and the end of the stage
// Stage 2 (the report) is in game-report.js, and it uses the results that are saved here.
// The delivery note and the feedback are built with functions from quiz.js, so they look the same in the whole site


// =========================================================
// 1. Building the label, the order and the carton
// =========================================================

// Build the shipping label of a package, with the same fields as the label in section 1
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

// Build the purchase order: what we ordered. It looks like a paper form, so nobody confuses it with the shipping label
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

// Build the drawings on one side of the carton: tape, barcode, arrows or a hand hole.
// The top also has what is seen when the carton opens: the cut, the knife, and a note with the real contents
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

// Build one side of the carton. The front has the label, the other sides have drawings, and a damaged side also has a tear.
// data-side tells the CSS where to put this side
function buildCartonSide(gamePackage, side) {
    let sideContent = "";

    if (side.name === "front") {
        sideContent = `
            <div class="game-carton-label">
                ${buildPackageLabel(gamePackage.label)}
                <button type="button" class="game-label-zoom d-md-none" aria-labelledby="game-zoom-label-button"></button>
            </div>`;
    } else {
        sideContent = `<div class="game-carton-decor" aria-hidden="true">${buildCartonDecor(gamePackage, side.name)}</div>`;
    }

    if (gamePackage.damagedSide === side.name) {
        sideContent += `<div class="game-carton-damage" role="img" aria-label="${gameMessages.damageText}"></div>`;
    }

    return `<div class="game-carton-side" data-side="${side.name}">${sideContent}</div>`;
}

// Build the whole carton from its 6 sides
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
// =========================================================

// The place of the current package in the list (the first one is 0)
let currentPackageIndex = 0;

// The places on the page that the game uses (game-report.js uses them too)
const gameLayout = document.querySelector(".game-layout");
const gameSortingStage = document.getElementById("game-sorting-stage");
const gameTransitionCard = document.getElementById("game-transition");
const gameStation = document.getElementById("game-station");
const gameCartonPlace = document.getElementById("game-carton");
const gameOrderPlace = document.getElementById("game-order");
const gameSideName = document.getElementById("game-side-name");
const gameProgress = document.getElementById("game-progress");

// Show the progress circles: one for each package or report. The circles up to the current one are full.
// Screen readers hear a sentence instead, like "package 2 of 6". total = 0 removes the circles.
// game-report.js uses it too
function showGameProgress(current, total, counterTemplate) {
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
    gameProgress.setAttribute("aria-valuetext", counterTemplate
        .replace("{current}", current)
        .replace("{total}", total));
}

// How long the carton moves (in milliseconds). The CSS has the same time (--duration-slow)
const CARTON_MOVE_TIME = 520;

// true while the carton is moving. Until it stops, the learner cannot turn it, open it or sort it
let isCartonBusy = false;

// Was the current carton opened, and did the learner choose a wrong pile for it
let isCartonOpen = false;
let hadMistakeOnPackage = false;

const gameOpenButton = document.getElementById("game-open-button");

// Get the carton that is shown now
function getCarton() {
    return gameCartonPlace.querySelector(".game-carton");
}

// Get the 3D box inside the carton
function getCartonBox() {
    return gameCartonPlace.querySelector(".game-carton-box");
}

// The package that the carton on the screen belongs to
let cartonPackage = null;

// Put a new closed carton in the station, with its front to the learner.
// game-report.js uses it too, for the carton window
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

// Show the current package: the progress, the carton, the order and the label. The conveyor moves until the carton arrives
function showPackage() {
    const gamePackage = gamePackages[currentPackageIndex];

    showGameProgress(currentPackageIndex + 1, gamePackages.length, gameMessages.counter);
    placeCarton(gamePackage);
    gameOrderPlace.innerHTML = buildPurchaseOrder(gamePackage.order);
    document.getElementById("game-mobile-label").innerHTML = buildPackageLabel(gamePackage.label);
    showMobileTab("carton");

    // No mistakes yet in the new package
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


// Phone only: the two buttons that choose what to check, the carton or the data
const gameTabButtons = document.querySelectorAll(".game-tab");

// Show the chosen check, mark its button and change the line of text under the buttons
function showMobileTab(tabName) {
    gameSortingStage.dataset.tab = tabName;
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
// 3. Turning the carton (by dragging or with the arrows) and enlarging the label
// =========================================================

// How much the carton is turned now, in degrees: turnX = up and down, turnY = right and left
let turnX = 0;
let turnY = 0;

// The direction of each side (right, down, toward the learner). It helps to know which side we see
const CARTON_SIDE_DIRECTIONS = {
    front:     [0, 0, 1],
    back:      [0, 0, -1],
    side:      [1, 0, 0],
    otherSide: [-1, 0, 0],
    top:       [0, -1, 0],
    bottom:    [0, 1, 0]
};

// Turn the carton on the screen. The CSS does it with these two variables
function applyTurn() {
    getCartonBox().style.setProperty("--turn-x", turnX + "deg");
    getCartonBox().style.setProperty("--turn-y", turnY + "deg");
}

// Find the side that faces the learner, by how much the carton is turned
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

// Write the name of the side we see. If it is damaged, write that too
function showFacingSideName() {
    const gamePackage = cartonPackage;
    const side = findFacingSide();
    let sideText = side.title;

    if (side.name === "top" && isCartonOpen) {
        // An open top: the screen shows a short name, and only screen readers also hear what is inside
        const contentsText = gameMessages.openedContents.replace("{contents}", gamePackage.contents);
        sideText = gameMessages.openedSide + `<span class="visually-hidden">${contentsText}</span>`;
    } else if (gamePackage.damagedSide === side.name) {
        sideText = sideText + " – " + gameMessages.damageText;
    }
    gameSideName.innerHTML = sideText;
}

// At the end of a turn: move to the nearest side and write its name
function settleTurn() {
    turnX = Math.round(turnX / 90) * 90;
    turnY = Math.round(turnY / 90) * 90;
    applyTurn();
    showFacingSideName();
}

// The arrow buttons turn the carton to the next side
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

// How far to move before it counts as dragging (in pixels), and how much the carton turns for each pixel
const DRAG_START_DISTANCE = 6;
const DEGREES_PER_PIXEL = 0.5;

// What we remember while dragging: where it started, if the carton really moved, and if it started on the label
let isDragging = false;
let hasDragMoved = false;
let dragStartX = 0;
let dragStartY = 0;
let dragStartTurnX = 0;
let dragStartTurnY = 0;
let pressedOnLabel = false;

// Start dragging. The carton keeps following the finger or the mouse, also outside it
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

// While dragging: the carton turns after the finger or the mouse
gameCartonPlace.addEventListener("pointermove", function (event) {
    if (!isDragging) {
        return;
    }
    const movedX = event.clientX - dragStartX;
    const movedY = event.clientY - dragStartY;

    // A very small move still counts as a click
    if (!hasDragMoved && Math.abs(movedX) < DRAG_START_DISTANCE && Math.abs(movedY) < DRAG_START_DISTANCE) {
        return;
    }

    // Turn right away, without a soft movement
    hasDragMoved = true;
    getCartonBox().classList.add("is-dragging");
    turnX = dragStartTurnX - movedY * DEGREES_PER_PIXEL;
    turnY = dragStartTurnY + movedX * DEGREES_PER_PIXEL;
    applyTurn();
});

// End of dragging: move to the nearest side. If the carton did not move, it was a click, and a click on the label enlarges it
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

// The browser stopped the dragging (for example, because of a phone call)
gameCartonPlace.addEventListener("pointercancel", function () {
    pressedOnLabel = false;
    endDrag();
});

// The window with the big label and the purchase order next to it, and the button that opens it on a computer
const gameLabelModalElement = document.getElementById("game-label-modal");
const gameLabelModal = new bootstrap.Modal(gameLabelModalElement);
const gameZoomLabelButton = document.getElementById("game-zoom-label-button");

// Open the window with the label and the order of the current package
function openLabelZoom() {
    const gamePackage = gamePackages[currentPackageIndex];

    // After the last package there is no label to enlarge
    if (gamePackage === undefined) {
        return;
    }
    document.getElementById("game-label-modal-body").innerHTML = buildPackageLabel(gamePackage.label);
    document.getElementById("game-label-modal-order").innerHTML = buildPurchaseOrder(gamePackage.order);
    gameLabelModal.show();
}

// The "enlarge label" button
gameZoomLabelButton.addEventListener("click", openLabelZoom);

// The magnifier on the label (phone only) opens the same window. This also works with the keyboard
gameCartonPlace.addEventListener("click", function (event) {
    if (event.target.closest(".game-label-zoom")) {
        openLabelZoom();
    }
});

// When the window closes, the focus goes back to the button that opens it on this screen:
// the magnifier on a phone, and the "enlarge label" button on a computer
gameLabelModalElement.addEventListener("hidden.bs.modal", function () {
    if (phoneScreen.matches) {
        gameCartonPlace.querySelector(".game-label-zoom").focus();
    } else {
        gameZoomLabelButton.focus();
    }
});


// =========================================================
// 4. Opening the carton
// =========================================================

// How long the turn and the cutting take (in milliseconds). The CSS has the same times (--duration-base, --duration-cut)
const TURN_TIME = 280;
const CUT_TIME = 900;

// Open the carton in 3 steps. Nothing happens if it is moving or already open
function openCarton() {
    if (isCartonBusy || isCartonOpen) {
        return;
    }
    isCartonBusy = true;

    // 1. Turn the top of the carton to the learner
    turnX = -90;
    turnY = 0;
    applyTurn();

    // 2. The knife cuts the tape
    setTimeout(function () {
        getCarton().classList.add("is-cutting");
        playSound("cut");
    }, TURN_TIME);

    // 3. The carton opens, and the note with the contents is seen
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
// 5. Sounds: short and soft. The browser makes them, so there are no sound files
// =========================================================

// The notes of each sound: [how high it is, when it starts, how long it lasts]. The times are in seconds
const GAME_SOUNDS = {
    correct: [[660, 0, 0.12], [880, 0.12, 0.2]],
    wrong:   [[220, 0, 0.28]],
    land:    [[140, 0, 0.12]],
    cut:     [[1300, 0, 0.06], [1100, 0.15, 0.06], [1300, 0.3, 0.06], [1100, 0.45, 0.06]],
    open:    [[520, 0, 0.1], [700, 0.08, 0.12]]
};

// Is the sound on, and the sound tool of the browser (created with the first sound)
let isSoundOn = true;
let gameAudio = null;

// Play one sound. Nothing is played when the sound is off
function playSound(soundName) {
    if (!isSoundOn) {
        return;
    }

    // Browsers allow sound only after the learner did something, so we create it only now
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
        volume.gain.setValueAtTime(0.08, startTime);
        volume.gain.exponentialRampToValueAtTime(0.001, startTime + note[2]);

        tone.connect(volume);
        volume.connect(gameAudio.destination);
        tone.start(startTime);
        tone.stop(startTime + note[2]);
    });
}

// The sound button. Its icon shows if the sound is on or off, and screen readers hear it too
const gameSoundButton = document.getElementById("game-sound-button");

gameSoundButton.addEventListener("click", function () {
    isSoundOn = !isSoundOn;
    gameSoundButton.textContent = isSoundOn ? gameMessages.soundOn : gameMessages.soundOff;
    gameSoundButton.setAttribute("aria-pressed", isSoundOn);
});


// =========================================================
// 6. Tzachi: his face and his speech bubble
// =========================================================

// The pictures of Tzachi's faces. They load once at the start, so the face changes without blinking
const TZACHI_FACES = {
    natural:  "assets/images/tzachi/natural.png",
    happy:    "assets/images/tzachi/happy.png",
    confused: "assets/images/tzachi/confused.png"
};

Object.values(TZACHI_FACES).forEach(function (path) {
    new Image().src = path;
});

// How long Tzachi keeps a happy or confused face (in milliseconds)
const TZACHI_FACE_TIME = 2200;

const tzachiImage = document.getElementById("game-host-image");
const tzachiIntro = document.getElementById("game-host-intro");
let tzachiFaceTimer = null;

// Tzachi says something in his bubble.
// status = null: a regular sentence, with his natural face.
// Any other status is feedback: it gets a color and a sound, and his face is happy (correct) or confused (all the rest).
// After a short time his natural face comes back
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

    // Go back to the natural face after a while
    tzachiFaceTimer = setTimeout(function () {
        tzachiImage.src = TZACHI_FACES.natural;
    }, TZACHI_FACE_TIME);
}


// =========================================================
// 7. The piles
// =========================================================

// The place of each carton in a pile: 3 at the bottom, 2 above them, and 1 on top.
// x = sideways, row = which row, tilt = a small angle, so it looks natural
const PILE_PLACES = [
    { x: 0,   row: 0, tilt: "1deg" },
    { x: -31, row: 0, tilt: "-3deg" },
    { x: 31,  row: 0, tilt: "2deg" },
    { x: -15, row: 1, tilt: "-6deg" },
    { x: 16,  row: 1, tilt: "5deg" },
    { x: 1,   row: 2, tilt: "-2deg" }
];

// Add a small carton to a pile. It stays hidden until the big carton reaches it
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
// 8. Sorting, and the end of the stage
// =========================================================

// The results of the game: all the mistakes, how many problems were found on the first try, and the packages that were sorted.
// game-report.js uses them too
let gameMistakes = 0;
let gameFirstTryProblems = 0;
const gameSortedPackages = [];

// A click on a pile button sends the carton to that pile
document.querySelectorAll(".game-pile-button").forEach(function (button) {
    button.addEventListener("click", function () {
        if (!isCartonBusy) {
            sortPackage(button.dataset.pile);
        }
    });
});

// Check if the learner chose the right pile
function sortPackage(pileName) {
    const gamePackage = gamePackages[currentPackageIndex];
    const isPackageOk = gamePackage.problems.length === 0;

    if ((pileName === "ok") === isPackageOk) {
        packageSorted(pileName);
    } else {
        // Wrong pile: count the mistake, give a hint and shake the carton
        gameMistakes = gameMistakes + 1;
        hadMistakeOnPackage = true;
        const message = isPackageOk ? gameMessages.actuallyOk : gameMessages.recheck;
        tzachiSays("wrong", message + " " + gamePackage.hint);
        shakeCarton();
    }
}

// Right pile: show feedback, save the result, move the carton to the pile and bring the next package
function packageSorted(pileName) {
    const gamePackage = gamePackages[currentPackageIndex];
    const isLastPackage = currentPackageIndex === gamePackages.length - 1;
    const pile = document.querySelector('.game-pile[data-pile="' + pileName + '"]');

    // After the last package, add a message that all the packages are done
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
        // The small carton appears on the pile
        pileCarton.classList.remove("is-waiting");
        playSound("land");
        gameStation.classList.remove("is-carton-out");
        currentPackageIndex = currentPackageIndex + 1;

        if (isLastPackage) {
            // After the last package: wait a little, and then show the message between the stages
            gameCartonPlace.innerHTML = "";
            gameSideName.textContent = "";
            setTimeout(showTransition, TZACHI_FACE_TIME);
        } else {
            showPackage();
        }
    }, CARTON_MOVE_TIME);
}

// Is it a phone screen? (game-report.js uses it too)
const phoneScreen = window.matchMedia("(max-width: 767.98px)");

// Phone only: go back to the top of the game, so every stage starts from the same place
function scrollToGameTop() {
    if (phoneScreen.matches) {
        gameLayout.scrollIntoView({ block: "start" });
    }
}

// End of the sorting: show the message between the stages.
// The focus moves to the message, so screen readers read it
function showTransition() {
    gameSortingStage.hidden = true;
    gameTransitionCard.hidden = false;
    gameTransitionCard.focus({ preventScroll: phoneScreen.matches });
    scrollToGameTop();
    tzachiSays(null, gameMessages.toReport);
}

// Start the sorting from the beginning. The "play again" button in game-report.js uses it too
function startSorting() {
    currentPackageIndex = 0;
    gameMistakes = 0;
    gameFirstTryProblems = 0;
    gameSortedPackages.length = 0;
    document.querySelectorAll(".game-pile-stack").forEach(function (stack) {
        stack.innerHTML = "";
    });
    gameSortingStage.hidden = false;
    tzachiSays(null, gameMessages.welcome);
    showPackage();
}

// Make the carton fly to its place on the pile and get smaller. The CSS moves it with these three variables
function flyCartonToPile(pileCarton) {
    isCartonBusy = true;
    const carton = getCarton();
    const cartonBox = carton.getBoundingClientRect();
    const targetBox = pileCarton.getBoundingClientRect();

    // How far the carton has to fly
    const distanceX = (targetBox.left + targetBox.width / 2) - (cartonBox.left + cartonBox.width / 2);
    const distanceY = (targetBox.top + targetBox.height / 2) - (cartonBox.top + cartonBox.height / 2);

    gameStation.classList.add("is-carton-out");
    carton.style.setProperty("--fly-x", distanceX + "px");
    carton.style.setProperty("--fly-y", distanceY + "px");
    carton.style.setProperty("--fly-scale", targetBox.width / cartonBox.width);
    carton.classList.add("is-landing");
}

// Wrong pile: the carton shakes and stays for another check
function shakeCarton() {
    isCartonBusy = true;
    getCarton().classList.add("is-shaking");

    setTimeout(function () {
        getCarton().classList.remove("is-shaking");
        isCartonBusy = false;
    }, CARTON_MOVE_TIME);
}

// Start the game when the page loads
startSorting();
