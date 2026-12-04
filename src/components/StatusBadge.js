import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatarStatus, raio } from '../theme';

// Status comunicado por icone + texto + cor (nunca so pela cor).
export default function StatusBadge({ status, style }) {
  const s = formatarStatus(status);
  return (
    <View
      style={[styles.badge, { backgroundColor: s.fundo }, style]}
      accessible
      accessibilityLabel={`Status: ${s.rotulo}`}
    >
      <Ionicons name={s.icone} size={13} color={s.cor} />
      <Text style={[styles.texto, { color: s.cor }]}>{s.rotulo}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: raio.pill, gap: 4 },
  texto: { fontSize: 12, fontWeight: '700' },
});
