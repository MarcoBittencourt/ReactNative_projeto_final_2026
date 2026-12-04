import React from 'react';
import { Text, TouchableOpacity, ActivityIndicator, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { cores, raio, alvoMinimo } from '../theme';

// variante: 'primario' | 'secundario' | 'perigo' | 'texto'
export default function Botao({
  titulo, onPress, variante = 'primario', icone, carregando = false,
  desabilitado = false, style, acessibilidadeDica,
}) {
  const v = ESTILOS[variante] || ESTILOS.primario;
  const inativo = desabilitado || carregando;
  return (
    <TouchableOpacity
      style={[styles.base, v.container, inativo && styles.inativo, style]}
      onPress={onPress}
      disabled={inativo}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={titulo}
      accessibilityHint={acessibilidadeDica}
      accessibilityState={{ disabled: inativo, busy: carregando }}
    >
      {carregando ? (
        <ActivityIndicator color={v.cor} />
      ) : (
        <View style={styles.linha}>
          {icone ? <Ionicons name={icone} size={18} color={v.cor} style={{ marginRight: 8 }} /> : null}
          <Text style={[styles.texto, { color: v.cor }]}>{titulo}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const ESTILOS = {
  primario: { container: { backgroundColor: cores.primaria }, cor: cores.textoSobrePrimaria },
  secundario: { container: { backgroundColor: cores.superficie, borderWidth: 1.5, borderColor: cores.primaria }, cor: cores.primaria },
  perigo: { container: { backgroundColor: cores.superficie, borderWidth: 1.5, borderColor: cores.erro }, cor: cores.erro },
  texto: { container: { backgroundColor: 'transparent' }, cor: cores.primaria },
};

const styles = StyleSheet.create({
  base: { minHeight: alvoMinimo, borderRadius: raio.md, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  linha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  texto: { fontSize: 16, fontWeight: '700' },
  inativo: { opacity: 0.55 },
});
