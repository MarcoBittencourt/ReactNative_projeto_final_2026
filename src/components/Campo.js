import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { cores, raio, fonte, alvoMinimo } from '../theme';

// Campo de formulario com label visivel, indicacao de obrigatorio, ajuda e erro proximo ao campo.
export default function Campo({
  label, obrigatorio = false, ajuda, erro, style, inputStyle, multiline, ...rest
}) {
  return (
    <View style={[styles.grupo, style]}>
      {label ? (
        <Text style={styles.label}>
          {label}
          {obrigatorio ? <Text style={styles.asterisco}> *</Text> : <Text style={styles.opcional}> (opcional)</Text>}
        </Text>
      ) : null}
      <TextInput
        style={[styles.input, multiline && styles.multiline, erro && styles.inputErro, inputStyle]}
        placeholderTextColor="#6B6B6B"
        multiline={multiline}
        accessibilityLabel={label ? `${label}${obrigatorio ? ', obrigatório' : ''}` : undefined}
        accessibilityHint={ajuda}
        {...rest}
      />
      {erro ? (
        <Text style={styles.erro} accessibilityRole="alert">{erro}</Text>
      ) : ajuda ? (
        <Text style={styles.ajuda}>{ajuda}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  grupo: { marginBottom: 14 },
  label: { ...fonte.label, marginBottom: 6 },
  asterisco: { color: cores.erro, fontWeight: '800' },
  opcional: { color: cores.textoSecundario, fontWeight: '400', fontSize: 12 },
  input: {
    minHeight: alvoMinimo, backgroundColor: cores.superficie, borderWidth: 1, borderColor: cores.borda,
    borderRadius: raio.md, paddingHorizontal: 14, paddingVertical: 10, fontSize: 16, color: cores.texto,
  },
  multiline: { minHeight: 110, textAlignVertical: 'top' },
  inputErro: { borderColor: cores.erro, borderWidth: 2 },
  ajuda: { ...fonte.auxiliar, marginTop: 4 },
  erro: { fontSize: 13, color: cores.erro, marginTop: 4, fontWeight: '600' },
});
