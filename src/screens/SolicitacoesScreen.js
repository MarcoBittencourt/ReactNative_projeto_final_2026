import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api, { extrairMensagemErro } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import EstadoVazio from '../components/EstadoVazio';
import Botao from '../components/Botao';
import { useToast } from '../components/Toast';
import { cores, raio, fonte, sombra, LARGURA_MAXIMA } from '../theme';

const ABAS = [
  { chave: 'RECEBIDAS', rotulo: 'Recebidas', icone: 'download-outline' },
  { chave: 'ENVIADAS', rotulo: 'Enviadas', icone: 'paper-plane-outline' },
];

const ACOES = {
  aprovar: { passado: 'aprovada', titulo: 'Aprovar solicitação?', texto: 'A pessoa será avisada de que sua solicitação foi aprovada.' },
  recusar: { passado: 'recusada', titulo: 'Recusar solicitação?', texto: 'A pessoa será avisada de que sua solicitação foi recusada.' },
  cancelar: { passado: 'cancelada', titulo: 'Cancelar solicitação?', texto: 'Seu pedido de adoção será cancelado.' },
};

export default function SolicitacoesScreen({ navigation }) {
  const { mostrar } = useToast();
  const [aba, setAba] = useState('RECEBIDAS');
  const [lista, setLista] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);

  const carregar = useCallback(async (silencioso = false) => {
    if (!silencioso) setCarregando(true);
    try {
      const endpoint = aba === 'RECEBIDAS' ? '/solicitacoes/recebidas' : '/solicitacoes/enviadas';
      const { data } = await api.get(endpoint);
      setLista(data.content || data || []);
    } catch (error) {
      Alert.alert('Não foi possível carregar as solicitações', extrairMensagemErro(error));
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, [aba]);

  useEffect(() => {
    carregar();
    const unsub = navigation.addListener('focus', () => carregar(true));
    return unsub;
  }, [carregar, navigation]);

  function confirmar(id, acao) {
    const a = ACOES[acao];
    Alert.alert(a.titulo, a.texto, [
      { text: 'Voltar', style: 'cancel' },
      {
        text: acao === 'aprovar' ? 'Aprovar' : acao === 'recusar' ? 'Recusar' : 'Cancelar solicitação',
        style: acao === 'aprovar' ? 'default' : 'destructive',
        onPress: () => alterarStatus(id, acao),
      },
    ]);
  }

  async function alterarStatus(id, acao) {
    try {
      await api.patch(`/solicitacoes/${id}/${acao}`);
      mostrar(`Solicitação ${ACOES[acao].passado} com sucesso.`);
      carregar(true);
    } catch (error) {
      Alert.alert('Não foi possível concluir a ação', extrairMensagemErro(error));
    }
  }

  const vazio = aba === 'RECEBIDAS' ? (
    <EstadoVazio
      icone="mail-open-outline"
      titulo="Nenhuma solicitação recebida"
      descricao="Quando alguém pedir para adotar um dos seus animais, o pedido e a mensagem aparecerão aqui."
      acaoTitulo="Ver meus anúncios"
      onAcao={() => navigation.navigate('MeusAnuncios')}
    />
  ) : (
    <EstadoVazio
      icone="paper-plane-outline"
      titulo="Você ainda não pediu para adotar"
      descricao="Abra um animal na aba Adoções e toque em “Enviar solicitação de adoção”."
      acaoTitulo="Ver animais para adoção"
      onAcao={() => navigation.navigate('Explorar')}
    />
  );

  return (
    <View style={styles.container}>
      <View style={styles.tabs} accessibilityRole="tablist">
        {ABAS.map((a) => {
          const ativa = aba === a.chave;
          return (
            <TouchableOpacity
              key={a.chave}
              style={[styles.tab, ativa && styles.tabAtiva]}
              onPress={() => setAba(a.chave)}
              accessibilityRole="tab"
              accessibilityState={{ selected: ativa }}
              accessibilityLabel={`Solicitações ${a.rotulo.toLowerCase()}`}
            >
              <Ionicons name={a.icone} size={18} color={ativa ? '#FFF' : cores.neutro} />
              <Text style={[styles.tabText, ativa && { color: '#FFF' }]}>{a.rotulo}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {carregando ? (
        <View style={styles.centro}><ActivityIndicator size="large" color={cores.primaria} /></View>
      ) : (
        <FlatList
          data={lista}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.lista}
          refreshControl={<RefreshControl refreshing={atualizando} onRefresh={() => { setAtualizando(true); carregar(true); }} colors={[cores.primaria]} />}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.topo}>
                <Text style={styles.titulo} numberOfLines={2}>{item.anuncio?.titulo || `Anúncio #${item.anuncioId}`}</Text>
                <StatusBadge status={item.status} />
              </View>

              <Text style={styles.rotuloMsg}>
                {aba === 'RECEBIDAS' ? 'Mensagem do interessado' : 'Sua mensagem'}
              </Text>
              <View style={styles.mensagemBox}>
                <Text style={styles.msg}>{item.mensagem || 'Sem mensagem.'}</Text>
              </View>

              {item.status === 'PENDENTE' && aba === 'RECEBIDAS' && (
                <View style={styles.row}>
                  <Botao titulo="Aprovar" icone="checkmark" onPress={() => confirmar(item.id, 'aprovar')} style={{ flex: 1 }} />
                  <Botao titulo="Recusar" variante="perigo" icone="close" onPress={() => confirmar(item.id, 'recusar')} style={{ flex: 1 }} />
                </View>
              )}

              {item.status === 'PENDENTE' && aba === 'ENVIADAS' && (
                <Botao titulo="Cancelar solicitação" variante="perigo" onPress={() => confirmar(item.id, 'cancelar')} />
              )}
            </View>
          )}
          ListEmptyComponent={vazio}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabs: { flexDirection: 'row', padding: 12, gap: 10, backgroundColor: cores.superficie, borderBottomWidth: 1, borderBottomColor: cores.bordaSuave },
  tab: { flex: 1, minHeight: 48, flexDirection: 'row', gap: 6, borderRadius: raio.md, backgroundColor: cores.neutroFundo, alignItems: 'center', justifyContent: 'center' },
  tabAtiva: { backgroundColor: cores.primaria },
  tabText: { fontWeight: '700', color: cores.neutro, fontSize: 15 },
  lista: { padding: 16, paddingBottom: 32, maxWidth: LARGURA_MAXIMA, alignSelf: 'center', width: '100%' },
  card: { backgroundColor: cores.superficie, padding: 16, borderRadius: raio.lg, marginBottom: 14, ...sombra },
  topo: { gap: 8, marginBottom: 12 },
  titulo: { ...fonte.subtitulo },
  rotuloMsg: { ...fonte.auxiliar, fontWeight: '700', marginBottom: 6 },
  mensagemBox: { backgroundColor: cores.fundo, padding: 12, borderRadius: raio.md, marginBottom: 14 },
  msg: fonte.corpo,
  row: { flexDirection: 'row', gap: 10 },
});
