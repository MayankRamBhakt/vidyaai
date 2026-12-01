import React, { useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import { C } from '../theme';
import { Card, H, T, Bar, Btn } from '../components/UI';
import { useLive } from '../services/useLive';
import { isLive, seedDemo } from '../services/db';
import { mean, todayStr, attendanceByDate, studentFeatures, trainAndPredict } from '../services/ml';

const Stat = ({ v, l, c }) => (
  <Card style={{ flex: 1, marginHorizontal: 4, alignItems: 'center', paddingVertical: 12 }}>
    <H style={{ color: c, fontSize: 24, marginBottom: 2 }}>{v}</H><T style={{ color: C.mute, fontSize: 11 }}>{l}</T>
  </Card>
);

export default function Dashboard({ user }) {
  const students = useLive('students'), attendance = useLive('attendance'), marks = useLive('marks');
  const feats = useMemo(() => studentFeatures(students, attendance, marks), [students, attendance, marks]);
  const { preds } = useMemo(() => trainAndPredict(feats), [feats]);
  const days = useMemo(() => attendanceByDate(attendance).slice(-7), [attendance]);
  const subj = useMemo(() => {
    const g = {}; marks.forEach((m) => { (g[m.subject] = g[m.subject] || []).push((m.score / m.max) * 100); });
    return Object.entries(g).map(([k, v]) => [k, Math.round(mean(v))]);
  }, [marks]);
  const today = attendance.filter((a) => a.date === todayStr());
  const present = today.filter((a) => a.present).length;
  const classAvg = Math.round(mean(feats.filter((f) => f.series.length).map((f) => f.avg)));
  const atRisk = preds.filter((p) => p.risk === 'High').length;

  return (
    <ScrollView contentContainerStyle={{ padding: 12 }}>
      <H>Hello, {user.name} 👋</H>
      {isLive && !students.length && user.role === 'teacher' && (
        <Card><T style={{ marginBottom: 8 }}>Your live database is empty.</T><Btn title="Load demo class (12 students)" onPress={seedDemo} /></Card>
      )}
      <View style={{ flexDirection: 'row', marginHorizontal: -4 }}>
        <Stat v={`${present}/${students.length}`} l="Present today" c={C.ok} />
        <Stat v={`${classAvg || 0}%`} l="Class average" c={C.cyan} />
        <Stat v={atRisk} l="High-risk students" c={C.bad} />
      </View>
      <Card>
        <H>Attendance, last 7 days</H>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 110 }}>
          {days.map((d) => (
            <View key={d.date} style={{ flex: 1, alignItems: 'center' }}>
              <T style={{ fontSize: 10, color: C.mute }}>{d.pct}</T>
              <View style={{ width: 22, height: d.pct * 0.8, backgroundColor: C.cyan, borderRadius: 4, marginTop: 2 }} />
              <T style={{ fontSize: 9, color: C.mute, marginTop: 3 }}>{d.date.slice(8)}/{d.date.slice(5, 7)}</T>
            </View>
          ))}
        </View>
      </Card>
      <Card>
        <H>Subject averages</H>
        {subj.map(([k, v]) => <Bar key={k} label={k} value={v} color={v < 50 ? C.warn : C.cyan} />)}
        {!subj.length && <T style={{ color: C.mute }}>No marks yet.</T>}
      </Card>
      <Card>
        <H>RSBVP 2026-27</H>
        <T style={{ color: C.mute, lineHeight: 20 }}>Main theme: Science, Technology and Innovation for a Sustainable and Viksit Bharat.{'\n'}Sub-theme 1: AI for Better Life (on-device ML predicts each student's next score).{'\n'}Sub-theme 3: Mathematical Modelling (regression, trends, risk scoring).</T>
      </Card>
    </ScrollView>
  );
}
