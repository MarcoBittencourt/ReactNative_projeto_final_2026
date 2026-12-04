import axios from 'axios';

export async function buscarEnderecoPorCep(cep) {
  const cepLimpo = cep.replace(/\D/g, '');
  if (cepLimpo.length !== 8) {
    throw new Error('O CEP deve conter exatamente 8 dígitos.');
  }

  const response = await axios.get(`https://viacep.com.br/ws/${cepLimpo}/json/`);
  if (response.data.erro) {
    throw new Error('CEP não encontrado na base do ViaCEP.');
  }

  return {
    logradouro: response.data.logradouro || '',
    bairro: response.data.bairro || '',
    cidade: response.data.localidade || '',
    estado: response.data.uf || '',
  };
}