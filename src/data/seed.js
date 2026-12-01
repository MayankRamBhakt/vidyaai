import { todayStr } from '../services/ml';

const NAMES = ['Aarav Sharma', 'Ananya Das', 'Rohan Roy', 'Priya Sen', 'Arjun Gupta', 'Sneha Ghosh',
  'Kabir Singh', 'Ishita Paul', 'Dev Mondal', 'Riya Bose', 'Sahil Khan', 'Meera Nair'];
const SUBJECTS = ['Maths', 'Science', 'English', 'SST'];
const rng = (seed) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

export function buildSeed() {
  const r = rng(42);
  const students = NAMES.map((name, i) => ({ id: 's' + (i + 1), name, roll: i + 1, cls: '8-A' }));
  const attendance = [], marks = [];
  students.forEach((s) => {
    const ability = 38 + r() * 50, attend = 0.5 + r() * 0.48, trend = (r() - 0.6) * 12;
    for (let d = 14; d >= 1; d--) {
      const dt = new Date(Date.now() - d * 864e5);
      if (dt.getDay() === 0) continue;
      attendance.push({ id: `${todayStr(dt)}_${s.id}`, date: todayStr(dt), studentId: s.id, present: r() < attend });
    }
    for (let t = 1; t <= 3; t++) SUBJECTS.forEach((sub) => {
      const score = Math.round(Math.max(5, Math.min(100, ability + (attend - 0.75) * 40 + (t - 1) * trend + (r() - 0.5) * 10)));
      marks.push({ id: `${s.id}_${sub}_t${t}`, studentId: s.id, subject: sub, test: t, score, max: 100, date: todayStr(new Date(Date.now() - (40 - t * 12) * 864e5)) });
    });
  });
  const notices = [{ id: 'n1', title: 'Welcome to VidyaAI', body: 'Attendance and marks now sync live across all devices.', by: 'Admin', ts: Date.now() }];
  return { students, attendance, marks, notices };
}
