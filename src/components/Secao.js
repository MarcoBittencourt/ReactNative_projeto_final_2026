import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { cores, raio, fonte, sombra } from '../theme';

// Bloco de formulario/detalhe com titulo e descricao curta.
export default function Secao({ titulo, descricao, children, style }) {
  return (
    <View style={[styles.card, style]}>
      {titulo ? <Text style={styles.titulo} accessibilityRole="header">{titulo}</Text> : null}
      {descricao ? <Text style={styles.descricao}>{descricao}</Text> : null}
      <View style={{ marginTop: titulo ? 12 : 0 }}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: cores.superficie, borderRadius: raio.lg, padding: 16, marginBottom: 16, ...sombra },
  titulo: fonte.secao,
  descricao: { ...fonte.auxiliar, marginTop: 4 },
});
