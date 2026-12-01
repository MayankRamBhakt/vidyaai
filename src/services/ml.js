// On-device machine learning + maths (RSBVP Sub-themes 1 & 3). No server needed.
export const mean = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0);
const clamp = (v) => Math.max(0, Math.min(100, v));
export const todayStr = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Simple least-squares line y = m*x + c
export function linreg(xs, ys) {
  if (xs.length < 2) return { m: 0, c: ys[0] || 0 };
  const mx = mean(xs), my = mean(ys);
  let num = 0, den = 0;
  xs.forEach((x, i) => { num += (x - mx) * (ys[i] - my); den += (x - mx) ** 2; });
  const m = den ? num / den : 0;
  return { m, c: my - m * mx };
}

// Multivariate linear regression trained by gradient descent (retrained live on every data change)
export function fitModel(X, y, iters = 4000, lr = 0.3) {
  const n = X.length, d = X[0].length;
  let w = new Array(d).fill(0), b = 0;
  const pred = (x) => x.reduce((s, v, j) => s + v * w[j], b);
  for (let k = 0; k < iters; k++) {
    const gw = new Array(d).fill(0); let gb = 0;
    for (let i = 0; i < n; i++) {
      const e = pred(X[i]) - y[i];
      gb += e; for (let j = 0; j < d; j++) gw[j] += e * X[i][j];
    }
    b -= (lr * gb) / n;
    for (let j = 0; j < d; j++) w[j] -= (lr * gw[j]) / n;
  }
  const my = mean(y);
  const ssRes = X.reduce((s, x, i) => s + (y[i] - pred(x)) ** 2, 0);
  const ssTot = y.reduce((s, v) => s + (v - my) ** 2, 0);
  return { w, b, n, r2: ssTot ? 1 - ssRes / ssTot : 0, predict: pred };
}

export function attendanceByDate(attendance) {
  const g = {};
  attendance.forEach((a) => { (g[a.date] = g[a.date] || []).push(a.present ? 1 : 0); });
  return Object.keys(g).sort().map((date) => ({ date, pct: Math.round(100 * mean(g[date])) }));
}

export function studentFeatures(students, attendance, marks) {
  return students.map((s) => {
    const att = attendance.filter((a) => a.studentId === s.id);
    const attRate = att.length ? mean(att.map((a) => (a.present ? 1 : 0))) : 1;
    const tests = {};
    marks.filter((m) => m.studentId === s.id).forEach((m) => {
      (tests[m.test] = tests[m.test] || []).push((m.score / m.max) * 100);
    });
    const series = Object.keys(tests).map(Number).sort((a, b) => a - b).map((t) => mean(tests[t]));
    return { student: s, attRate, series, avg: mean(series) };
  });
}

// Predict each student's next-test average from (attendance rate, previous test average)
export function trainAndPredict(feats) {
  const X = [], y = [];
  feats.forEach((f) => {
    for (let t = 1; t < f.series.length; t++) { X.push([f.attRate, f.series[t - 1] / 100]); y.push(f.series[t] / 100); }
  });
  const model = X.length >= 6 ? fitModel(X, y) : null;
  const preds = feats.map((f) => {
    const n = f.series.length, last = f.series[n - 1];
    let forecast = null;
    if (model && n) forecast = clamp(model.predict([f.attRate, last / 100]) * 100);
    else if (n >= 2) { const { m, c } = linreg(f.series.map((_, i) => i), f.series); forecast = clamp(m * n + c); }
    else if (n === 1) forecast = last;
    const risk = forecast === null ? 'NA' : forecast < 40 ? 'High' : forecast < 55 ? 'Medium' : 'Low';
    const reasons = [];
    if (f.attRate < 0.75) reasons.push(`Attendance ${Math.round(f.attRate * 100)}%`);
    if (n >= 2 && last < f.series[n - 2] - 5) reasons.push('Marks falling');
    if (n && f.avg < 45) reasons.push('Low average');
    return { ...f, forecast, risk, reasons };
  });
  return { model, preds };
}
