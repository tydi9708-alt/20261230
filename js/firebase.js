import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, getDocs, addDoc, deleteDoc, doc, updateDoc, increment, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { firebaseConfig } from "./config.js";

const db = getFirestore(initializeApp(firebaseConfig));
const COL = "exam_questions";

export async function fetchQuestions() {
  const s = await getDocs(collection(db, COL));
  return s.docs.map(d => ({ id: d.id, ...d.data() }));
}
export async function saveQuestionsBatch(items) {
  await Promise.all(items.map(i => addDoc(collection(db, COL), {
    ...i, wrongCount: 0, mastered: false, createdAt: serverTimestamp()
  })));
}
export async function removeQuestion(id) {
  await deleteDoc(doc(db, COL, id));
}
export async function updateReviewResult(id, ok) {
  const ref = doc(db, COL, id);
  await updateDoc(ref, ok ? { mastered: true } : { mastered: false, wrongCount: increment(1) });
}
