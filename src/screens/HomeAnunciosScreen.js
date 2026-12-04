import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity, ScrollView, StyleSheet,
  ActivityIndicator, Alert, RefreshControl, useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api, { extrairMensagemErro } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import AnuncioCard from '../components/AnuncioCard';
import EstadoVazio from '../components/EstadoVazio';
import Botao from '../components/Botao';
import { cores, raio, fonte, alvoMinimo, LARGURA_MAXIMA } from '../theme';

const PORTES = [
  { valor: '', rotulo: 'Todos' },
  { valor: 'PEQUENO', rotulo: 'Pequeno' },
  { valor: 'MEDIO', rotulo: 'Médio' },
  { valor: 'GRANDE', rotulo: 'Grande' },
];

const ATALHOS = [
  { icone: 'add-circle', titulo: 'Anunciar animal', destino: 'CriarEditarAnuncio', stack: true },
  { icone: 'megaphone', titulo: 'Meus anúncios', destino: 'MeusAnuncios' },
  { icone: 'document-text', titulo: 'Solicitações', destino: 'Solicitacoes' },
  { icone: 'chatbubbles', titulo: 'Conversas', destino: 'Conversas' },
];

export default function HomeAnunciosScreen({ navigation }) {
  const { usuario } = useAuth();
  const { width } = useWindowDimensions();
  const colunas = width >= 900 ? 3 : width >= 600 ? 2 : 1;

  const [todos, setTodos] = useState([]);
  const [buscaNome, setBuscaNome] = useState('');
  const [porteFiltro, setPorteFiltro] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);

  const carregarAnuncios = useCallback(async (silencioso = false) => {
    if (!silencioso) setCarregando(true);
    try {
      const response = await api.get('/anuncios/listaAnuncio', {
        params: { page: 0, size: 20, sort: 'id,desc' },
      });
      const lista = response.data.content || response.data || [];

      const listaComFotos = await Promise.all(
        lista.map(async (item) => {
          let animalDados = item.animal || null;
          const animalId = animalDados?.id ?? item.idAnimal ?? item.animalId;
          if (!animalId) return item;

          try {
            if (!animalDados || animalDados.nome === undefined) {
              const animalRes = await api.get(`/animais/${animalId}`);
              animalDados = animalRes.data;
            }
            const fotosResponse = await api.get(`/animais/${animalId}/fotos`);
            return { ...item, animal: { ...animalDados, fotos: fotosResponse.data || [] } };
          } catch (error) {
            console.log(`Erro ao carregar fotos do animal ${animalId}:`, error);
            return { ...item, animal: { ...(animalDados || {}), fotos: [] } };
          }
        })
      );
      setTodos(listaComFotos);
    } catch (error) {
      Alert.alert('Não foi possível carregar os animais', extrairMensagemErro(error));
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => carregarAnuncios());
    return unsubscribe;
  }, [navigation, carregarAnuncios]);

  // Filtro local (mesma regra de antes): nome contem o texto e porte igual ao escolhido.
  const anuncios = useMemo(() => todos.filter((item) => {
    const animal = item.animal || {};
    const bateNome = !buscaNome || (animal.nome && animal.nome.toLowerCase().includes(buscaNome.toLowerCase()));
    const batePorte = !porteFiltro || animal.porte === porteFiltro;
    return bateNome && batePorte;
  }), [todos, buscaNome, porteFiltro]);

  const filtrando = !!buscaNome || !!porteFiltro;
  const primeiroNome = (usuario?.nome || '').split(' ')[0];

  const cabecalho = (
    <View>
      <Text style={styles.saudacao} accessibilityRole="header">
        {primeiroNome ? `Olá, ${primeiroNome}!` : 'Olá!'}
      </Text>
      <Text style={styles.saudacaoSub}>Encontre um novo amigo ou ajude um animal a encontrar um lar.</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.atalhos}>
        {ATALHOS.map((a) => (
          <TouchableOpacity
            key={a.titulo}
            style={styles.atalho}
            onPress={() => navigation.navigate(a.destino)}
            accessibilityRole="button"
            accessibilityLabel={a.titulo}
          >
            <Ionicons name={a.icone} size={22} color={cores.primaria} />
            <Text style={styles.atalhoTexto}>{a.titulo}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color={cores.textoSecundario} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar pelo nome do animal"
          placeholderTextColor="#6B6B6B"
          value={buscaNome}
          onChangeText={setBuscaNome}
          returnKeyType="search"
          accessibilityLabel="Buscar animal pelo nome"
        />
        {buscaNome ? (
          <TouchableOpacity onPress={() => setBuscaNome('')} accessibilityRole="button" accessibilityLabel="Limpar busca" hitSlop={10}>
            <Ionicons name="close-circle" size={20} color={cores.textoSecundario} />
          </TouchableOpacity>
        ) : null}
      </View>

      <Text style={styles.filtroTitulo}>Porte</Text>
      <View style={styles.chipsRow}>
        {PORTES.map((p) => {
          const ativo = porteFiltro === p.valor;
          return (
            <TouchableOpacity
              key={p.valor || 'TODOS'}
              style={[styles.chip, ativo && styles.chipAtivo]}
              onPress={() => setPorteFiltro(p.valor)}
              accessibilityRole="button"
              accessibilityState={{ selected: ativo }}
              accessibilityLabel={`Porte: ${p.rotulo}`}
            >
              {ativo ? <Ionicons name="checkmark" size={14} color="#FFF" /> : null}
              <Text style={[styles.chipText, ativo && styles.chipTextAtivo]}>{p.rotulo}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={styles.contagem} accessibilityLiveRegion="polite">
        {anuncios.length === 1 ? '1 animal encontrado' : `${anuncios.length} animais encontrados`}
      </Text>
    </View>
  );

  const vazio = filtrando ? (
    <EstadoVazio
      icone="search-outline"
      titulo="Nenhum animal com esses filtros"
      descricao="Tente buscar por outro nome ou escolha “Todos” em porte."
      acaoTitulo="Limpar filtros"
      onAcao={() => { setBuscaNome(''); setPorteFiltro(''); }}
    />
  ) : (
    <EstadoVazio
      icone="paw-outline"
      titulo="Ainda não há animais para adoção"
      descricao="Quando alguém publicar um anúncio ele aparecerá aqui. Que tal ser o primeiro?"
      acaoTitulo="Anunciar um animal"
      onAcao={() => navigation.navigate('CriarEditarAnuncio')}
    />
  );

  return (
    <View style={styles.container}>
      {carregando ? (
        <View style={styles.centro} accessibilityLabel="Carregando animais">
          <ActivityIndicator size="large" color={cores.primaria} />
          <Text style={styles.carregando}>Carregando animais...</Text>
        </View>
      ) : (
        <FlatList
          key={`colunas-${colunas}`}
          data={anuncios}
          numColumns={colunas}
          keyExtractor={(item) => String(item.id)}
          ListHeaderComponent={cabecalho}
          ListEmptyComponent={vazio}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={atualizando}
              onRefresh={() => { setAtualizando(true); carregarAnuncios(true); }}
              colors={[cores.primaria]}
            />
          }
          contentContainerStyle={[styles.lista, colunas === 1 && { maxWidth: LARGURA_MAXIMA, alignSelf: 'center', width: '100%' }]}
          columnWrapperStyle={colunas > 1 ? { gap: 16 } : undefined}
          renderItem={({ item }) => (
            <AnuncioCard
              style={colunas > 1 ? { flex: 1 / colunas } : undefined}
              anuncio={item}
              onPress={() => navigation.navigate('DetalheAnuncio', { anuncioId: item.id })}
            />
          )}
        />
      )}

      <View style={styles.fabWrap} pointerEvents="box-none">
        <Botao
          titulo="Anunciar animal"
          icone="add"
          onPress={() => navigation.navigate('CriarEditarAnuncio')}
          style={styles.fab}
          acessibilidadeDica="Abre o formulário para publicar um animal para adoção"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  carregando: fonte.auxiliar,
  lista: { padding: 16, paddingBottom: 96 },
  saudacao: { ...fonte.titulo, marginTop: 4 },
  saudacaoSub: { ...fonte.corpo, color: cores.textoSecundario, marginTop: 4, marginBottom: 14 },
  atalhos: { gap: 10, paddingBottom: 14 },
  atalho: {
    minHeight: alvoMinimo, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: cores.superficie,
    paddingHorizontal: 14, borderRadius: raio.md, borderWidth: 1, borderColor: cores.bordaSuave,
  },
  atalhoTexto: { fontSize: 14, fontWeight: '700', color: cores.texto },
  searchBar: {
    minHeight: alvoMinimo, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: cores.superficie,
    borderRadius: raio.md, paddingHorizontal: 12, borderWidth: 1, borderColor: cores.borda,
  },
  searchInput: { flex: 1, fontSize: 16, paddingVertical: 10, color: cores.texto },
  filtroTitulo: { ...fonte.label, marginTop: 14, marginBottom: 8 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 14, borderRadius: raio.pill,
    backgroundColor: cores.superficie, borderWidth: 1, borderColor: cores.borda,
  },
  chipAtivo: { backgroundColor: cores.primaria, borderColor: cores.primaria },
  chipText: { fontSize: 14, color: cores.neutro, fontWeight: '600' },
  chipTextAtivo: { color: '#FFF' },
  contagem: { ...fonte.auxiliar, marginTop: 16, marginBottom: 12 },
  fabWrap: { position: 'absolute', left: 0, right: 0, bottom: 16, alignItems: 'center' },
  fab: { paddingHorizontal: 22, elevation: 6, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 8, shadowOffset: { width: 0, height: 3 } },
});
