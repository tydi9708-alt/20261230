import { fetchQuestions, saveQuestionsBatch, removeQuestion, updateReviewResult } from "./firebase.js";
import { parseExamNotes } from "./parser.js";
import { ReviewEngine } from "./quiz.js";
import { UI } from "./ui.js";

let bank = [], engine = null;

async function syncBank() {
  UI.setStatus("同步中...");
  bank = await fetchQuestions();
  UI.renderSubjects(bank);
  const s = UI.el.filterSubject.value;
  UI.renderList(s === "ALL" ? bank : bank.filter(x => x.subject === s), handleDelete);
  UI.setStatus(`已同步 ${bank.length} 題`);
}
async function handleDelete(id) { await removeQuestion(id); await syncBank(); }

document.getElementById("btn-import").addEventListener("click", async () => {
  try {
    const items = parseExamNotes(UI.el.rawInput.value);
    await saveQuestionsBatch(items);
    UI.el.rawInput.value = "";
    await syncBank();
    UI.setStatus(`已新增 ${items.length} 題`);
  } catch (e) { UI.setStatus(e.message); }
});
document.getElementById("btn-refresh").addEventListener("click", syncBank);
UI.el.filterSubject.addEventListener("change", () => {
  const s = UI.el.filterSubject.value;
  UI.renderList(s === "ALL" ? bank : bank.filter(x => x.subject === s), handleDelete);
});
document.getElementById("btn-start-review").addEventListener("click", () => {
  engine = new ReviewEngine(bank, {
    subject: UI.el.filterSubject.value,
    mode: document.getElementById("review-mode").value,
    limit: document.getElementById("review-limit").value
  });
  if (!engine.current()) return UI.setStatus("目前篩選條件下沒有題目");
  UI.showReview(true);
  stepReview();
});
function stepReview() {
  if (engine.isDone()) return UI.renderSummary(engine.summary());
  const q = engine.current();
  UI.renderCard(q, engine.index + 1, engine.queue.length, async i => {
    const ok = i === q.answerIndex;
    await updateReviewResult(q.id, ok);
    engine.submit(ok);
    stepReview();
  });
}
UI.el.btnReveal.addEventListener("click", () => {
  const q = engine?.current();
  if (q) UI.revealCardAnswer(q.answerText);
});
async function grade(ok) {
  const q = engine?.current();
  if (!q) return;
  await updateReviewResult(q.id, ok);
  engine.submit(ok);
  stepReview();
}
UI.el.btnWrong.addEventListener("click", () => grade(false));
UI.el.btnRight.addEventListener("click", () => grade(true));
document.getElementById("btn-exit-review").addEventListener("click", () => UI.showReview(false));

syncBank().catch(e => UI.setStatus(`連線失敗：${e.message}`));
