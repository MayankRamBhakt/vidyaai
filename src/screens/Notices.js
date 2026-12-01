import React, { useState } from 'react';
import { ScrollView, TextInput } from 'react-native';
import { C } from '../theme';
import { Card, H, T, Btn } from '../components/UI';
import { useLive } from '../services/useLive';
import { save } from '../services/db';

export default function Notices({ user }) {
  const notices = useLive('notices').slice().sort((a, b) => b.ts - a.ts);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const post = async () => { await save('notices', { title: title.trim(), body: body.trim(), by: user.name, ts: Date.now() }); setTitle(''); setBody(''); };
  const input = { backgroundColor: C.bg, color: C.text, borderColor: C.line, borderWidth: 1, borderRadius: 10, padding: 10, marginBottom: 10 };
  return (
    <ScrollView contentContainerStyle={{ padding: 12 }} keyboardShouldPersistTaps="handled">
      {user.role === 'teacher' && (
        <Card>
          <H>Post an announcement</H>
          <TextInput style={input} placeholder="Title" placeholderTextColor={C.mute} value={title} onChangeText={setTitle} />
          <TextInput style={[input, { height: 80, textAlignVertical: 'top' }]} placeholder="Message" placeholderTextColor={C.mute} value={body} onChangeText={setBody} multiline />
          <Btn title="Post to everyone" onPress={post} disabled={!title.trim()} />
        </Card>
      )}
      <H>📢 Notice board (live)</H>
      {notices.map((n) => (
        <Card key={n.id}>
          <T style={{ fontWeight: '800', color: C.cyan }}>{n.title}</T>
          <T style={{ marginTop: 4 }}>{n.body}</T>
          <T style={{ color: C.mute, fontSize: 11, marginTop: 6 }}>{n.by} · {new Date(n.ts).toLocaleString()}</T>
        </Card>
      ))}
    </ScrollView>
  );
}
