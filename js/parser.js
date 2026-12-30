export function parseExamNotes(t) {
  const lines = t.split("\n").map(l => l.trim()).filter(Boolean);
  if (!lines.length) throw new Error("沒有可解析的資料");
  return lines.map((l, i) => {
    const p = l.split("|").map(x => x.trim());
    if (p.length < 4) throw new Error(`第 ${i + 1} 行欄位不足`);
    const [sc, ty, pr, pl, ex] = p;
    const [subject = "未分類", chapter = "一般"] = sc.split("/").map(s => s.trim());
    const type = ty.toUpperCase();
    if (type === "MCQ") {
      const options = pl.split(",").map(o => o.trim()).filter(Boolean);
      const answerIndex = Number.parseInt(ex, 10);
      if (options.length < 2 || Number.isNaN(answerIndex) || answerIndex < 0 || answerIndex >= options.length) {
        throw new Error(`第 ${i + 1} 行選擇題格式錯誤`);
      }
      return { subject, chapter, type: "MCQ", prompt: pr, options, answerIndex };
    }
    if (type === "QA" || type === "FILL") return { subject, chapter, type, prompt: pr, answerText: pl };
    throw new Error(`第 ${i + 1} 行不支援題型 ${ty}`);
  });
}
