
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  FlatList,
  Text,
  Alert,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
  useWindowDimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api, { extrairMensagemErro } from '../services/api';
import AnuncioCard from '../components/AnuncioCard';
import EstadoVazio from '../components/EstadoVazio';
import Botao from '../components/Botao';
import { useToast } from '../components/Toast';
import { useAuth } from '../contexts/AuthContext';
import { cores, fonte, formatarStatus, LARGURA_MAXIMA } from '../theme';

export default function MeusAnunciosScreen({ navigation }) {
  const { mostrar } = useToast();
  const { usuario } = useAuth();
  const { width } = useWindowDimensions();

  const colunas = width >= 900 ? 3 : width >= 600 ? 2 : 1;

  const chaveOcultos = usuario?.id
      ? `@adocao:anuncios_ocultos:${usuario.id}`
      : '@adocao:anuncios_ocultos';

  const [meusAnuncios, setMeusAnuncios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);

  const carregar = useCallback(async (silencioso = false) => {
    if (!silencioso) setCarregando(true);

    try {
      const ocultosSalvos = await AsyncStorage.getItem(chaveOcultos);
      const idsOcultos = ocultosSalvos ? JSON.parse(ocultosSalvos) : [];

      const conjuntoOcultos = new Set(
          Array.isArray(idsOcultos) ? idsOcultos.map(String) : []
      );

      const { data } = await api.get('/anuncios/meus');
      const lista = data.content || data || [];

      const listaVisivel = lista.filter(
          (item) => !conjuntoOcultos.has(String(item.id))
      );

      const completos = await Promise.all(
          listaVisivel.map(async (item) => {
            let animal = item.animal || null;
            const animalId = animal?.id ?? item.idAnimal ?? item.animalId;

            if (!animalId) return item;

            try {
              if (!animal || animal.nome === undefined) {
                animal = (await api.get(`/animais/${animalId}`)).data;
              }

              const fotos =
                  (await api.get(`/animais/${animalId}/fotos`)).data || [];

              return {
                ...item,
                animal: { ...animal, fotos },
              };
            } catch (error) {
              return {
                ...item,
                animal: { ...(animal || {}), fotos: [] },
              };
            }
          })
      );

      setMeusAnuncios(completos);
    } catch (error) {
      Alert.alert(
          'Não foi possível carregar seus anúncios',
          extrairMensagemErro(error)
      );
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, [chaveOcultos]);

  useEffect(() => {
    const unsub = navigation.addListener('focus', () => carregar());
    return unsub;
  }, [navigation, carregar]);

  function confirmarExclusao(anuncio) {
    const nome = anuncio.animal?.nome || anuncio.titulo;

    Alert.alert(
        'Excluir anúncio?',
        `O anúncio de "${nome}" será marcado como indisponível e deixará de aparecer na sua lista. Os dados continuarão salvos.`,
        [
          { text: 'Manter anúncio', style: 'cancel' },
          {
            text: 'Excluir',
            style: 'destructive',
            onPress: async () => {
              try {
                const animalId =
                    anuncio.animal?.id ??
                    anuncio.idAnimal ??
                    anuncio.animalId;

                if (!animalId) {
                  Alert.alert(
                      'Não foi possível excluir',
                      'Não encontramos o animal vinculado a este anúncio.'
                  );
                  return;
                }

                // Atualiza o anúncio usando o formato esperado pelo AnuncioRequest.
                // Não chama a rota DELETE.
                await api.put(`/anuncios/${anuncio.id}`, {
                  titulo: anuncio.titulo,
                  descricao: anuncio.descricao,
                  idAnimal: animalId,
                  bairroAnunciante: anuncio.bairroAnunciante,
                  contatoAnunciante: anuncio.contatoAnunciante,
                  status: 'INDISPONIVEL',
                });

                // Salva localmente o ID do anúncio ocultado pelo usuário.
                const ocultosSalvos = await AsyncStorage.getItem(chaveOcultos);
                const idsOcultos = ocultosSalvos
                    ? JSON.parse(ocultosSalvos)
                    : [];

                const atualizados = [
                  ...new Set([
                    ...(Array.isArray(idsOcultos)
                        ? idsOcultos.map(String)
                        : []),
                    String(anuncio.id),
                  ]),
                ];

                await AsyncStorage.setItem(
                    chaveOcultos,
                    JSON.stringify(atualizados)
                );

                // Remove imediatamente da lista.
                setMeusAnuncios((anteriores) =>
                    anteriores.filter(
                        (item) => String(item.id) !== String(anuncio.id)
                    )
                );

                mostrar(
                    'Anúncio marcado como indisponível e removido da sua lista.'
                );
              } catch (error) {
                Alert.alert(
                    'Não foi possível excluir',
                    extrairMensagemErro(error)
                );
              }
            },
          },
        ]
    );
  }

  const resumo = useMemo(() => {
    const contagem = {};

    meusAnuncios.forEach((a) => {
      contagem[a.status] = (contagem[a.status] || 0) + 1;
    });

    return Object.entries(contagem).map(([status, qtd]) => ({
      status,
      qtd,
      ...formatarStatus(status),
    }));
  }, [meusAnuncios]);

  if (carregando) {
    return (
        <View
            style={styles.centro}
            accessibilityLabel="Carregando seus anúncios"
        >
          <ActivityIndicator size="large" color={cores.primaria} />
          <Text style={fonte.auxiliar}>Carregando seus anúncios...</Text>
        </View>
    );
  }

  const cabecalho = meusAnuncios.length > 0 ? (
      <View style={{ marginBottom: 12 }}>
        <Botao
            titulo="Anunciar novo animal"
            icone="add"
            onPress={() => navigation.navigate('CriarEditarAnuncio')}
        />

        <View
            style={styles.resumo}
            accessibilityLabel={`Você tem ${meusAnuncios.length} anúncios`}
        >
          <Text style={styles.resumoTitulo}>
            {meusAnuncios.length}{' '}
            {meusAnuncios.length === 1 ? 'anúncio' : 'anúncios'}
          </Text>

          {resumo.map((r) => (
              <Text
                  key={r.status}
                  style={[styles.resumoItem, { color: r.cor }]}
              >
                {r.qtd} {r.rotulo.toLowerCase()}
              </Text>
          ))}
        </View>
      </View>
  ) : null;

  return (
      <View style={styles.container}>
        <FlatList
            key={`col-${colunas}`}
            data={meusAnuncios}
            numColumns={colunas}
            keyExtractor={(item) => String(item.id)}
            ListHeaderComponent={cabecalho}
            contentContainerStyle={[
              styles.lista,
              colunas === 1 && {
                maxWidth: LARGURA_MAXIMA,
                alignSelf: 'center',
                width: '100%',
              },
            ]}
            columnWrapperStyle={colunas > 1 ? { gap: 16 } : undefined}
            refreshControl={
              <RefreshControl
                  refreshing={atualizando}
                  onRefresh={() => {
                    setAtualizando(true);
                    carregar(true);
                  }}
                  colors={[cores.primaria]}
              />
            }
            renderItem={({ item }) => (
                <AnuncioCard
                    style={colunas > 1 ? { flex: 1 / colunas } : undefined}
                    anuncio={item}
                    mostrarAcoes
                    onPress={() =>
                        navigation.navigate('DetalheAnuncio', {
                          anuncioId: item.id,
                        })
                    }
                    onEditar={() =>
                        navigation.navigate('CriarEditarAnuncio', {
                          anuncio: item,
                        })
                    }
                    onExcluir={() => confirmarExclusao(item)}
                />
            )}
            ListEmptyComponent={
              <EstadoVazio
                  icone="megaphone-outline"
                  titulo="Você ainda não publicou anúncios"
                  descricao="Publique um animal que precisa de um lar. Você poderá editar, acompanhar solicitações e conversar com interessados."
                  acaoTitulo="Anunciar meu primeiro animal"
                  onAcao={() => navigation.navigate('CriarEditarAnuncio')}
              />
            }
        />
      </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: cores.fundo,
  },
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: cores.fundo,
  },
  lista: {
    padding: 16,
    paddingBottom: 32,
  },
  resumo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
  },
  resumoTitulo: {
    ...fonte.secao,
  },
  resumoItem: {
    fontSize: 13,
    fontWeight: '700',
  },
});
