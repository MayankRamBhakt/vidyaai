import React from 'react';
import { ScrollView, View } from 'react-native';
import { C } from '../theme';
import { Card, H, T, Btn, Pill } from '../components/UI';
import { useLive } from '../services/useLive';
import { save } from '../services/db';
import { todayStr, mean } from '../services/ml';

export default function Attendance({ user }) {
  const students = useLive('students').slice().sort((a, b) => a.roll - b.roll);
  const attendance = useLive('attendance');
  const today = todayStr();
  const map = {};
  attendance.filter((a) => a.date === today).forEach((a) => { map[a.studentId] = a.present; });
  const teacher = user.role === 'teacher';
  const list = teacher ? students : students.filter((s) => s.id === user.studentId);
  const mark = (s, p) => save('attendance', { date: today, studentId: s.id, present: p }, `${today}_${s.id}`);
  const rate = (id) => { const a = attendance.filter((x) => x.studentId === id); return a.length ? Math.round(100 * mean(a.map((x) => (x.present ? 1 : 0)))) : 0; };

  return (
    <ScrollView contentContainerStyle={{ padding: 12 }}>
      <H>Attendance · {today}</H>
      {teacher && <Btn title="Mark everyone present" kind="ghost" style={{ marginBottom: 12 }} onPress={() => students.forEach((s) => mark(s, true))} />}
      {list.map((s) => (
        <Card key={s.id} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10 }}>
          <View style={{ flex: 1 }}>
            <T style={{ fontWeight: '700' }}>{s.roll}. {s.name}</T>
            <T style={{ color: C.mute, fontSize: 12 }}>Overall {rate(s.id)}%</T>
          </View>
          {teacher ? (
            <View style={{ flexDirection: 'row' }}>
              <Btn title="P" onPress={() => mark(s, true)} style={{ backgroundColor: map[s.id] === true ? C.ok : C.line, paddingHorizontal: 18, marginRight: 8 }} />
              <Btn title="A" onPress={() => mark(s, false)} style={{ backgroundColor: map[s.id] === false ? C.bad : C.line, paddingHorizontal: 18 }} />
            </View>
          ) : (
            <Pill label={map[s.id] === undefined ? 'Not marked' : map[s.id] ? 'Present' : 'Absent'} color={map[s.id] === undefined ? C.mute : map[s.id] ? C.ok : C.bad} />
          )}
        </Card>
      ))}
    </ScrollView>
  );
}
