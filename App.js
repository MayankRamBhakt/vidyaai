import React, { useState } from 'react';
import { View, Text, Image, Pressable, StatusBar, Platform } from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { C } from './src/theme';
import { isLive } from './src/services/db';
import Login from './src/screens/Login';
import Dashboard from './src/screens/Dashboard';
import Attendance from './src/screens/Attendance';
import Marks from './src/screens/Marks';
import Insights from './src/screens/Insights';
import Tutor from './src/screens/Tutor';
import Notices from './src/screens/Notices';

const TABS = [
  ['home', '🏠', 'Home', Dashboard], ['att', '✅', 'Attend', Attendance], ['marks', '📝', 'Marks', Marks],
  ['ai', '🧠', 'Insights', Insights], ['tutor', '🤖', 'Tutor', Tutor], ['news', '📢', 'Notices', Notices],
];

export default function App() {
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState('home');
  const top = Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 44;
  if (!user) {
    return (<View style={{ flex: 1, backgroundColor: C.bg, paddingTop: top }}><ExpoStatusBar style="light" /><Login onDone={setUser} /></View>);
  }
  const Screen = TABS.find((t) => t[0] === tab)[3];
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: top }}>
      <ExpoStatusBar style="light" />
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomColor: C.line, borderBottomWidth: 1 }}>
        <Image source={require('./assets/logo.png')} style={{ width: 34, height: 34 }} />
        <Text style={{ color: C.cyan, fontSize: 20, fontWeight: '800', marginLeft: 8 }}>Vidya<Text style={{ color: '#fff' }}>AI</Text></Text>
        <View style={{ flex: 1 }} />
        <Text style={{ color: isLive ? C.ok : C.warn, fontSize: 11, marginRight: 10 }}>{isLive ? '● LIVE' : '● DEMO'}</Text>
        <Pressable onPress={() => { setUser(null); setTab('home'); }}>
          <Text style={{ color: C.mute, fontSize: 12 }}>{user.name} · Logout</Text>
        </Pressable>
      </View>
      <View style={{ flex: 1 }}><Screen user={user} /></View>
      <View style={{ flexDirection: 'row', backgroundColor: C.card, borderTopColor: C.line, borderTopWidth: 1, paddingBottom: 6 }}>
        {TABS.map(([k, ic, label]) => (
          <Pressable key={k} onPress={() => setTab(k)} style={{ flex: 1, alignItems: 'center', paddingVertical: 8 }}>
            <Text style={{ fontSize: 20, opacity: tab === k ? 1 : 0.5 }}>{ic}</Text>
            <Text style={{ fontSize: 10, color: tab === k ? C.cyan : C.mute, marginTop: 2 }}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
