import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import categoriaService from '../services/CategoriaService';
import { extrairMensagemErro } from '../services/api';
import Campo from '../components/Campo';
import Botao from '../components/Botao';
import EstadoVazio from '../components/EstadoVazio';
import { useToast } from '../components/Toast';
import { cores, raio, fonte, sombra, LARGURA_MAXIMA } from '../theme';

export default function CategoriasScreen() {
  const { mostrar } = useToast();
  const [categorias, setCategorias] = useState([]);
  const [nome, setNome] = useState('');
  const [erroNome, setErroNome] = useState('');
  const [editandoId, setEditandoId] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const carregarCategorias = useCallback(async () => {
    setCarregando(true);
    try {
      const { data } = await categoriaService.listar();
      setCategorias(data.content || data || []);
    } catch (error) {
      Alert.alert('Não foi possível carregar as categorias', extrairMensagemErro(error));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => { carregarCategorias(); }, [carregarCategorias]);

  function iniciarEdicao(categoria) {
    setEditandoId(categoria.id);
    setNome(categoria.nome);
    setErroNome('');
  }

  function cancelarEdicao() {
    setEditandoId(null);
    setNome('');
    setErroNome('');
  }

  async function handleSalvar() {
    if (!nome.trim()) {
      setErroNome('Informe o nome da categoria. Ex.: Cachorro.');
      return;
    }
    setErroNome('');
    setSalvando(true);
    try {
      if (editandoId) {
        await categoriaService.atualizar(editandoId, { nome: nome.trim() });
        mostrar(`Categoria “${nome.trim()}” atualizada.`);
      } else {
        await categoriaService.criar({ nome: nome.trim() });
        mostrar(`Categoria “${nome.trim()}” criada. Já pode ser usada nos anúncios.`);
      }
      cancelarEdicao();
      carregarCategorias();
    } catch (error) {
      Alert.alert('Não foi possível salvar a categoria', extrairMensagemErro(error));
    } finally {
      setSalvando(false);
    }
  }

  function confirmarExclusao(categoria) {
    Alert.alert(
      'Excluir categoria?',
      `A categoria "${categoria.nome}" será removida. Se ela estiver em uso por algum animal, a exclusão pode ser recusada.`,
      [
        { text: 'Manter', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await categoriaService.excluir(categoria.id);
              if (editandoId === categoria.id) cancelarEdicao();
              mostrar('Categoria excluída.');
              carregarCategorias();
            } catch (error) {
              Alert.alert('Não foi possível excluir a categoria', extrairMensagemErro(error));
            }
          },
        },
      ]
    );
  }

  const cabecalho = (
    <View>
      <View style={styles.explica}>
        <Ionicons name="information-circle" size={22} color={cores.info} />
        <Text style={[fonte.corpo, { flex: 1 }]}>
          <Text style={{ fontWeight: '700' }}>O que é uma categoria? </Text>
          É o tipo do animal, como Cachorro, Gato ou Ave. Ao publicar um anúncio, você escolhe uma categoria para o animal.
        </Text>
      </View>

      <View style={styles.formCard}>
        <Text style={styles.formTitulo} accessibilityRole="header">
          {editandoId ? 'Editar categoria' : 'Nova categoria'}
        </Text>
        <Campo
          label="Nome da categoria"
          obrigatorio
          placeholder="Ex.: Cachorro, Gato, Ave"
          value={nome}
          onChangeText={(t) => { setNome(t); if (erroNome) setErroNome(''); }}
          erro={erroNome}
          returnKeyType="done"
          onSubmitEditing={handleSalvar}
        />
        <Botao
          titulo={editandoId ? 'Salvar alterações' : 'Criar categoria'}
          icone={editandoId ? 'checkmark' : 'add'}
          onPress={handleSalvar}
          carregando={salvando}
        />
        {editandoId ? (
          <Botao titulo="Cancelar edição" variante="texto" onPress={cancelarEdicao} style={{ marginTop: 6 }} />
        ) : null}
      </View>

      <Text style={styles.listaTitulo} accessibilityRole="header">
        Categorias cadastradas ({categorias.length})
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {carregando ? (
        <View style={styles.centro} accessibilityLabel="Carregando categorias">
          <ActivityIndicator size="large" color={cores.primaria} />
        </View>
      ) : (
        <FlatList
          data={categorias}
          keyExtractor={(item) => String(item.id)}
          ListHeaderComponent={cabecalho}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.lista}
          renderItem={({ item }) => (
            <View style={[styles.itemCard, editandoId === item.id && styles.itemEditando]}>
              <View style={styles.itemInfo}>
                <Ionicons name="pricetag-outline" size={20} color={cores.primaria} />
                <Text style={styles.itemNome} numberOfLines={1}>{item.nome}</Text>
              </View>
              <TouchableOpacity style={styles.acaoBtn} onPress={() => iniciarEdicao(item)} accessibilityRole="button" accessibilityLabel={`Editar categoria ${item.nome}`}>
                <Ionicons name="create-outline" size={18} color={cores.info} />
                <Text style={[styles.acaoTexto, { color: cores.info }]}>Editar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.acaoBtn} onPress={() => confirmarExclusao(item)} accessibilityRole="button" accessibilityLabel={`Excluir categoria ${item.nome}`}>
                <Ionicons name="trash-outline" size={18} color={cores.erro} />
                <Text style={[styles.acaoTexto, { color: cores.erro }]}>Excluir</Text>
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={
            <EstadoVazio
              icone="pricetags-outline"
              titulo="Nenhuma categoria cadastrada"
              descricao="Crie a primeira categoria no campo acima (ex.: Cachorro). Sem categorias não é possível publicar um animal."
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  lista: { padding: 16, paddingBottom: 40, maxWidth: LARGURA_MAXIMA, alignSelf: 'center', width: '100%' },
  explica: { flexDirection: 'row', gap: 10, backgroundColor: cores.infoFundo, padding: 14, borderRadius: raio.md, marginBottom: 16 },
  formCard: { backgroundColor: cores.superficie, padding: 16, borderRadius: raio.lg, marginBottom: 20, ...sombra },
  formTitulo: { ...fonte.subtitulo, marginBottom: 12 },
  listaTitulo: { ...fonte.secao, marginBottom: 10 },
  itemCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: cores.superficie, paddingLeft: 14, borderRadius: raio.md, marginBottom: 10, borderWidth: 2, borderColor: 'transparent', ...sombra },
  itemEditando: { borderColor: cores.primaria },
  itemInfo: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  itemNome: { fontSize: 16, fontWeight: '600', color: cores.texto, flexShrink: 1 },
  acaoBtn: { minHeight: 56, minWidth: 56, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center' },
  acaoTexto: { fontSize: 12, fontWeight: '700', marginTop: 2 },
});
