import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useHeaderHeight } from '@react-navigation/elements';
import { useAuth } from '../contexts/AuthContext';
import api, { extrairMensagemErro } from '../services/api';
import TelaComTeclado from '../components/TelaComTeclado';
import Campo from '../components/Campo';
import Botao from '../components/Botao';
import Secao from '../components/Secao';
import { useToast } from '../components/Toast';
import { cores, raio, fonte, sombra } from '../theme';

const ATALHOS = [
  {
    icone: 'megaphone-outline',
    titulo: 'Meus anúncios',
    descricao: 'Veja, edite ou exclua os animais que você anunciou',
    destino: 'MeusAnuncios',
  },
  {
    icone: 'medkit-outline',
    titulo: 'Vacinas',
    descricao: 'Crie e gerencie as vacinas dos animais',
    destino: 'Vacinas',
    stack: true,
  },
  {
    icone: 'pricetags-outline',
    titulo: 'Categorias de animais',
    descricao: 'Crie e gerencie tipos como Cachorro e Gato',
    destino: 'Categorias',
    stack: true,
  },
];

export default function PerfilScreen({ navigation }) {
  const { usuario, setUsuario, logout } = useAuth();
  const headerHeight = useHeaderHeight();
  const { mostrar } = useToast();

  const [nome, setNome] = useState(usuario?.nome || '');
  const [telefone, setTelefone] = useState(usuario?.telefone || '');
  const [erroNome, setErroNome] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function handleAtualizarPerfil() {
    if (!nome.trim()) {
      setErroNome('O nome não pode ficar vazio.');
      return;
    }

    setErroNome('');
    setSalvando(true);

    try {
      const { data } = await api.put(`/usuarios/${usuario.id}`, {
        nome,
        email: usuario.email,
        telefone,
      });

      setUsuario(data);
      mostrar('Dados pessoais salvos.');
    } catch (error) {
      Alert.alert(
          'Não foi possível salvar seus dados',
          extrairMensagemErro(error)
      );
    } finally {
      setSalvando(false);
    }
  }

  function confirmarSaida() {
    Alert.alert(
        'Sair da conta?',
        'Você precisará entrar novamente com e-mail e senha.',
        [
          { text: 'Continuar no app', style: 'cancel' },
          { text: 'Sair', style: 'destructive', onPress: logout },
        ]
    );
  }

  return (
      <TelaComTeclado
          offset={headerHeight}
          contentContainerStyle={styles.container}
      >
        <View style={styles.cabecalho}>
          <View
              style={styles.avatar}
              accessibilityElementsHidden
              importantForAccessibility="no"
          >
            <Text style={styles.avatarTexto}>
              {(usuario?.nome || '?').charAt(0).toUpperCase()}
            </Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.nome} numberOfLines={1}>
              {usuario?.nome}
            </Text>

            <Text style={fonte.auxiliar} numberOfLines={1}>
              {usuario?.email}
            </Text>

            {usuario?.perfil ? (
                <Text style={styles.perfil}>
                  Perfil: {usuario.perfil}
                </Text>
            ) : null}
          </View>
        </View>

        <Text style={styles.grupo} accessibilityRole="header">
          Atalhos
        </Text>

        <View style={styles.menu}>
          {ATALHOS.map((a, i) => (
              <TouchableOpacity
                  key={a.titulo}
                  style={[
                    styles.menuItem,
                    i > 0 && styles.menuItemBorda,
                  ]}
                  onPress={() => {
                    if (a.stack) {
                      navigation.getParent()?.navigate(a.destino);
                    } else {
                      navigation.navigate(a.destino);
                    }
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`${a.titulo}. ${a.descricao}`}
              >
                <Ionicons
                    name={a.icone}
                    size={24}
                    color={cores.primaria}
                />

                <View style={{ flex: 1 }}>
                  <Text style={styles.menuTitulo}>
                    {a.titulo}
                  </Text>

                  <Text style={fonte.auxiliar}>
                    {a.descricao}
                  </Text>
                </View>

                <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={cores.textoSecundario}
                />
              </TouchableOpacity>
          ))}
        </View>

        <Secao
            titulo="Dados pessoais"
            descricao="Seu e-mail não pode ser alterado aqui."
        >
          <Campo
              label="Nome"
              obrigatorio
              value={nome}
              onChangeText={(t) => {
                setNome(t);
                if (erroNome) setErroNome('');
              }}
              erro={erroNome}
          />

          <Campo
              label="Telefone"
              placeholder="Ex.: (82) 99999-0000"
              keyboardType="phone-pad"
              value={telefone}
              onChangeText={setTelefone}
          />

          <Botao
              titulo="Salvar alterações"
              icone="checkmark"
              onPress={handleAtualizarPerfil}
              carregando={salvando}
          />
        </Secao>

        <Botao
            titulo="Sair da conta"
            variante="perigo"
            icone="log-out-outline"
            onPress={confirmarSaida}
        />
      </TelaComTeclado>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: cores.fundo,
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 20,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: cores.primaria,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarTexto: {
    color: '#FFF',
    fontSize: 26,
    fontWeight: '800',
  },
  nome: {
    fontSize: 20,
    fontWeight: '800',
    color: cores.texto,
  },
  perfil: {
    fontSize: 12,
    fontWeight: '700',
    color: cores.primariaEscura,
    marginTop: 2,
  },
  grupo: {
    ...fonte.secao,
    marginBottom: 8,
  },
  menu: {
    backgroundColor: cores.superficie,
    borderRadius: raio.lg,
    marginBottom: 20,
    overflow: 'hidden',
    ...sombra,
  },
  menuItem: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
  },
  menuItemBorda: {
    borderTopWidth: 1,
    borderTopColor: cores.bordaSuave,
  },
  menuTitulo: {
    fontSize: 16,
    fontWeight: '700',
    color: cores.texto,
  },
});