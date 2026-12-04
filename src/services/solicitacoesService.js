import api from './api';

const solicitacoesService = {
  // Criar solicitação de adoção
  criar(payload) {
    // payload esperado: { anuncioId, mensagem }
    return api.post('/solicitacoes', payload);
  },

  // Listar solicitações enviadas pelo usuário autenticado
  listarEnviadas(params = { page: 0, size: 20 }) {
    return api.get('/solicitacoes/enviadas', { params });
  },

  // Listar solicitações recebidas nos anúncios do usuário autenticado
  listarRecebidas(params = { page: 0, size: 20 }) {
    return api.get('/solicitacoes/recebidas', { params });
  },

  // Transições de estado (aprovar, recusar, cancelar)
  aprovar(id) {
    return api.patch(`/solicitacoes/${id}/aprovar`);
  },

  recusar(id) {
    return api.patch(`/solicitacoes/${id}/recusar`);
  },

  cancelar(id) {
    return api.patch(`/solicitacoes/${id}/cancelar`);
  },
};

export default solicitacoesService;