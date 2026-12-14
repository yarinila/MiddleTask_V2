// The delivery note of question 3 on a phone. It stays under the menu while scrolling, so the learner sees it together with the question.
// On bigger screens this note is hidden, and the regular note that quiz.js builds is shown.
// This file only fills the note and puts it in its place. The CSS makes it stay at the top, and Bootstrap opens and closes it

const floatingNote = document.getElementById("quiz-note");
const noteQuestionData = quizQuestions.find(function (question) {
    return question.id === "q3";
});

// Put the same note in two places: under the bar, and in the full screen window
const noteHtml = buildDeliveryNote(noteQuestionData.deliveryNote);
document.getElementById("quiz-note-panel").innerHTML = noteHtml;
document.getElementById("quiz-note-modal-body").innerHTML = noteHtml;

// Move the note to the top of question 3. This can be done only now, after quiz.js built the questions
document.querySelector("#q3 .quiz-parts-scroll").prepend(floatingNote);
