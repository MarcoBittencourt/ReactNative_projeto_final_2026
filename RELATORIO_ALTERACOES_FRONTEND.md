# Alterações no frontend — Conexão Pet

## Arquivos alterados
- `src/screens/CriarEditarAnuncioScreen.js`
- `src/screens/DetalheAnuncioScreen.js`
- `src/components/TelaComTeclado.js`
- `src/screens/MeusAnunciosScreen.js`

## Implementado no frontend
- Campo de raça no cadastro e edição, enviado como `raca` para `POST/PUT /animais`.
- Recuperação da raça na edição.
- Consulta da categoria pelo `categoriaId` para exibir o nome correto nos detalhes.
- Correção da leitura de vacinação: a API retorna `vacinaNome`.
- Inclusão de registro de vacinas aplicadas usando `GET /vacinas` e `POST /animais/{animalId}/vacinas`.
- Carregamento dos registros existentes na edição, com inclusão, atualização e remoção.
- O detalhe não declara vacinação comprovada; apresenta apenas registros informados.
- Identificação do proprietário considera `idAnunciante`, presente no DTO de anúncio.
- Lista de anúncios remove imediatamente o item após a API confirmar o DELETE e depois sincroniza com o servidor.
- Ajuste do contêiner de teclado com insets automáticos no iOS. Android já estava configurado com `softwareKeyboardLayoutMode: resize`.

## Limitações que exigem suporte no backend (não alterado)
A API atual não possui estrutura para:
- vacinas pendentes;
- existência de carteira de vacinação;
- anexar/registrar comprovante;
- histórico/observações de saúde em campo próprio.

O endpoint de vacinação exige `vacinaId`, `dataAplicacao` e `dataValidade`; por isso, só são enviados registros de vacinas aplicadas com as duas datas informadas.

A exclusão física do anúncio pode falhar quando existirem solicitações ou conversas vinculadas por chave estrangeira. O frontend mantém a rota atual e mostra o erro retornado; não altera a estratégia de exclusão.

## Testes
As alterações foram verificadas por inspeção estática dos fluxos e contratos da API. Não foi possível executar testes integrados com o backend, banco de dados, Android e iOS neste ambiente.
