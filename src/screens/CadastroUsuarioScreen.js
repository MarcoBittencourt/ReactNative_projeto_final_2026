import React, { useState } from 'react';
import { View, Text, Alert, StyleSheet } from 'react-native';
import { useHeaderHeight } from '@react-navigation/elements';
import api, { extrairMensagemErro } from '../services/api';
import { buscarEnderecoPorCep } from '../services/ViaCepService';
import TelaComTeclado from '../components/TelaComTeclado';
import Campo from '../components/Campo';
import Botao from '../components/Botao';
import Secao from '../components/Secao';
import { useToast } from '../components/Toast';
import { cores, fonte } from '../theme';

export default function CadastroUsuarioScreen({ navigation }) {
  const headerHeight = useHeaderHeight();
  const { mostrar } = useToast();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [cpf, setCpf] = useState('');
  const [telefone, setTelefone] = useState('');
  const [senha, setSenha] = useState('');

  // Campos preenchidos via API externa ViaCEP
  const [cep, setCep] = useState('');
  const [logradouro, setLogradouro] = useState('');
  const [numero, setNumero] = useState('');
  const [bairro, setBairro] = useState('');
  const [cidade, setCidade] = useState('');
  const [estado, setEstado] = useState('');

  const [erros, setErros] = useState({});
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const limpar = (campo) => setErros((e) => (e[campo] ? { ...e, [campo]: null } : e));

  async function handleBuscarCep() {
    setBuscandoCep(true);
    try {
      const dados = await buscarEnderecoPorCep(cep);
      setLogradouro(dados.logradouro);
      setBairro(dados.bairro);
      setCidade(dados.cidade);
      setEstado(dados.estado);
      setErros((e) => ({ ...e, cep: null, cidade: null, estado: null }));
    } catch (error) {
      setErros((e) => ({ ...e, cep: error.message }));
    } finally {
      setBuscandoCep(false);
    }
  }

  async function handleCadastrar() {
    const n = {};
    if (!nome.trim()) n.nome = 'Informe seu nome completo.';
    if (!email.trim()) n.email = 'Informe seu e-mail.';
    if (!cpf.trim()) n.cpf = 'Informe seu CPF (somente números).';
    if (!senha) n.senha = 'Crie uma senha.';
    if (!cep.trim()) n.cep = 'Informe o CEP e toque em “Buscar endereço”.';
    if (!cidade.trim()) n.cidade = 'Informe a cidade.';
    if (!estado.trim()) n.estado = 'Informe o estado.';
    setErros(n);
    if (Object.keys(n).length) {
      Alert.alert('Faltam informações', 'Revise os campos destacados em vermelho e tente novamente.');
      return;
    }

    setSalvando(true);
    try {
      await api.post('/usuarios', {
        nome, email, cpf, telefone, senha,
        endereco: { cep, logradouro, numero, bairro, cidade, estado },
      });
      mostrar('Conta criada! Entre com seu e-mail e senha.');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Não foi possível criar a conta', extrairMensagemErro(error));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <TelaComTeclado offset={headerHeight} contentContainerStyle={styles.container}>
      <Text style={styles.intro}>Crie sua conta para adotar ou anunciar animais. Campos com * são obrigatórios.</Text>

      <Secao titulo="1. Dados pessoais">
        <Campo label="Nome completo" obrigatorio value={nome} onChangeText={(t) => { setNome(t); limpar('nome'); }} erro={erros.nome} autoComplete="name" />
        <Campo label="E-mail" obrigatorio placeholder="voce@email.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" value={email} onChangeText={(t) => { setEmail(t); limpar('email'); }} erro={erros.email} />
        <Campo label="CPF" obrigatorio ajuda="Digite somente os números." keyboardType="numeric" maxLength={11} value={cpf} onChangeText={(t) => { setCpf(t); limpar('cpf'); }} erro={erros.cpf} />
        <Campo label="Telefone" placeholder="Ex.: (82) 99999-0000" keyboardType="phone-pad" value={telefone} onChangeText={setTelefone} />
        <Campo label="Senha" obrigatorio secureTextEntry autoCapitalize="none" value={senha} onChangeText={(t) => { setSenha(t); limpar('senha'); }} erro={erros.senha} />
      </Secao>

      <Secao titulo="2. Endereço" descricao="Digite o CEP e toque em “Buscar endereço” para preencher automaticamente. Seu bairro aparece nos seus anúncios.">
        <Campo label="CEP" obrigatorio placeholder="8 dígitos" keyboardType="numeric" maxLength={8} value={cep} onChangeText={(t) => { setCep(t); limpar('cep'); }} erro={erros.cep} />
        <Botao titulo="Buscar endereço" variante="secundario" icone="search" onPress={handleBuscarCep} carregando={buscandoCep} style={{ marginBottom: 14 }} />

        <Campo label="Logradouro" value={logradouro} onChangeText={setLogradouro} />
        <View style={styles.row}>
          <Campo style={{ flex: 1 }} label="Número" keyboardType="numeric" value={numero} onChangeText={setNumero} />
          <Campo style={{ flex: 2 }} label="Bairro" value={bairro} onChangeText={setBairro} />
        </View>
        <View style={styles.row}>
          <Campo style={{ flex: 3 }} label="Cidade" obrigatorio value={cidade} onChangeText={(t) => { setCidade(t); limpar('cidade'); }} erro={erros.cidade} />
          <Campo style={{ flex: 1.3 }} label="UF" obrigatorio maxLength={2} autoCapitalize="characters" value={estado} onChangeText={(t) => { setEstado(t); limpar('estado'); }} erro={erros.estado} />
        </View>
      </Secao>

      <Botao titulo="Criar conta" icone="checkmark" onPress={handleCadastrar} carregando={salvando} />
      <Botao titulo="Cancelar" variante="texto" onPress={() => navigation.goBack()} disabled={salvando} style={{ marginTop: 6 }} />
    </TelaComTeclado>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: cores.fundo },
  intro: { ...fonte.corpo, color: cores.textoSecundario, marginBottom: 14 },
  row: { flexDirection: 'row', gap: 10 },
});
