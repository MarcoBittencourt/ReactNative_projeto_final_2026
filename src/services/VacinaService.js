
import api from './api';

const vacinaService = {
    listar(params = { page: 0, size: 50, sort: 'nome,asc' }) {
        return api.get('/vacinas', { params });
    },

    buscarPorId(id) {
        return api.get(`/vacinas/${id}`);
    },

    criar(dados) {
        return api.post('/vacinas', dados);
    },

    atualizar(id, dados) {
        return api.put(`/vacinas/${id}`, dados);
    },

    excluir(id) {
        return api.delete(`/vacinas/${id}`);
    },
};

export default vacinaService;

