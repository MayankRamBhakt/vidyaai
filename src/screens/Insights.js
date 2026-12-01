import React, { useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import { C } from '../theme';
import { Card, H, T, Pill, riskColor } from '../components/UI';
import { useLive } from '../services/useLive';
import { studentFeatures, trainAndPredict, attendanceByDate, linreg } from '../services/ml';

export default function Insights({ user }) {
  const students = useLive('students'), attendance = useLive('attendance'), marks = useLive('marks');
  const { model, preds } = useMemo(() => trainAndPredict(studentFeatures(students, attendance, marks)), [students, attendance, marks]);
  const trend = useMemo(() => {
    const d = attendanceByDate(attendance).slice(-10);
    if (d.length < 3) return null;
    const { m, c } = linreg(d.map((_, i) => i), d.map((x) => x.pct));
    return { slope: m, next: Math.max(0, Math.min(100, Math.round(m * d.length + c))) };
  }, [attendance]);
  const order = { High: 0, Medium: 1, Low: 2, NA: 3 };
  const list = preds.filter((p) => user.role === 'teacher' || p.student.id === user.studentId).sort((a, b) => order[a.risk] - order[b.risk]);

  return (
    <ScrollView contentContainerStyle={{ padding: 12 }}>
      <H>🧠 AI Insights (on-device ML)</H>
      <Card>
        <T style={{ fontWeight: '700', marginBottom: 4 }}>Model: linear regression, trained by gradient descent</T>
        {model ? (<>
          <T style={{ color: C.mute }}>Trained on {model.n} test transitions · R² = {model.r2.toFixed(2)}</T>
          <T style={{ color: C.mute }}>Learned effect: +10% attendance changes the predicted score by {(model.w[0] * 10).toFixed(1)} marks (previous score held equal).</T>
        </>) : <T style={{ color: C.mute }}>Not enough data yet; using simple trend-line forecasts. Add at least 2 tests per student.</T>}
        <T style={{ color: C.mute, marginTop: 4 }}>Retrains automatically whenever attendance or marks change.</T>
      </Card>
      {trend && (
        <Card>
          <T style={{ fontWeight: '700' }}>Class attendance forecast</T>
          <T style={{ color: C.mute }}>Trend {trend.slope >= 0 ? 'rising' : 'falling'} by {Math.abs(trend.slope).toFixed(1)} points/day · next school day expected around {trend.next}%</T>
        </Card>
      )}
      {list.map((p) => (
        <Card key={p.student.id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <T style={{ fontWeight: '700' }}>{p.student.name}</T><Pill label={`${p.risk} risk`} color={riskColor(p.risk)} />
          </View>
          <T style={{ color: C.mute, marginTop: 4 }}>Tests: {p.series.map((v) => Math.round(v)).join(' → ') || 'n/a'} · Attendance {Math.round(p.attRate * 100)}%</T>
          <T style={{ color: C.cyan, marginTop: 2 }}>Predicted next test: {p.forecast === null ? 'n/a' : Math.round(p.forecast) + '%'}</T>
          {!!p.reasons.length && <T style={{ color: C.warn, marginTop: 2 }}>⚠ {p.reasons.join(' · ')}</T>}
        </Card>
      ))}
    </ScrollView>
  );
}
