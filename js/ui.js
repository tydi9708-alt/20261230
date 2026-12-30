export const UI = {
  el: {
    rawInput: document.getElementById("raw-input"),
    statusMsg: document.getElementById("status-msg"),
    totalCount: document.getElementById("total-count"),
    filterSubject: document.getElementById("filter-subject"),
    questionList: document.getElementById("question-list"),
    reviewPanel: document.getElementById("review-panel"),
    reviewProgress: document.getElementById("review-progress"),
    reviewMeta: document.getElementById("review-meta"),
    reviewPrompt: document.getElementById("review-prompt"),
    reviewOptions: document.getElementById("review-options"),
    reviewAnswer: document.getElementById("review-answer"),
    reviewActions: document.getElementById("review-actions"),
    btnReveal: document.getElementById("btn-reveal"),
    btnWrong: document.getElementById("btn-wrong"),
    btnRight: document.getElementById("btn-right"),
    reviewSummary: document.getElementById("review-summary")
  },
  setStatus(t) { this.el.statusMsg.textContent = t; },
  renderSubjects(q) {
    const prev = this.el.filterSubject.value;
    const s = [...new Set(q.map(x => x.subject || "未分類"))];
    this.el.filterSubject.innerHTML = `<option value="ALL">全部科目</option>` + s.map(x => `<option value="${x}">${x}</option>`).join("");
    if (s.includes(prev)) this.el.filterSubject.value = prev;
  },
  renderList(q, onDel) {
    this.el.totalCount.textContent = q.length;
    this.el.questionList.innerHTML = q.length ? "" : `<li class="muted">尚無題目，先在上方貼上筆記匯入。</li>`;
    q.forEach(x => {
      const li = document.createElement("li");
      li.innerHTML = `<div><span class="badge">${x.subject} / ${x.chapter}</span><span class="badge">${x.type}</span>${x.wrongCount ? `<span class="badge warn">錯 ${x.wrongCount}</span>` : ""}${x.mastered ? `<span class="badge">已熟記</span>` : ""}<div>${x.prompt}</div></div><button class="btn danger">刪除</button>`;
      li.querySelector("button").addEventListener("click", () => onDel(x.id));
      this.el.questionList.appendChild(li);
    });
  },
  showReview(s) { this.el.reviewPanel.classList.toggle("hidden", !s); },
  renderCard(q, pos, total, onMcq) {
    this.el.reviewSummary.classList.add("hidden");
    this.el.reviewProgress.textContent = `複習中 (${pos}/${total})`;
    this.el.reviewMeta.innerHTML = `<span class="badge">${q.subject} / ${q.chapter}</span><span class="badge">${q.type}</span>`;
    this.el.reviewPrompt.textContent = q.prompt;
    this.el.reviewOptions.innerHTML = "";
    this.el.reviewAnswer.classList.add("hidden");
    this.el.reviewActions.classList.remove("hidden");
    this.el.btnReveal.classList.remove("hidden");
    this.el.btnWrong.classList.add("hidden");
    this.el.btnRight.classList.add("hidden");
    if (q.type === "MCQ") {
      this.el.reviewActions.classList.add("hidden");
      q.options.forEach((o, i) => {
        const b = document.createElement("button");
        b.className = "opt-btn";
        b.textContent = `${String.fromCharCode(65 + i)}. ${o}`;
        b.addEventListener("click", () => onMcq(i));
        this.el.reviewOptions.appendChild(b);
      });
    }
  },
  revealCardAnswer(t) {
    this.el.reviewAnswer.textContent = `答案：${t}`;
    this.el.reviewAnswer.classList.remove("hidden");
    this.el.btnReveal.classList.add("hidden");
    this.el.btnWrong.classList.remove("hidden");
    this.el.btnRight.classList.remove("hidden");
  },
  renderSummary({ total, correct, rate }) {
    this.el.reviewPrompt.textContent = "";
    this.el.reviewOptions.innerHTML = "";
    this.el.reviewAnswer.classList.add("hidden");
    this.el.reviewActions.classList.add("hidden");
    this.el.reviewSummary.classList.remove("hidden");
    this.el.reviewSummary.innerHTML = `<h3>本輪完成</h3><p>正確 ${correct} / ${total}（${rate}%）</p>`;
  }
};
