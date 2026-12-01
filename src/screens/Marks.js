import React, { useState } from 'react';
import { ScrollView, View, TextInput } from 'react-native';
import { C } from '../theme';
import { Card, H, T, Btn, Chip } from '../components/UI';
import { useLive } from '../services/useLive';
import { save } from '../services/db';
import { todayStr } from '../services/ml';

const SUBJECTS = ['Maths', 'Science', 'English', 'SST'];

export default function Marks({ user }) {
  const students = useLive('students').slice().sort((a, b) => a.roll - b.roll);
  const marks = useLive('marks');
  const teacher = user.role === 'teacher';
  const [sid, setSid] = useState(null);
  const [sub, setSub] = useState('Maths');
  const [test, setTest] = useState(1);
  const [score, setScore] = useState('');
  const [msg, setMsg] = useState('');
  const target = teacher ? sid : user.studentId;

  const submit = async () => {
    const v = Number(score);
    if (!sid) return setMsg('Choose a student');
    if (score === '' || isNaN(v) || v < 0 || v > 100) return setMsg('Score must be 0 to 100');
    await save('marks', { studentId: sid, subject: sub, test, score: v, max: 100, date: todayStr() }, `${sid}_${sub}_t${test}`);
    setScore(''); setMsg('Saved ✓ (synced live)');
  };
  const rows = marks.filter((m) => m.studentId === target).sort((a, b) => a.test - b.test || a.subject.localeCompare(b.subject));
  const input = { backgroundColor: C.bg, color: C.text, borderColor: C.line, borderWidth: 1, borderRadius: 10, padding: 10, marginBottom: 10 };

  return (
    <ScrollView contentContainerStyle={{ padding: 12 }} keyboardShouldPersistTaps="handled">
      {teacher && (
        <Card>
          <H>Enter marks</H>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{students.map((s) => <Chip key={s.id} label={s.name.split(' ')[0]} active={sid === s.id} onPress={() => setSid(s.id)} />)}</View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{SUBJECTS.map((x) => <Chip key={x} label={x} active={sub === x} onPress={() => setSub(x)} />)}</View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{[1, 2, 3, 4].map((x) => <Chip key={x} label={`Test ${x}`} active={test === x} onPress={() => setTest(x)} />)}</View>
          <TextInput style={input} placeholder="Score out of 100" placeholderTextColor={C.mute} value={score} onChangeText={setScore} keyboardType="number-pad" />
          {!!msg && <T style={{ color: C.cyan, marginBottom: 8 }}>{msg}</T>}
          <Btn title="Save marks" onPress={submit} />
        </Card>
      )}
      <H>{teacher ? (sid ? 'Marks of selected student' : 'Select a student to view marks') : 'My marks'}</H>
      {rows.map((m) => (
        <Card key={m.id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 }}>
          <T>Test {m.test} · {m.subject}</T><T style={{ color: m.score < 40 ? C.bad : C.cyan, fontWeight: '800' }}>{m.score}/{m.max}</T>
        </Card>
      ))}
    </ScrollView>
  );
}
