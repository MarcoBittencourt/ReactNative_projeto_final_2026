import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { primeiraFotoUrl } from '../utils/fotoUrl';
import StatusBadge from './StatusBadge';
import { cores, raio, fonte, sombra, rotulo } from '../theme';

// Card de anuncio (estilo vitrine): foto grande, nome em destaque, caracteristicas e status.
export default function AnuncioCard({ anuncio, onPress, mostrarAcoes, onEditar, onExcluir, style }) {
  const animal = anuncio.animal || {};
  const fotoUrl = primeiraFotoUrl(animal);
  const nome = animal.nome || anuncio.titulo;

  const caracteristicas = [
    animal.idade != null ? `${animal.idade} ${Number(animal.idade) === 1 ? 'ano' : 'anos'}` : null,
    animal.peso != null ? `${animal.peso} kg` : null,
    animal.porte ? rotulo(animal.porte) : null,
    animal.sexo ? rotulo(animal.sexo) : null,
  ].filter(Boolean);

  const raca = animal.raca || animal.raça;
  const local = anuncio.bairroAnunciante;

  const resumo = [
    `${nome}`,
    anuncio.titulo && anuncio.titulo !== nome ? anuncio.titulo : null,
    caracteristicas.join(', '),
    local ? `em ${local}` : null,
  ].filter(Boolean).join('. ');

  return (
    <View style={[styles.card, style]}>
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.9}
        accessibilityRole="button"
        accessibilityLabel={`${resumo}. Status: ${anuncio.status}`}
        accessibilityHint="Abre os detalhes do anúncio"
      >
        <View>
          {fotoUrl ? (
            <Image source={{ uri: fotoUrl }} style={styles.imagem} resizeMode="cover" accessibilityIgnoresInvertColors />
          ) : (
            <View style={styles.placeholder}>
              <Ionicons name="paw" size={44} color="#8A8F94" />
              <Text style={styles.semFoto}>Sem foto</Text>
            </View>
          )}
          <StatusBadge status={anuncio.status} style={styles.badge} />
        </View>

        <View style={styles.conteudo}>
          <Text style={styles.nome} numberOfLines={1}>{nome}</Text>
          {raca ? <Text style={styles.raca} numberOfLines={1}>{raca}</Text> : null}

          {caracteristicas.length > 0 && (
            <View style={styles.chips}>
              {caracteristicas.map((c) => (
                <View key={c} style={styles.chip}><Text style={styles.chipTexto}>{c}</Text></View>
              ))}
            </View>
          )}

          {local ? (
            <View style={styles.localRow}>
              <Ionicons name="location-outline" size={15} color={cores.textoSecundario} />
              <Text style={styles.local} numberOfLines={1}>{local}</Text>
            </View>
          ) : null}

          {anuncio.titulo && anuncio.titulo !== nome ? (
            <Text style={styles.titulo} numberOfLines={1}>{anuncio.titulo}</Text>
          ) : null}
        </View>
      </TouchableOpacity>

      {mostrarAcoes && (
        <View style={styles.acoes}>
          <TouchableOpacity style={styles.acao} onPress={onEditar} accessibilityRole="button" accessibilityLabel={`Editar anúncio de ${nome}`}>
            <Ionicons name="create-outline" size={18} color={cores.info} />
            <Text style={[styles.acaoTexto, { color: cores.info }]}>Editar</Text>
          </TouchableOpacity>
          <View style={styles.divisor} />
          <TouchableOpacity style={styles.acao} onPress={onExcluir} accessibilityRole="button" accessibilityLabel={`Excluir anúncio de ${nome}`}>
            <Ionicons name="trash-outline" size={18} color={cores.erro} />
            <Text style={[styles.acaoTexto, { color: cores.erro }]}>Excluir</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: cores.superficie, borderRadius: raio.lg, marginBottom: 16, overflow: 'hidden', ...sombra },
  imagem: { width: '100%', aspectRatio: 4 / 3, backgroundColor: cores.neutroFundo },
  placeholder: { width: '100%', aspectRatio: 4 / 3, backgroundColor: cores.neutroFundo, alignItems: 'center', justifyContent: 'center' },
  semFoto: { ...fonte.auxiliar, marginTop: 4 },
  badge: { position: 'absolute', top: 10, left: 10 },
  conteudo: { padding: 14 },
  nome: { fontSize: 19, fontWeight: '800', color: cores.texto },
  raca: { ...fonte.auxiliar, marginTop: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  chip: { backgroundColor: cores.neutroFundo, paddingHorizontal: 10, paddingVertical: 4, borderRadius: raio.pill },
  chipTexto: { fontSize: 12, fontWeight: '600', color: cores.neutro },
  localRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 10 },
  local: { ...fonte.auxiliar, flexShrink: 1 },
  titulo: { ...fonte.auxiliar, marginTop: 8 },
  acoes: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: cores.bordaSuave },
  acao: { flex: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  acaoTexto: { fontSize: 14, fontWeight: '700' },
  divisor: { width: 1, backgroundColor: cores.bordaSuave },
});
