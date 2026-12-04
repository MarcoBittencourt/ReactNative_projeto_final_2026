import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { extrairMensagemErro } from '../services/api';
import TelaComTeclado from '../components/TelaComTeclado';
import Campo from '../components/Campo';
import Botao from '../components/Botao';
import { cores, fonte } from '../theme';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erros, setErros] = useState({});
  const [carregando, setCarregando] = useState(false);

  async function handleLogin() {
    const novos = {};
    if (!email.trim()) novos.email = 'Informe seu e-mail.';
    if (!senha.trim()) novos.senha = 'Informe sua senha.';
    setErros(novos);
    if (Object.keys(novos).length) return;

    setCarregando(true);
    try {
      await login(email.trim(), senha);
    } catch (error) {
      Alert.alert('Não foi possível entrar', extrairMensagemErro(error));
    } finally {
      setCarregando(false);
    }
  }

  return (
    <TelaComTeclado contentContainerStyle={styles.container}>
      <View style={styles.logoBox}>
        <View style={styles.logo}><Ionicons name="paw" size={40} color="#FFF" /></View>
        <Text style={styles.titulo} accessibilityRole="header">AdotaPet</Text>
        <Text style={styles.subtitulo}>Conectando animais a novos lares</Text>
      </View>

      <Campo
        label="E-mail"
        obrigatorio
        placeholder="voce@email.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        value={email}
        onChangeText={(t) => { setEmail(t); if (erros.email) setErros((e) => ({ ...e, email: null })); }}
        erro={erros.email}
      />

      <View>
        <Campo
          label="Senha"
          obrigatorio
          placeholder="Digite sua senha"
          secureTextEntry={!mostrarSenha}
          autoCapitalize="none"
          value={senha}
          onChangeText={(t) => { setSenha(t); if (erros.senha) setErros((e) => ({ ...e, senha: null })); }}
          erro={erros.senha}
          onSubmitEditing={handleLogin}
          returnKeyType="go"
        />
        <TouchableOpacity
          style={styles.olho}
          onPress={() => setMostrarSenha((v) => !v)}
          accessibilityRole="button"
          accessibilityLabel={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
        >
          <Ionicons name={mostrarSenha ? 'eye-off-outline' : 'eye-outline'} size={22} color={cores.textoSecundario} />
        </TouchableOpacity>
      </View>

      <Botao titulo="Entrar" onPress={handleLogin} carregando={carregando} />

      <View style={styles.cadastro}>
        <Text style={fonte.corpo}>Ainda não tem conta?</Text>
        <Botao titulo="Criar conta" variante="secundario" onPress={() => navigation.navigate('CadastroUsuario')} style={{ marginTop: 8 }} />
      </View>
    </TelaComTeclado>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 24, backgroundColor: cores.fundo },
  logoBox: { alignItems: 'center', marginBottom: 28 },
  logo: { width: 76, height: 76, borderRadius: 38, backgroundColor: cores.primaria, alignItems: 'center', justifyContent: 'center' },
  titulo: { ...fonte.titulo, fontSize: 30, marginTop: 10 },
  subtitulo: { ...fonte.corpo, color: cores.textoSecundario, marginTop: 2 },
  olho: { position: 'absolute', right: 4, top: 26, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  cadastro: { marginTop: 28, alignItems: 'stretch' },
});
