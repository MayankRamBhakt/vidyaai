import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { C } from '../theme';

export const Card = ({ children, style }) => <View style={[s.card, style]}>{children}</View>;
export const H = ({ children, style }) => <Text style={[s.h, style]}>{children}</Text>;
export const T = ({ children, style }) => <Text style={[s.t, style]}>{children}</Text>;
export const Btn = ({ title, onPress, kind, style, disabled }) => (
  <Pressable onPress={onPress} disabled={disabled}
    style={({ pressed }) => [s.btn, kind === 'ghost' && s.ghost, disabled && { opacity: 0.4 }, pressed && { opacity: 0.8 }, style]}>
    <Text style={[s.bt, kind === 'ghost' && { color: C.cyan }]}>{title}</Text>
  </Pressable>
);
export const Chip = ({ label, active, onPress }) => (
  <Pressable onPress={onPress} style={[s.chip, active && { backgroundColor: C.cyan, borderColor: C.cyan }]}>
    <Text style={{ color: active ? C.bg : C.text, fontWeight: '600' }}>{label}</Text>
  </Pressable>
);
export const Pill = ({ label, color = C.cyan }) => (
  <View style={{ backgroundColor: color + '33', borderColor: color, borderWidth: 1, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 }}>
    <Text style={{ color, fontSize: 12, fontWeight: '700' }}>{label}</Text>
  </View>
);
export const Bar = ({ label, value, color = C.cyan }) => (
  <View style={{ marginVertical: 5 }}>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <T>{label}</T><T style={{ color: C.mute }}>{value}%</T>
    </View>
    <View style={{ height: 8, backgroundColor: C.line, borderRadius: 4, marginTop: 3 }}>
      <View style={{ width: `${Math.max(0, Math.min(100, value))}%`, height: 8, backgroundColor: color, borderRadius: 4 }} />
    </View>
  </View>
);
export const riskColor = (r) => (r === 'High' ? C.bad : r === 'Medium' ? C.warn : r === 'Low' ? C.ok : C.mute);

const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderColor: C.line, borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 12 },
  h: { color: C.text, fontSize: 17, fontWeight: '800', marginBottom: 8 },
  t: { color: C.text, fontSize: 14 },
  btn: { backgroundColor: C.blue, borderRadius: 10, paddingVertical: 11, paddingHorizontal: 16, alignItems: 'center' },
  ghost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: C.cyan },
  bt: { color: '#fff', fontWeight: '700', fontSize: 14 },
  chip: { borderWidth: 1, borderColor: C.line, borderRadius: 20, paddingHorizontal: 13, paddingVertical: 7, marginRight: 8, marginBottom: 8 },
});
