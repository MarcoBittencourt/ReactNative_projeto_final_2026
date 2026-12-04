import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api, { extrairMensagemErro } from '../services/api';
import EstadoVazio from '../components/EstadoVazio';
import { cores, raio, fonte, sombra, LARGURA_MAXIMA } from '../theme';

// "tipo" e o valor enviado ao backend no header X-Usuario-Tipo (nao alterado).
const PERFIS = [
  { tipo: 'INTERESSADO', rotulo: 'Quero adotar', ajuda: 'Conversas dos animais em que você demonstrou interesse.' },
  { tipo: 'ANUNCIANTE', rotulo: 'Meus anúncios', ajuda: 'Conversas de pessoas interessadas nos animais que você anunciou.' },
];

export default function ConversasScreen({ navigation }) {
  const [tipoUsuario, setTipoUsuario] = useState('INTERESSADO');
  const [conversas, setConversas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);

  const carregar = useCallback(async (silencioso = false) => {
    if (!silencioso) setCarregando(true);
    try {
      const { data } = await api.get('/conversas', { headers: { 'X-Usuario-Tipo': tipoUsuario } });
      setConversas(data.content || data || []);
    } catch (error) {
      Alert.alert('Não foi possível carregar as conversas', extrairMensagemErro(error));
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, [tipoUsuario]);

  useEffect(() => {
    carregar();
    const unsub = navigation.addListener('focus', () => carregar(true));
    return unsub;
  }, [carregar, navigation]);

  const perfilAtual = PERFIS.find((p) => p.tipo === tipoUsuario);

  return (
    <View style={styles.container}>
      <View style={styles.tabs} accessibilityRole="tablist">
        {PERFIS.map((p) => {
          const ativa = tipoUsuario === p.tipo;
          return (
            <TouchableOpacity
              key={p.tipo}
              style={[styles.tab, ativa && styles.tabAtiva]}
              onPress={() => setTipoUsuario(p.tipo)}
              accessibilityRole="tab"
              accessibilityState={{ selected: ativa }}
              accessibilityLabel={p.rotulo}
            >
              <Text style={[styles.tabText, ativa && { color: '#FFF' }]}>{p.rotulo}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <Text style={styles.ajuda}>{perfilAtual.ajuda}</Text>

      {carregando ? (
        <View style={styles.centro}><ActivityIndicator size="large" color={cores.primaria} /></View>
      ) : (
        <FlatList
          data={conversas}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.lista}
          refreshControl={<RefreshControl refreshing={atualizando} onRefresh={() => { setAtualizando(true); carregar(true); }} colors={[cores.primaria]} />}
          renderItem={({ item }) => {
            const titulo = item.anuncio?.titulo || `Conversa #${item.id}`;
            return (
              <TouchableOpacity
                style={styles.card}
                onPress={() => navigation.navigate('Chat', { conversaId: item.id, titulo, tipoUsuario })}
                accessibilityRole="button"
                accessibilityLabel={`Conversa sobre ${titulo}`}
                accessibilityHint="Abre as mensagens"
              >
                <View style={styles.icone}><Ionicons name="chatbubble-ellipses" size={22} color={cores.primaria} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.titulo} numberOfLines={1}>{titulo}</Text>
                  <Text style={fonte.auxiliar}>Toque para ver as mensagens</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={cores.textoSecundario} />
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={
            tipoUsuario === 'INTERESSADO' ? (
              <EstadoVazio
                icone="chatbubbles-outline"
                titulo="Nenhuma conversa ainda"
                descricao="Abra um animal e toque em “Conversar com o anunciante” para tirar dúvidas."
                acaoTitulo="Ver animais para adoção"
                onAcao={() => navigation.navigate('Explorar')}
              />
            ) : (
              <EstadoVazio
                icone="chatbubbles-outline"
                titulo="Ninguém conversou com você ainda"
                descricao="Quando um interessado iniciar uma conversa sobre um dos seus anúncios, ela aparecerá aqui."
              />
            )
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabs: { flexDirection: 'row', padding: 12, gap: 10, backgroundColor: cores.superficie },
  tab: { flex: 1, minHeight: 48, borderRadius: raio.md, backgroundColor: cores.neutroFundo, alignItems: 'center', justifyContent: 'center' },
  tabAtiva: { backgroundColor: cores.primaria },
  tabText: { fontWeight: '700', color: cores.neutro, fontSize: 15 },
  ajuda: { ...fonte.auxiliar, paddingHorizontal: 16, paddingTop: 12 },
  lista: { padding: 16, maxWidth: LARGURA_MAXIMA, alignSelf: 'center', width: '100%' },
  card: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: cores.superficie, padding: 14, borderRadius: raio.lg, marginBottom: 10, ...sombra },
  icone: { width: 44, height: 44, borderRadius: 22, backgroundColor: cores.primariaClara, alignItems: 'center', justifyContent: 'center' },
  titulo: { ...fonte.secao },
});
