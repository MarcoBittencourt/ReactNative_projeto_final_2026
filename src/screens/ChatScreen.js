
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useHeaderHeight } from '@react-navigation/elements';
import api, { extrairMensagemErro } from '../services/api';
import EstadoVazio from '../components/EstadoVazio';
import { cores } from '../theme';

const NOMES = { INTERESSADO: 'Interessado', ANUNCIANTE: 'Anunciante' };

export default function ChatScreen({ route }) {
  const { conversaId, tipoUsuario } = route.params;
  const headerHeight = useHeaderHeight();

  const [mensagens, setMensagens] = useState([]);
  const [texto, setTexto] = useState('');

  const headers = { 'X-Usuario-Tipo': tipoUsuario };

  async function carregarMensagens() {
    try {
      const { data } = await api.get(
          `/conversas/${conversaId}/mensagens`,
          {
            params: { depoisDoId: 0 },
            headers,
          }
      );

      setMensagens(data.content || data || []);

      await api.patch(
          `/conversas/${conversaId}/lidas`,
          {},
          { headers }
      );
    } catch (error) {
      Alert.alert('Erro', extrairMensagemErro(error));
    }
  }

  useEffect(() => {
    carregarMensagens();
  }, [conversaId]);

  async function enviarMensagem() {
    if (!texto.trim()) return;

    try {
      await api.post(
          `/conversas/${conversaId}/mensagens`,
          { conteudo: texto.trim() },
          { headers }
      );

      setTexto('');
      carregarMensagens();
    } catch (error) {
      Alert.alert('Erro ao enviar', extrairMensagemErro(error));
    }
  }

  return (
      <KeyboardAvoidingView
          style={styles.container}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? headerHeight : 0}
      >
        <FlatList
            style={styles.lista}
            data={mensagens}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.listaConteudo}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <EstadoVazio
                  icone="chatbubbles-outline"
                  titulo="Nenhuma mensagem ainda"
                  descricao="Escreva abaixo para começar a conversa."
              />
            }
            renderItem={({ item }) => {
              const minha = item.remetente === tipoUsuario;

              return (
                  <View
                      style={[
                        styles.bolha,
                        minha ? styles.bolhaMinha : styles.bolhaOutro,
                      ]}
                      accessible
                      accessibilityLabel={`${minha ? 'Você' : NOMES[item.remetente] || item.remetente}: ${item.conteudo}`}
                  >
                    <Text style={styles.remetente}>
                      {minha ? 'Você' : NOMES[item.remetente] || item.remetente}
                    </Text>

                    <Text style={styles.conteudo}>
                      {item.conteudo}
                    </Text>
                  </View>
              );
            }}
        />

        <View style={styles.inputRow}>
          <TextInput
              style={styles.input}
              placeholder="Escreva uma mensagem"
              placeholderTextColor="#6B6B6B"
              accessibilityLabel="Campo de mensagem"
              value={texto}
              onChangeText={setTexto}
              multiline
              textAlignVertical="center"
          />

          <TouchableOpacity
              style={styles.btnEnviar}
              onPress={enviarMensagem}
              activeOpacity={0.8}
              disabled={!texto.trim()}
              accessibilityRole="button"
              accessibilityLabel="Enviar mensagem"
          >
            <Ionicons name="send" size={18} color="#FFF" style={{ marginRight: 6 }} />
            <Text style={styles.btnText}>Enviar</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: cores.fundo,
  },

  lista: {
    flex: 1,
  },

  listaConteudo: {
    padding: 16,
    paddingBottom: 20,
    flexGrow: 1,
  },

  bolha: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    maxWidth: '80%',
  },

  bolhaMinha: {
    alignSelf: 'flex-end',
    backgroundColor: cores.primariaClara,
  },

  bolhaOutro: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFF',
  },

  remetente: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4A4D51',
    marginBottom: 3,
  },

  conteudo: {
    fontSize: 16,
    color: '#202124',
  },

  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 22 : 14,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },

  input: {
    flex: 1,
    minHeight: 54,
    maxHeight: 110,
    borderWidth: 1.5,
    borderColor: '#DADCE0',
    borderRadius: 28,
    paddingHorizontal: 18,
    paddingVertical: 12,
    fontSize: 16,
    color: '#202124',
    backgroundColor: '#FFF',
    marginRight: 10,
  },

  btnEnviar: {
    backgroundColor: cores.primaria,
    height: 54,
    minWidth: 105,
    flexDirection: 'row',
    paddingHorizontal: 18,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },

  btnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 16,
  },
});
