// The delivery note of question 3 on a phone. It stays under the menu while scrolling, so the learner sees it together with the question.
// On bigger screens this note is hidden, and the regular note that quiz.js builds is shown.
// This file only fills the note and puts it in its place. The CSS makes it stay at the top, and Bootstrap opens and closes it
// תעודת המשלוח של שאלה 3 בטלפון: היא מרחפת מתחת לתפריט יחד עם פס שפותח וסוגר אותה,
// כך שרואים ביחד את התעודה ואת החלק שבו הלומד נמצא. היא מתחילה פתוחה.
// בטלפון בלבד – במחשב ובטאבלט התעודה במקום הרגיל שלה (קובץ הבוחן בונה אותה שם, ובוטסטרפ מסתיר אותה בטלפון).
// אין כאן כמעט קוד: הריחוף הוא מיקום דביק (קובץ העיצוב חלק 8),
// ובוטסטרפ פותח וסוגר את התעודה ומציג את חלונית המסך המלא, לפי המאפיינים שלו בקובץ העמוד.
// הקובץ הזה רק מכניס לתוכם את התעודה, ממה שכבר קיים: הנתונים של שאלה 3 והפונקציה שבונה תעודה.
// הוא לא נוגע בתשובות או בבדיקה.

const floatingNote = document.getElementById("quiz-note");
const noteQuestionData = quizQuestions.find(function (question) {
    return question.id === "q3";
});

// Put the same note in two places: under the bar, and in the full screen window
// אותה תעודה בשני המקומות: מתחת לפס, ובחלונית המסך המלא
const noteHtml = buildDeliveryNote(noteQuestionData.deliveryNote);
document.getElementById("quiz-note-panel").innerHTML = noteHtml;
document.getElementById("quiz-note-modal-body").innerHTML = noteHtml;

// Move the note to the top of question 3. This can be done only now, after quiz.js built the questions
// הקוד בונה את השאלות, ולכן התעודה המרחפת עוברת לתוך שאלה 3 רק עכשיו: לראש החלקים שלה,
// כך שהיא מרחפת לאורך כולם ונעצרת בסוף השאלה
document.querySelector("#q3 .quiz-parts-scroll").prepend(floatingNote);
