import React, { useState } from 'react';
import { View, Text, TextInput, Image, ScrollView } from 'react-native';
import { C } from '../theme';
import { Btn, Card, Chip, T } from '../components/UI';
import { useLive } from '../services/useLive';
import { TEACHER_PIN } from '../config';
import { isLive } from '../services/db';

export default function Login({ onDone }) {
  const students = useLive('students').slice().sort((a, b) => a.roll - b.roll);
  const [role, setRole] = useState('teacher');
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [sid, setSid] = useState(null);
  const [err, setErr] = useState('');
  const go = () => {
    if (role === 'teacher') {
      if (pin !== TEACHER_PIN) return setErr('Wrong teacher PIN');
      onDone({ role, name: name.trim() || 'Teacher' });
    } else {
      const st = students.find((x) => x.id === sid);
      if (!st) return setErr('Please select your name');
      onDone({ role, name: st.name, studentId: st.id });
    }
  };
  const input = { backgroundColor: C.bg, color: C.text, borderColor: C.line, borderWidth: 1, borderRadius: 10, padding: 10, marginBottom: 10 };
  return (
    <ScrollView contentContainerStyle={{ padding: 20, alignItems: 'center' }} keyboardShouldPersistTaps="handled">
      <Image source={require('../../assets/logo.png')} style={{ width: 130, height: 130, marginTop: 10 }} />
      <Text style={{ color: C.cyan, fontSize: 32, fontWeight: '800' }}>Vidya<Text style={{ color: '#fff' }}>AI</Text></Text>
      <T style={{ color: C.mute, marginBottom: 16 }}>Smart Teacher Portal · AI for Better Life</T>
      <Card style={{ width: '100%' }}>
        <View style={{ flexDirection: 'row' }}>
          <Chip label="Teacher" active={role === 'teacher'} onPress={() => { setRole('teacher'); setErr(''); }} />
          <Chip label="Student" active={role === 'student'} onPress={() => { setRole('student'); setErr(''); }} />
        </View>
        {role === 'teacher' ? (<>
          <TextInput style={input} placeholder="Your name" placeholderTextColor={C.mute} value={name} onChangeText={setName} />
          <TextInput style={input} placeholder="Teacher PIN" placeholderTextColor={C.mute} value={pin} onChangeText={setPin} secureTextEntry keyboardType="number-pad" />
          <T style={{ color: C.mute, fontSize: 12, marginBottom: 8 }}>Demo PIN: 1234</T>
        </>) : (<>
          <T style={{ marginBottom: 8 }}>Select your name</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {students.map((x) => <Chip key={x.id} label={x.name} active={sid === x.id} onPress={() => { setSid(x.id); setErr(''); }} />)}
          </View>
          {!students.length && <T style={{ color: C.warn }}>No students yet. A teacher must log in and load the class first.</T>}
        </>)}
        {!!err && <T style={{ color: C.bad, marginBottom: 8 }}>{err}</T>}
        <Btn title="Enter portal" onPress={go} />
      </Card>
      <T style={{ color: isLive ? C.ok : C.warn, fontSize: 12 }}>{isLive ? 'Connected to live cloud database' : 'Demo mode (local data). Add Firebase keys for live sync.'}</T>
    </ScrollView>
  );
}
