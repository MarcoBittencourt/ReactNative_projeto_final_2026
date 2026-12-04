import api from '../services/api';

// Monta a URL completa de uma foto retornada pelo backend.
// Aceita URL absoluta (http/https) ou caminho relativo (/uploads/...).
export function obterUrlFoto(foto) {
  const url = typeof foto === 'string' ? foto : foto?.url;
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  const base = String(api.defaults.baseURL || '').replace(/\/+$/, '');
  return `${base}${url.startsWith('/') ? '' : '/'}${url}`;
}

// Retorna a primeira foto disponivel de um animal (ou null).
export function primeiraFotoUrl(animal) {
  return obterUrlFoto(animal?.fotos?.[0]);
}
