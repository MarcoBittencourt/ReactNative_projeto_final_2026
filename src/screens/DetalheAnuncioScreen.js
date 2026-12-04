import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Alert, ActivityIndicator, Image, useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useHeaderHeight } from '@react-navigation/elements';

import api, { extrairMensagemErro } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { obterUrlFoto } from '../utils/fotoUrl';
import TelaComTeclado from '../components/TelaComTeclado';
import Campo from '../components/Campo';
import Botao from '../components/Botao';
import Secao from '../components/Secao';
import StatusBadge from '../components/StatusBadge';
import EstadoVazio from '../components/EstadoVazio';
import { useToast } from '../components/Toast';
import { cores, raio, fonte, rotulo, LARGURA_MAXIMA } from '../theme';

export default function DetalheAnuncioScreen({ route, navigation }) {
  const { anuncioId } = route.params;
  const { usuario } = useAuth();
  const headerHeight = useHeaderHeight();
  const { mostrar } = useToast();
  const { width } = useWindowDimensions();
  const larguraFoto = Math.min(width, LARGURA_MAXIMA);

  const [anuncio, setAnuncio] = useState(null);
  const [vacinas, setVacinas] = useState([]);
  const [fotos, setFotos] = useState([]);
  const [fotoAtual, setFotoAtual] = useState(0);
  const [mensagemSolicitacao, setMensagemSolicitacao] = useState('');
  const [erroMensagem, setErroMensagem] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    carregarDetalhes();
  }, [anuncioId]);

  async function carregarDetalhes() {
    setCarregando(true);
    try {
      const { data } = await api.get(`/anuncios/${anuncioId}`);

      // Se o backend devolver apenas o id do animal, busca o animal completo.
      let animal = data.animal || null;
      const idAnimal = animal?.id ?? data.idAnimal ?? data.animalId;
      if (idAnimal && (!animal || animal.nome === undefined)) {
        const animalRes = await api.get(`/animais/${idAnimal}`);
        animal = animalRes.data;
      }

      // AnimalResponse devolve categoriaId, não o objeto categoria.
      const categoriaId = animal?.categoria?.id ?? animal?.categoriaId;
      if (categoriaId && !animal?.categoria?.nome) {
        try {
          const categoriaRes = await api.get(`/categorias/${categoriaId}`);
          animal = { ...animal, categoria: categoriaRes.data };
        } catch {
          animal = { ...animal, categoria: { id: categoriaId, nome: null } };
        }
      }

      setAnuncio({ ...data, animal });

      if (animal?.id || idAnimal) {
        const animalId = animal?.id ?? idAnimal;
        const [vacinasResponse, fotosResponse] = await Promise.all([
          api.get(`/animais/${animalId}/vacinas`),
          api.get(`/animais/${animalId}/fotos`),
        ]);
        setVacinas(vacinasResponse.data.content || vacinasResponse.data || []);
        setFotos(fotosResponse.data || []);
      } else {
        setVacinas([]);
        setFotos([]);
      }
    } catch (error) {
      Alert.alert('Não foi possível abrir o anúncio', extrairMensagemErro(error));
    } finally {
      setCarregando(false);
    }
  }

  async function handleSolicitarAdocao() {
    if (!mensagemSolicitacao.trim()) {
      setErroMensagem('Escreva uma mensagem para o anunciante contando por que você quer adotar.');
      return;
    }
    setErroMensagem('');
    setEnviando(true);
    try {
      await api.post(`/solicitacoes/anuncios/${anuncio.id}`, { mensagem: mensagemSolicitacao.trim() });
      mostrar('Solicitação enviada! Acompanhe em Solicitações > Enviadas.');
      setMensagemSolicitacao('');
    } catch (error) {
      Alert.alert('Não foi possível enviar a solicitação', extrairMensagemErro(error));
    } finally {
      setEnviando(false);
    }
  }

  async function handleIniciarConversa() {
    try {
      const { data } = await api.post(
        '/conversas',
        { anuncioId: anuncio.id },
        { headers: { 'X-Usuario-Tipo': 'INTERESSADO' } }
      );
      navigation.navigate('Chat', { conversaId: data.id, titulo: anuncio.titulo, tipoUsuario: 'INTERESSADO' });
    } catch (error) {
      Alert.alert('Não foi possível abrir a conversa', extrairMensagemErro(error));
    }
  }

  if (carregando) {
    return (
      <View style={styles.centro} accessibilityLabel="Carregando anúncio">
        <ActivityIndicator size="large" color={cores.primaria} />
        <Text style={fonte.auxiliar}>Carregando anúncio...</Text>
      </View>
    );
  }

  if (!anuncio) {
    return (
      <EstadoVazio
        icone="alert-circle-outline"
        titulo="Anúncio não encontrado"
        descricao="Ele pode ter sido removido pelo anunciante."
        acaoTitulo="Voltar"
        onAcao={() => navigation.goBack()}
      />
    );
  }

  const animal = anuncio.animal || {};
  const souAnunciante =
    Number(anuncio.usuario?.id ?? anuncio.usuarioId ?? anuncio.idUsuario ?? anuncio.idAnunciante) === Number(usuario?.id);
  const disponivel = anuncio.status === 'DISPONIVEL';
  const localizacao = [anuncio.bairroAnunciante, anuncio.cidadeAnunciante].filter(Boolean).join(' - ');
  const raca = animal.raca ?? animal.raça;

  const caracteristicas = [
    { icone: 'calendar-outline', nome: 'Idade', valor: animal.idade != null ? `${animal.idade} ${Number(animal.idade) === 1 ? 'ano' : 'anos'}` : null },
    { icone: 'barbell-outline', nome: 'Peso', valor: animal.peso != null ? `${animal.peso} kg` : null },
    { icone: 'resize-outline', nome: 'Porte', valor: animal.porte ? rotulo(animal.porte) : null },
    { icone: 'male-female-outline', nome: 'Sexo', valor: animal.sexo ? rotulo(animal.sexo) : null },
    { icone: 'ribbon-outline', nome: 'Raça', valor: raca || null },
    { icone: 'paw-outline', nome: 'Categoria', valor: animal.categoria?.nome || null },
  ];

  return (
    <TelaComTeclado offset={headerHeight} contentContainerStyle={{ backgroundColor: cores.fundo, paddingBottom: 48 }}>
      {/* 1. Fotografia */}
      {fotos.length > 0 ? (
        <View>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => setFotoAtual(Math.round(e.nativeEvent.contentOffset.x / larguraFoto))}
          >
            {fotos.map((foto, i) => (
              <Image
                key={foto.id ?? i}
                source={{ uri: obterUrlFoto(foto) }}
                style={{ width: larguraFoto, height: larguraFoto * 0.75, backgroundColor: cores.neutroFundo }}
                resizeMode="cover"
                accessibilityLabel={`Foto ${i + 1} de ${fotos.length} de ${animal.nome || 'animal'}`}
              />
            ))}
          </ScrollView>
          {fotos.length > 1 ? (
            <View style={styles.contadorFoto} accessibilityLabel={`Foto ${fotoAtual + 1} de ${fotos.length}`}>
              <Ionicons name="images-outline" size={14} color="#FFF" />
              <Text style={styles.contadorTexto}>{fotoAtual + 1}/{fotos.length}</Text>
            </View>
          ) : null}
        </View>
      ) : (
        <View style={[styles.semFoto, { height: larguraFoto * 0.6 }]}>
          <Ionicons name="paw" size={48} color="#8A8F94" />
          <Text style={fonte.auxiliar}>Este anúncio ainda não tem fotos</Text>
        </View>
      )}

      <View style={styles.corpo}>
        {/* 2. Informacoes principais */}
        <Text style={styles.nome} accessibilityRole="header">{animal.nome || anuncio.titulo}</Text>
        {anuncio.titulo && anuncio.titulo !== animal.nome ? <Text style={styles.titulo}>{anuncio.titulo}</Text> : null}
        <View style={styles.linhaStatus}>
          <StatusBadge status={anuncio.status} />
          {localizacao ? (
            <View style={styles.local}>
              <Ionicons name="location-outline" size={16} color={cores.textoSecundario} />
              <Text style={fonte.auxiliar}>{localizacao}</Text>
            </View>
          ) : null}
        </View>

        {/* 3. Caracteristicas */}
        <Secao titulo="Características">
          <View style={styles.grade}>
            {caracteristicas.map((c) => (
              <View key={c.nome} style={styles.item} accessible accessibilityLabel={`${c.nome}: ${c.valor || 'não informado'}`}>
                <Ionicons name={c.icone} size={20} color={cores.primaria} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemNome}>{c.nome}</Text>
                  <Text style={styles.itemValor}>{c.valor || 'Não informado'}</Text>
                </View>
              </View>
            ))}
          </View>
        </Secao>

        {/* 4. Descricao */}
        <Secao titulo="Sobre o animal">
          <Text style={fonte.corpo}>{anuncio.descricao || 'O anunciante não adicionou uma descrição.'}</Text>
        </Secao>

        <Secao titulo={`Vacinação (${vacinas.length})`}>
          {vacinas.length === 0 ? (
            <Text style={fonte.auxiliar}>Nenhuma vacina registrada para este animal.</Text>
          ) : (
            vacinas.map((v) => (
              <View key={v.id} style={styles.vacina}>
                <Ionicons name="medkit-outline" size={18} color={cores.sucesso} />
                <Text style={[fonte.corpo, { flex: 1 }]}>
                  {v.vacinaNome || v.vacina?.nome || 'Vacina'} — aplicada em {v.dataAplicacao}
                  {v.dataValidade ? ` (válida até ${v.dataValidade})` : ''}
                </Text>
              </View>
            ))
          )}
        </Secao>

        {/* 5. Acoes */}
        {souAnunciante ? (
          <Secao titulo="Este é o seu anúncio" descricao="Você pode atualizar as informações ou acompanhar quem se interessou.">
            <Botao
              titulo="Editar anúncio"
              icone="create-outline"
              onPress={() => navigation.navigate('CriarEditarAnuncio', { anuncio })}
            />
            <Botao
              titulo="Ver solicitações recebidas"
              variante="secundario"
              icone="document-text-outline"
              onPress={() => navigation.navigate('MainTabs', { screen: 'Solicitacoes' })}
              style={{ marginTop: 10 }}
            />
          </Secao>
        ) : disponivel ? (
          <Secao
            titulo="Quero adotar"
            descricao="Conte um pouco sobre você e sua casa. O anunciante lerá sua mensagem e responderá a solicitação."
          >
            <Campo
              label="Mensagem para o anunciante"
              obrigatorio
              multiline
              placeholder="Ex.: Moro em casa com quintal, já tive cachorros e passo bastante tempo com eles."
              value={mensagemSolicitacao}
              onChangeText={(t) => { setMensagemSolicitacao(t); if (erroMensagem) setErroMensagem(''); }}
              erro={erroMensagem}
              textAlignVertical="top"
              returnKeyType="default"
            />
            <Botao
              titulo="Enviar solicitação de adoção"
              icone="heart"
              onPress={handleSolicitarAdocao}
              carregando={enviando}
            />
            <Botao
              titulo="Conversar com o anunciante"
              variante="secundario"
              icone="chatbubble-ellipses-outline"
              onPress={handleIniciarConversa}
              style={{ marginTop: 10 }}
              acessibilidadeDica="Abre uma conversa para tirar dúvidas antes de solicitar a adoção"
            />
          </Secao>
        ) : (
          <Secao>
            <View style={styles.avisoIndisponivel}>
              <Ionicons name="information-circle" size={22} color={cores.info} />
              <Text style={[fonte.corpo, { flex: 1 }]}>
                Este animal não está disponível para novas solicitações no momento.
              </Text>
            </View>
          </Secao>
        )}
      </View>
    </TelaComTeclado>
  );
}

const styles = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: cores.fundo },
  semFoto: { backgroundColor: cores.neutroFundo, alignItems: 'center', justifyContent: 'center', gap: 6 },
  contadorFoto: { position: 'absolute', right: 12, bottom: 12, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(0,0,0,0.7)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: raio.pill },
  contadorTexto: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  corpo: { padding: 16 },
  nome: { fontSize: 28, fontWeight: '800', color: cores.texto },
  titulo: { ...fonte.corpo, color: cores.textoSecundario, marginTop: 2 },
  linhaStatus: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginTop: 10, marginBottom: 16 },
  local: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  grade: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 },
  item: { width: '50%', flexDirection: 'row', alignItems: 'center', gap: 10, paddingRight: 8 },
  itemNome: { fontSize: 12, color: cores.textoSecundario, fontWeight: '600' },
  itemValor: { fontSize: 15, color: cores.texto, fontWeight: '700' },
  vacina: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 8 },
  avisoIndisponivel: { flexDirection: 'row', gap: 10, alignItems: 'center' },
});
