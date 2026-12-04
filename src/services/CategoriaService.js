import api from './api';

const categoriaService = {
  listar(params = { page: 0, size: 50, sort: 'nome,asc' }) {
    return api.get('/categorias', { params });
  },

  buscarPorId(id) {
    return api.get(`/categorias/${id}`);
  },

  criar(dados) {
    // dados: { nome }
    return api.post('/categorias', dados);
  },

  atualizar(id, dados) {
    // dados: { nome }
    return api.put(`/categorias/${id}`, dados);
  },

  excluir(id) {
    return api.delete(`/categorias/${id}`);
  },
};

export default categoriaService;