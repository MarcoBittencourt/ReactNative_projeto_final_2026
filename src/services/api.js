
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

// Identifica automaticamente o IP da máquina que está executando o Expo
const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.manifest?.debuggerHost ||
    Constants.manifest2?.extra?.expoClient?.hostUri;

const ip = hostUri?.split(':')[0];

// Endereço automático do backend
const api = axios.create({
  baseURL: ip ? `http://${ip}:8081` : 'http://192.168.0.74:8081',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Injeta automaticamente o Bearer Token em todas as rotas protegidas
api.interceptors.request.use(
    async (config) => {
      const token = await AsyncStorage.getItem('@adocao:token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
);

// Padroniza o tratamento de erros retornados pelo GlobalExceptionHandler do Spring Boot
export function extrairMensagemErro(error) {
  if (error.response && error.response.data) {
    const data = error.response.data;
    if (data.campos) {
      const detalhes = Object.entries(data.campos)
          .map(([campo, msg]) => `• ${campo}: ${msg}`)
          .join('\n');
      return `${data.mensagem || 'Dados inválidos'}:\n${detalhes}`;
    }
    const status = error.response.status;
    const porStatus = {
      400: 'Alguns dados enviados não são válidos. Revise o formulário.',
      401: 'Sua sessão expirou ou os dados de acesso estão incorretos. Entre novamente.',
      403: 'Você não tem permissão para fazer isso.',
      404: 'Não encontramos o que você procurava. Pode ter sido removido.',
      409: 'Essa ação conflita com outra informação já cadastrada.',
    };
    const detalhe = typeof data === 'object' ? (data.mensagem || data.erro || data.message) : null;
    return detalhe || porStatus[status] || 'O servidor não conseguiu concluir a ação. Tente novamente em instantes.';
  }
  if (error.request) {
    return 'Não foi possível conectar ao servidor. Verifique sua internet e se o backend está em execução (porta 8081).';
  }
  return error.message || 'Erro desconhecido.';
}

export default api;
