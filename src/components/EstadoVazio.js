import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Botao from './Botao';
import { cores, fonte } from '../theme';

export default function EstadoVazio({ icone = 'paw-outline', titulo, descricao, acaoTitulo, onAcao }) {
  return (
    <View style={styles.container} accessible accessibilityLabel={`${titulo}. ${descricao || ''}`}>
      <View style={styles.circulo}>
        <Ionicons name={icone} size={34} color={cores.primaria} />
      </View>
      <Text style={styles.titulo}>{titulo}</Text>
      {descricao ? <Text style={styles.descricao}>{descricao}</Text> : null}
      {acaoTitulo ? <Botao titulo={acaoTitulo} onPress={onAcao} style={{ marginTop: 16, alignSelf: 'stretch' }} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingVertical: 40, paddingHorizontal: 24 },
  circulo: { width: 72, height: 72, borderRadius: 36, backgroundColor: cores.primariaClara, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  titulo: { ...fonte.subtitulo, textAlign: 'center' },
  descricao: { ...fonte.corpo, color: cores.textoSecundario, textAlign: 'center', marginTop: 6 },
});
