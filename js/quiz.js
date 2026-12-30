function shuffle(a) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
export class ReviewEngine {
  constructor(q, { subject = "ALL", mode = "all", limit = 15 } = {}) {
    let p = subject === "ALL" ? q : q.filter(x => x.subject === subject);
    if (mode === "wrong") p = p.filter(x => (x.wrongCount || 0) > 0 && !x.mastered);
    if (mode === "unmastered") p = p.filter(x => !x.mastered);
    this.queue = shuffle(p).slice(0, Math.max(1, Number(limit) || 15));
    this.index = 0;
    this.correct = 0;
  }
  current() { return this.queue[this.index] || null; }
  submit(ok) { if (ok) this.correct += 1; this.index += 1; }
  isDone() { return this.index >= this.queue.length; }
  summary() {
    const total = this.queue.length;
    return { total, correct: this.correct, rate: total ? Math.round((this.correct / total) * 100) : 0 };
  }
}
