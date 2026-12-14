// The delivery note of question 3 on a phone: it floats under the menu together with a bar that opens and closes it,
// so the note and the part the learner is in are seen together. It starts open.
// Phone only – on a computer and a tablet the note is in its usual place (quiz.js builds it there, and Bootstrap hides it on a phone).
// There is almost no code here: the floating is position: sticky (css/style.css part 8),
// and Bootstrap opens and closes the note (collapse) and shows the full screen window (modal) by the data-bs attributes in the HTML.
// This file only fills them with the note, from what already exists: the data of question 3 (quiz-data.js) and buildDeliveryNote (quiz.js).
// It does not touch the answers or the check.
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

// The same note in both places: under the bar, and in the full screen window
// אותה תעודה בשני המקומות: מתחת לפס, ובחלונית המסך המלא
const noteHtml = buildDeliveryNote(noteQuestionData.deliveryNote);
document.getElementById("quiz-note-panel").innerHTML = noteHtml;
document.getElementById("quiz-note-modal-body").innerHTML = noteHtml;

// The questions are built by the JS, so the floating note moves into question 3 only now: to the top of its parts,
// so it floats along all of them and stops at the end of the question
// הקוד בונה את השאלות, ולכן התעודה המרחפת עוברת לתוך שאלה 3 רק עכשיו: לראש החלקים שלה,
// כך שהיא מרחפת לאורך כולם ונעצרת בסוף השאלה
document.querySelector("#q3 .quiz-parts-scroll").prepend(floatingNote);
