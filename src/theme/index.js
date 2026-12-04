// Design tokens do aplicativo. Todos os pares texto/fundo abaixo atendem WCAG AA (>= 4,5:1).
export const cores = {
  primaria: '#C2410C',
  primariaEscura: '#9A3412',
  primariaClara: '#FFEDE0',
  fundo: '#F6F4F1',
  superficie: '#FFFFFF',
  borda: '#DAD5CE',
  bordaSuave: '#ECE8E3',
  texto: '#202124',
  textoSecundario: '#5F6368',
  textoSobrePrimaria: '#FFFFFF',
  sucesso: '#137333',
  sucessoFundo: '#E6F4EA',
  alerta: '#8A5300',
  alertaFundo: '#FFF3D6',
  erro: '#B3261E',
  erroFundo: '#FCE8E6',
  info: '#1A57B8',
  infoFundo: '#E8F0FE',
  neutro: '#3C4043',
  neutroFundo: '#ECEFF1',
};

export const espaco = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const raio = { sm: 8, md: 12, lg: 16, pill: 999 };
export const alvoMinimo = 48; // tamanho minimo de area tocavel

export const fonte = {
  titulo: { fontSize: 24, fontWeight: '800', color: cores.texto },
  subtitulo: { fontSize: 18, fontWeight: '700', color: cores.texto },
  secao: { fontSize: 16, fontWeight: '700', color: cores.texto },
  corpo: { fontSize: 15, lineHeight: 22, color: cores.texto },
  auxiliar: { fontSize: 13, lineHeight: 18, color: cores.textoSecundario },
  label: { fontSize: 14, fontWeight: '600', color: cores.texto },
};

export const sombra = {
  shadowColor: '#000',
  shadowOpacity: 0.08,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 2 },
  elevation: 2,
};

// Largura maxima do conteudo em telas grandes (tablet/web).
export const LARGURA_MAXIMA = 720;

// Status conhecidos do anuncio. Status desconhecidos recebem aparencia neutra
// e o texto original do backend (formatado), sem inventar significados.
const STATUS_CONHECIDOS = {
  DISPONIVEL: { rotulo: 'Disponível', icone: 'checkmark-circle', cor: cores.sucesso, fundo: cores.sucessoFundo },
  EM_PROCESSO: { rotulo: 'Em processo de adoção', icone: 'time', cor: cores.alerta, fundo: cores.alertaFundo },
  EM_ANALISE: { rotulo: 'Em análise', icone: 'time', cor: cores.alerta, fundo: cores.alertaFundo },
  RESERVADO: { rotulo: 'Reservado', icone: 'time', cor: cores.alerta, fundo: cores.alertaFundo },
  ADOTADO: { rotulo: 'Adotado', icone: 'heart', cor: cores.info, fundo: cores.infoFundo },
  FINALIZADO: { rotulo: 'Finalizado', icone: 'flag', cor: cores.info, fundo: cores.infoFundo },
  INDISPONIVEL: { rotulo: 'Indisponível', icone: 'close-circle', cor: cores.erro, fundo: cores.erroFundo },
  // Status de solicitacoes
  PENDENTE: { rotulo: 'Pendente', icone: 'time', cor: cores.alerta, fundo: cores.alertaFundo },
  APROVADA: { rotulo: 'Aprovada', icone: 'checkmark-circle', cor: cores.sucesso, fundo: cores.sucessoFundo },
  APROVADO: { rotulo: 'Aprovada', icone: 'checkmark-circle', cor: cores.sucesso, fundo: cores.sucessoFundo },
  RECUSADA: { rotulo: 'Recusada', icone: 'close-circle', cor: cores.erro, fundo: cores.erroFundo },
  RECUSADO: { rotulo: 'Recusada', icone: 'close-circle', cor: cores.erro, fundo: cores.erroFundo },
  CANCELADA: { rotulo: 'Cancelada', icone: 'remove-circle', cor: cores.neutro, fundo: cores.neutroFundo },
  CANCELADO: { rotulo: 'Cancelada', icone: 'remove-circle', cor: cores.neutro, fundo: cores.neutroFundo },
};

export function formatarStatus(status) {
  const chave = String(status || '').toUpperCase();
  if (STATUS_CONHECIDOS[chave]) return STATUS_CONHECIDOS[chave];
  const texto = String(status || 'Sem status')
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase());
  return { rotulo: texto, icone: 'ellipse', cor: cores.neutro, fundo: cores.neutroFundo };
}

const ROTULOS = {
  PEQUENO: 'Pequeno', MEDIO: 'Médio', GRANDE: 'Grande',
  MACHO: 'Macho', FEMEA: 'Fêmea',
};
export const rotulo = (v) => ROTULOS[String(v || '').toUpperCase()] || v;
