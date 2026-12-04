import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { cores, raio, fonte } from '../theme';

// Selecao de uma opcao entre varias (chips). Mostra check no item ativo (nao depende so de cor).
// opcoes: [{ valor, rotulo }]
export default function Opcoes({ label, obrigatorio, opcoes, valor, onChange, erro, ajuda }) {
  return (
    <View style={styles.grupo}>
      {label ? (
        <Text style={styles.label}>
          {label}{obrigatorio ? <Text style={styles.asterisco}> *</Text> : null}
        </Text>
      ) : null}
      <View style={styles.linha} accessibilityRole="radiogroup">
        {opcoes.map((o) => {
          const ativo = valor === o.valor;
          return (
            <TouchableOpacity
              key={String(o.valor)}
              style={[styles.chip, ativo && styles.chipAtivo]}
              onPress={() => onChange(o.valor)}
              accessibilityRole="radio"
              accessibilityState={{ selected: ativo, checked: ativo }}
              accessibilityLabel={`${label ? label + ': ' : ''}${o.rotulo}`}
            >
              {ativo ? <Ionicons name="checkmark" size={16} color="#FFF" /> : null}
              <Text style={[styles.texto, ativo && { color: '#FFF' }]}>{o.rotulo}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {erro ? <Text style={styles.erro} accessibilityRole="alert">{erro}</Text> : ajuda ? <Text style={styles.ajuda}>{ajuda}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  grupo: { marginBottom: 14 },
  label: { ...fonte.label, marginBottom: 8 },
  asterisco: { color: cores.erro, fontWeight: '800' },
  linha: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 16, borderRadius: raio.pill, backgroundColor: cores.superficie, borderWidth: 1, borderColor: cores.borda },
  chipAtivo: { backgroundColor: cores.primaria, borderColor: cores.primaria },
  texto: { fontSize: 14, fontWeight: '600', color: cores.neutro },
  ajuda: { ...fonte.auxiliar, marginTop: 6 },
  erro: { fontSize: 13, color: cores.erro, marginTop: 6, fontWeight: '600' },
});
