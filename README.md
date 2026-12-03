# 🐾 Conexão Pet — Aplicativo Mobile de Adoção de Animais

Aplicativo mobile **full stack** que conecta pessoas que querem disponibilizar animais para adoção a pessoas interessadas em adotá-los. O projeto reúne um app **React Native**, um **backend próprio** (API REST em Java/Spring Boot) e um **banco de dados MySQL**, além da integração com uma **API externa** (ViaCEP).

Projeto prático em grupo: *Desenvolvimento de Aplicativo Mobile Full Stack* (tema livre).

---

## 📑 Sumário

1. [Sobre o projeto](#-sobre-o-projeto)
2. [Equipe](#-equipe)
3. [Arquitetura](#-arquitetura)
4. [Tecnologias](#-tecnologias)
5. [Requisitos](#-requisitos)
6. [Aplicativo mobile](#-aplicativo-mobile-react-native)
7. [API externa (ViaCEP)](#-integração-com-api-externa-viacep)
8. [Backend (API REST)](#-backend-api-rest)
9. [Banco de dados](#-banco-de-dados)
10. [Como executar](#-como-executar)
11. [Testes](#-testes)
12. [Entregáveis](#-entregáveis)
13. [Relatório de participação](#-relatório-de-participação)
14. [Limitações conhecidas](#-limitações-conhecidas)

---

## 📌 Sobre o projeto

**Problema:** muitos animais precisam de um lar e muitas pessoas querem adotar, mas falta um canal organizado para os dois lados se encontrarem, conversarem e formalizarem o pedido.

**Solução:** o Conexão Pet permite que um usuário publique anúncios de animais, e que outros usuários consultem, filtrem, enviem solicitações de adoção e conversem com o anunciante, tudo pelo celular.

**Público-alvo:** pessoas que querem adotar, protetores independentes e ONGs de animais.

### Objetivos

- Cadastrar e autenticar usuários.
- Cadastrar animais (com fotos e categorias) e registrar a vacinação de cada um.
- Criar e gerenciar anúncios de adoção.
- Permitir solicitações de adoção, com aprovação, recusa e cancelamento.
- Possibilitar a comunicação entre interessado e anunciante.
- Aplicar boas práticas de desenvolvimento e organização de código.

---

## 👥 Equipe

| Nome | GitHub | Aplicativo mobile |
| ---- | ------ | ----------------- |
| Alexandre | [@Alexandre13444](https://github.com/Alexandre13444) | Testes e documentação |
| Gustavo Rodrigues | [@Guxzz0](https://github.com/Guxzz0) | Mensagens e conversas |
| João Victor | [@joaolindberg](https://github.com/joaolindberg) | Solicitações de adoção |
| José Miguel | [@mcorreiad](https://github.com/mcorreiad) | Anúncios |
| José Rodrigo | [@Rodriguinn](https://github.com/Rodriguinn) | Login e cadastro |
| Marco Bittencourt | [@MarcoBittencourt](https://github.com/MarcoBittencourt) | Classes e categorias de animal |

O detalhamento individual está em [Relatório de participação](#-relatório-de-participação).

---

## 🏗️ Arquitetura

```mermaid
flowchart LR
    A["📱 App React Native<br/>(React Navigation)"] -- "HTTP + JSON<br/>Bearer JWT" --> B["⚙️ Backend Spring Boot<br/>API REST :8081"]
    B -- "JPA / Hibernate" --> C[("🗄️ MySQL<br/>conexao_pet")]
    A -- "HTTP + JSON<br/>GET /ws/{cep}/json" --> D["🌐 API externa<br/>ViaCEP"]
    B --- E["📁 Pasta uploads/<br/>fotos dos animais"]
```

- O **app** consome a API REST própria (com o token JWT) e a API externa **ViaCEP**.
- O **backend** valida, aplica as regras de negócio e persiste no **MySQL**.
- As fotos dos animais são enviadas pelo app, gravadas em disco pelo backend e servidas por uma rota pública.

### Camadas do backend

| Pacote | Responsabilidade |
| ------ | ---------------- |
| `Controller` | Recebe as requisições HTTP e devolve `ResponseEntity` |
| `Service` | Regras de negócio e transações |
| `Repository` | Acesso ao banco (Derived Queries e `@Query`) |
| `Model` | Entidades JPA e enums |
| `Shared` | DTOs de entrada (`*Request`) e saída (`*Response`) |
| `Security` | JWT, `SecurityConfig` e `SecurityFilter` |
| `Exception` | `GlobalExceptionHandler` e exceções de negócio |

### Estrutura do app mobile

```text
ConexaoPetMobile/
├── App.js                  # providers (SafeArea, Auth, Toast) e navegação
├── app.json
├── package.json
└── src/
    ├── components/         # Botao, Campo, AnuncioCard, EstadoVazio, Secao,
    │                       # StatusBadge, TelaComTeclado, Toast, Opcoes
    ├── contexts/           # AuthContext (sessão do usuário e token)
    ├── navigation/         # AppNavigator (Stack + Bottom Tabs)
    ├── screens/            # 11 telas
    ├── services/           # api.js (axios), ViaCepService.js, CategoriaService.js
    ├── theme/              # cores, fontes e espaçamentos
    └── utils/              # fotoUrl.js
```

---

## 🛠️ Tecnologias

**Aplicativo mobile**

| Tecnologia | Uso | Versão |
| ---------- | --- | ------ |
| React Native | Interface do aplicativo | 0.88.1 |
| React | Biblioteca de componentes | 19.3.0 |
| Expo (SDK 58) | Execução, build e acesso aos recursos do aparelho | 58.1.1 |
| React Navigation (`@react-navigation/native`) | Núcleo da navegação | 7.5.2 |
| React Navigation (`@react-navigation/native-stack`) | Stack Navigation | 7.21.1 |
| React Navigation (`@react-navigation/bottom-tabs`) | Bottom Tab Navigation | 7.22.0 |
| `react-native-screens` e `react-native-safe-area-context` | Dependências do React Navigation | 4.30.1 e 5.11.1 |
| axios | Requisições HTTP (backend próprio e ViaCEP) | 1.22.0 |
| `@react-native-async-storage/async-storage` | Guardar o token JWT no aparelho | 2.2.0 |
| `expo-image-picker` | Escolher fotos da galeria para o anúncio | 58.0.10 |
| `@expo/vector-icons` | Ícones | 15.1.1 |
| `expo-status-bar` | Barra de status | 58.0.5 |

> Versões conforme o `package-lock.json` do projeto.

**Backend**

Java 21 · Spring Boot 4.0.0 · Spring Web MVC · Spring Data JPA / Hibernate 7 · Spring Security · JWT (jjwt 0.12.6) · BCrypt · Bean Validation · Maven Wrapper

**Banco de dados:** MySQL (schema `conexao_pet`)

**Ferramentas:** Git e GitHub · Postman e Newman (testes da API)

---

## ✅ Requisitos

### Requisitos funcionais

| Código | Requisito | Como o projeto atende | Status |
| ------ | --------- | --------------------- | ------ |
| RF01 | Cadastro de informações | Formulários de cadastro de usuário, de animal com anúncio, de categoria, de solicitação de adoção e de mensagem, enviados por `POST` ao backend | ✅ |
| RF02 | Consulta | Listagem de anúncios, detalhe do animal (com fotos e vacinas), meus anúncios, solicitações e conversas, lidos do banco via `GET` | ✅ |
| RF03 | Atualização | `PUT` no perfil, no animal, no anúncio e na categoria; `PATCH` para aprovar, recusar e cancelar solicitações | ✅ |
| RF04 | Exclusão | `DELETE` de anúncios (Meus anúncios), de categorias e de fotos do animal | ✅ |
| RF05 | Pesquisa ou filtragem | Busca por nome e filtro por porte na tela de adoções | ✅ |
| RF06 | Integração externa | **ViaCEP** no cadastro de usuário (preenchimento do endereço pelo CEP) | ✅ |
| RF07 | Navegação | React Navigation com Stack e Bottom Tabs, passando parâmetros entre telas | ✅ |
| RF08 | Persistência | Dados gravados no MySQL; a sessão do usuário (token) fica no AsyncStorage e é restaurada ao reabrir o app | ✅ |
| RF09 | Tratamento de erros | Mensagens claras (`Alert` e *toast*) geradas a partir do JSON de erro padronizado da API | ✅ |

### Requisitos técnicos

| Requisito | Status | Onde |
| --------- | ------ | ---- |
| Pelo menos 6 telas funcionais | ✅ | 11 telas em `src/screens` |
| Interface organizada para dispositivos móveis | ✅ | Tema central, teclado tratado (`TelaComTeclado`), áreas seguras (`SafeAreaProvider`) |
| Componentização e reutilização de componentes | ✅ | 9 componentes em `src/components` reutilizados nas telas |
| `useState` e `useEffect` | ✅ | Usados em todas as telas (além de `useCallback`, `useMemo` e `useContext`) |
| `FlatList` para exibir dados | ✅ | Adoções, Meus anúncios, Solicitações, Conversas, Chat e Categorias |
| Formulários com validação | ✅ | Login, cadastro, anúncio, solicitação, perfil e categorias |
| Tratamento de erros e indicadores de carregamento | ✅ | `ActivityIndicator`, *pull to refresh*, `Alert` e `Toast` |
| Comunicação com o backend | ✅ | Cliente axios único em `src/services/api.js` |
| `fetch` ou `axios` para requisições HTTP | ✅ | axios 1.22.0 |
| Stack Navigation + Bottom Tab ou Drawer | ✅ | `native-stack` e `bottom-tabs` |
| Passagem de parâmetros entre telas | ✅ | `anuncioId`, `anuncio`, `conversaId`, `tipoUsuario`, `titulo` |
| Pelo menos uma API externa | ✅ | ViaCEP |
| Backend próprio com GET, POST, PUT/PATCH e DELETE | ✅ | API REST em Spring Boot (51 endpoints) |
| JSON, validações, tratamento de erros e status HTTP | ✅ | `GlobalExceptionHandler` e Bean Validation |
| Banco com CRUD e no mínimo 3 entidades | ✅ | MySQL com 11 entidades |

---

## 📱 Aplicativo mobile (React Native)

### Telas

| # | Tela | Função | Endpoint(s) usados |
| - | ---- | ------ | ------------------ |
| 1 | `LoginScreen` | Autenticar o usuário e guardar o token | `POST /auth/login`, `GET /usuarios/me` |
| 2 | `CadastroUsuarioScreen` | Criar conta, com busca de endereço pelo CEP (ViaCEP) | `POST /usuarios` + ViaCEP |
| 3 | `HomeAnunciosScreen` (aba **Adoções**) | Lista de animais disponíveis com busca por nome e filtro por porte | `GET /anuncios/listaAnuncio`, `GET /animais/{id}`, `GET /animais/{id}/fotos` |
| 4 | `DetalheAnuncioScreen` | Dados do animal, fotos e vacinas; enviar solicitação; iniciar conversa | `GET /anuncios/{id}`, `/animais/{id}/vacinas`, `/fotos`, `POST /solicitacoes/anuncios/{id}`, `POST /conversas` |
| 5 | `CriarEditarAnuncioScreen` | Cadastrar ou editar animal e anúncio, com upload e remoção de fotos | `GET /categorias`, `POST/PUT /animais`, `POST /anuncios/cadastrar`, `PUT /anuncios/{id}`, `POST/DELETE /animais/{id}/fotos` |
| 6 | `MeusAnunciosScreen` (aba **Anúncios**) | Anúncios do usuário, com editar e excluir | `GET /anuncios/meus`, `DELETE /anuncios/{id}` |
| 7 | `SolicitacoesScreen` (aba **Solicitações**) | Abas Recebidas e Enviadas; aprovar, recusar e cancelar | `GET /solicitacoes/recebidas`, `/enviadas`, `PATCH /solicitacoes/{id}/aprovar`, `/recusar`, `/cancelar` |
| 8 | `ConversasScreen` (aba **Conversas**) | Lista de conversas como interessado ou anunciante | `GET /conversas` |
| 9 | `ChatScreen` | Histórico e envio de mensagens, marcando como lidas | `GET/POST /conversas/{id}/mensagens`, `PATCH /conversas/{id}/lidas` |
| 10 | `PerfilScreen` (aba **Perfil**) | Editar nome e telefone, atalhos e sair da conta | `PUT /usuarios/{id}` |
| 11 | `CategoriasScreen` | Criar, editar e excluir categorias de animais | `GET/POST /categorias`, `PUT/DELETE /categorias/{id}` |

### Navegação

A navegação depende do estado de autenticação: sem usuário logado o app mostra apenas as telas de acesso; com usuário logado, mostra o aplicativo completo.

| Tipo | Telas | Observação |
| ---- | ----- | ---------- |
| **Stack Navigation** (usuário deslogado) | `Login` → `CadastroUsuario` | Avançar e voltar |
| **Stack Navigation** (usuário logado) | `MainTabs`, `DetalheAnuncio`, `CriarEditarAnuncio`, `Chat`, `Categorias` | Telas abertas sobre as abas |
| **Bottom Tab Navigation** | Adoções · Anúncios · Solicitações · Conversas · Perfil | Principais áreas do app, com ícones |

**Parâmetros passados entre telas**

| Origem → Destino | Parâmetros |
| ---------------- | ---------- |
| Adoções ou Meus anúncios → `DetalheAnuncio` | `anuncioId` |
| Meus anúncios ou Detalhe → `CriarEditarAnuncio` | `anuncio` (opcional; quando presente a tela entra em modo de edição) |
| Conversas ou Detalhe → `Chat` | `conversaId`, `titulo`, `tipoUsuario` |

### Boas práticas aplicadas

- **Componentes reutilizáveis:** `Botao`, `Campo`, `AnuncioCard`, `EstadoVazio`, `Secao`, `StatusBadge`, `TelaComTeclado`, `Toast` e `Opcoes`.
- **Estado e efeitos:** `useState` e `useEffect` para dados e carregamento, `useCallback` e `useMemo` para otimizar, e `useContext` para a autenticação.
- **Validação de formulários:** campos obrigatórios e formatos checados antes do envio, com a mensagem de erro exibida no próprio campo.
- **Carregamento e erros:** `ActivityIndicator`, *pull to refresh* e mensagens traduzidas por `extrairMensagemErro`, que lê o JSON de erro padronizado da API.
- **Cliente HTTP único:** instância do axios com tempo limite de 10 segundos e *interceptor* que injeta o `Authorization: Bearer <token>`.
- **Tema centralizado:** cores, fontes e espaçamentos em `src/theme`.

### Autenticação no app

1. O usuário faz login em `POST /auth/login` e recebe `{ "token": "..." }` (JWT com validade de 2 horas).
2. O app guarda o token no **AsyncStorage** (chave `@adocao:token`) e carrega o perfil com `GET /usuarios/me`.
3. Um *interceptor* do axios envia o token em todas as chamadas seguintes.
4. Ao reabrir o app, a sessão é restaurada: o token é validado com `GET /usuarios/me`; se estiver expirado ou inválido, é descartado e o usuário volta ao login.
5. Durante o uso, uma resposta `401` exibe a mensagem "Sua sessão expirou…". **Sair da conta** (Perfil) remove o token.
6. As rotas de **conversas** exigem o cabeçalho `X-Usuario-Tipo` (`ANUNCIANTE` ou `INTERESSADO`), enviado pelas telas Conversas, Chat e Detalhe.

---

## 🌐 Integração com API externa (ViaCEP)

O app usa o **ViaCEP**, serviço público e gratuito de consulta de endereços a partir do CEP. A consulta é feita **direto do aplicativo**, sem passar pelo backend, e não exige chave de API.

| Item | Informação |
| ---- | ---------- |
| API | ViaCEP |
| Endpoint | `GET https://viacep.com.br/ws/{cep}/json/` |
| Arquivo | `src/services/ViaCepService.js` (função `buscarEnderecoPorCep`) |
| Tela | `CadastroUsuarioScreen`, seção "2. Endereço" |
| Finalidade | Preencher o endereço do usuário a partir do CEP, evitando digitação e erros. O usuário possui `Endereco` no backend, e o bairro aparece nos anúncios dele |
| Biblioteca | axios |

### Como funciona

1. O usuário digita o CEP (somente números, até 8 dígitos) e toca em **Buscar endereço**.
2. O serviço remove tudo que não for dígito e **valida que o CEP tem exatamente 8 dígitos**.
3. O app chama o ViaCEP e mostra um indicador de carregamento no botão enquanto aguarda.
4. Os campos **Logradouro, Bairro, Cidade e UF** são preenchidos automaticamente, e os erros de cidade e estado são limpos.
5. O usuário informa o **número** manualmente e pode corrigir qualquer campo preenchido.
6. Ao tocar em **Criar conta**, o endereço completo segue para o backend dentro do objeto `endereco` em `POST /usuarios`, onde é validado e gravado.

### Dados utilizados

Exemplo de resposta do ViaCEP:

```json
{
  "cep": "01001-000",
  "logradouro": "Praça da Sé",
  "complemento": "lado ímpar",
  "bairro": "Sé",
  "localidade": "São Paulo",
  "uf": "SP",
  "ibge": "3550308",
  "ddd": "11"
}
```

| Campo do ViaCEP | Campo do formulário |
| --------------- | ------------------- |
| `logradouro` | Logradouro |
| `bairro` | Bairro |
| `localidade` | Cidade |
| `uf` | UF (estado) |

Os demais campos da resposta (`complemento`, `ibge`, `ddd` etc.) não são usados.

### Tratamento de erros

| Situação | Comportamento no app |
| -------- | -------------------- |
| CEP vazio ou com menos de 8 dígitos | Mensagem "O CEP deve conter exatamente 8 dígitos." no campo CEP, sem chamar a API |
| CEP inexistente (o ViaCEP responde com `erro: true`) | Mensagem "CEP não encontrado na base do ViaCEP." no campo CEP |
| Falha de rede ou serviço indisponível | A mensagem do erro é exibida no campo CEP e o formulário continua utilizável |
| Endereço não carregado | O usuário pode digitar cidade e UF manualmente |
| Campos obrigatórios vazios | O cadastro é bloqueado e os campos são destacados |

### Decisões de projeto

- A chamada usa o **axios padrão, não a instância `api` do backend**, para que o token JWT **nunca seja enviado a um serviço de terceiros**.
- A busca é acionada por um botão, e não a cada digitação, para limitar as requisições.
- A API externa **não substitui** o backend próprio: o endereço continua sendo validado e armazenado pelo backend no MySQL.

---

## ⚙️ Backend (API REST)

### Segurança

- Autenticação com **JWT** e senhas com **BCrypt**; a API nunca devolve a senha.
- Dois perfis: `USER` e `ADMIN`.

| Acesso | Rotas |
| ------ | ----- |
| Público | `POST /auth/login`, `POST /usuarios`, `GET /animais/{id}/fotos/{fotoId}` (imagem) |
| Autenticado | todas as demais |
| Só `ADMIN` | `GET /usuarios` |
| `ADMIN` ou o próprio usuário | `GET/PUT/DELETE /usuarios/{id}`, `PUT /usuarios/{id}/endereco` |

### Endpoints (51)

Listagens paginadas aceitam `page`, `size` e `sort` (ex.: `?page=0&size=10&sort=nome,asc`).

| Recurso | Endpoints |
| ------- | --------- |
| **Auth** | `POST /auth/login` |
| **Usuários** | `POST /usuarios` · `GET /usuarios` (ADMIN) · `GET /usuarios/me` · `GET/PUT/DELETE /usuarios/{id}` · `PUT /usuarios/{id}/endereco` |
| **Categorias** | `POST/GET /categorias` · `GET/PUT/DELETE /categorias/{id}` |
| **Vacinas** | `POST/GET /vacinas` · `GET/PUT/DELETE /vacinas/{id}` |
| **Animais** | `POST /animais` · `GET /animais?nome=&porte=&sexo=&categoriaId=` · `GET/PUT/DELETE /animais/{id}` |
| **Fotos** | `POST/GET /animais/{animalId}/fotos` · `GET/DELETE /animais/{animalId}/fotos/{fotoId}` |
| **Vacinação** | `POST/GET /animais/{animalId}/vacinas` · `PUT/DELETE /animais/{animalId}/vacinas/{id}` · `GET /vacinacoes/vencidas` · `GET /vacinacoes/periodo?inicio=&fim=` |
| **Anúncios** | `GET /anuncios/listaAnuncio` · `GET /anuncios/{id}` · `GET /anuncios/animal/{idAnimal}` · `GET /anuncios/meus` · `POST /anuncios/cadastrar` · `PUT/DELETE /anuncios/{id}` |
| **Solicitações** | `POST /solicitacoes/anuncios/{anuncioId}` · `GET /solicitacoes/enviadas` · `GET /solicitacoes/recebidas` · `PATCH /solicitacoes/{id}/aprovar` · `/recusar` · `/cancelar` |
| **Conversas** | `POST/GET /conversas` · `GET/POST /conversas/{id}/mensagens` · `PATCH /conversas/{id}/lidas` |

### Exemplos de requisição e resposta

**Login**

```http
POST /auth/login
Content-Type: application/json

{ "email": "maria@exemplo.com", "senha": "Senha@123" }
```

```json
{ "token": "eyJhbGciOiJIUzI1NiJ9..." }
```

**Enviar solicitação de adoção** (`Authorization: Bearer <token>`)

```http
POST /solicitacoes/anuncios/12
Content-Type: application/json

{ "mensagem": "Tenho espaço e experiência com cães." }
```

```json
{ "id": 7, "anuncioId": 12, "interessadoId": 3, "status": "PENDENTE" }
```

> O corpo exato de cada rota (campos obrigatórios, tipos e exemplos) está na **coleção do Postman** `MBF202602006.postman_collection.json`, que serve como documentação completa da API.

### Padrão de erro

```json
{
  "timestamp": "2026-12-02T10:13:29",
  "status": 400,
  "erro": "Bad Request",
  "mensagem": "Envie o arquivo no campo 'arquivo'",
  "caminho": "/animais/1/fotos",
  "campos": null
}
```

| Status | Quando |
| ------ | ------ |
| 400 | Entrada inválida (validação, JSON ilegível, parâmetro ou arquivo ausente) |
| 401 | Sem token, token inválido ou credenciais erradas |
| 403 | Sem permissão para o recurso ou a operação |
| 404 | Recurso inexistente |
| 409 | Conflito de regra de negócio (duplicidade, estado inválido) |
| 500 | Erro interno inesperado |

### Regras de negócio

- Não é possível solicitar a adoção do próprio anúncio, nem solicitar duas vezes o mesmo anúncio.
- Ao **aprovar** uma solicitação, o anúncio passa a `INDISPONIVEL` e as demais pendentes são **canceladas automaticamente**.
- Só o anunciante aprova ou recusa; só o interessado cancela; apenas solicitações `PENDENTE` mudam de estado.
- Um anúncio por animal; o animal pode existir sem anúncio.
- A mensagem da solicitação tem no máximo 200 caracteres.
- Fotos: JPEG, PNG ou WebP, até 5 MB cada, no máximo 5 por animal.
- A validade de uma vacina não pode ser anterior à data de aplicação.
- O dono do anúncio não inicia conversa no próprio anúncio.

---

## 🗄️ Banco de dados

**Tecnologia:** MySQL, schema `conexao_pet`. As tabelas são criadas automaticamente pelo Hibernate na primeira execução (`spring.jpa.hibernate.ddl-auto=update`), então o único script manual é a criação do banco:

```sql
CREATE DATABASE IF NOT EXISTS conexao_pet;
```

### Entidades (11)

`Usuario` · `Endereco` · `Animal` · `CategoriaAnimal` · `FotoAnimal` · `Anuncio` · `SolicitacaoAdocao` · `Conversa` · `Mensagem` · `Vacina` · `AnimalVacina` (associativa entre `Animal` e `Vacina`, com data de aplicação e validade).

### Diagrama de entidades

```mermaid
erDiagram
    USUARIO ||--o| ENDERECO : possui
    USUARIO ||--o{ ANUNCIO : publica
    USUARIO ||--o{ SOLICITACAO_ADOCAO : envia
    USUARIO ||--o{ CONVERSA : "participa (interessado)"
    CATEGORIA_ANIMAL ||--o{ ANIMAL : classifica
    ANIMAL ||--o| ANUNCIO : "é divulgado em"
    ANIMAL ||--o{ FOTO_ANIMAL : tem
    ANIMAL ||--o{ ANIMAL_VACINA : recebe
    VACINA ||--o{ ANIMAL_VACINA : aplicada
    ANUNCIO ||--o{ SOLICITACAO_ADOCAO : recebe
    ANUNCIO ||--o{ CONVERSA : origina
    CONVERSA ||--o{ MENSAGEM : contém

    USUARIO { bigint id PK
              string nome
              string email
              string cpf
              string perfil }
    ANIMAL { bigint id PK
             string nome
             int idade
             float peso
             string porte
             string sexo }
    ANUNCIO { bigint id PK
              string titulo
              string status }
    SOLICITACAO_ADOCAO { bigint id PK
                         string mensagem
                         string status }
    ANIMAL_VACINA { bigint id PK
                    date dataAplicacao
                    date dataValidade }
```

### Persistência

Os dados permanecem após fechar o aplicativo e reiniciar o backend, pois são gravados no MySQL. No app, a sessão também é preservada: o token fica no AsyncStorage e o usuário continua logado ao reabrir.

---

## 🚀 Como executar

### Pré-requisitos

- **JDK 21** (com `JAVA_HOME` configurado) e **MySQL 8.x** na porta 3306 (recomendado o 8.4 LTS).
- **Node.js** (LTS compatível com o Expo SDK 58) e `npm`.
- **Expo Go** no celular (versão compatível com o SDK 58), ou Android Studio / Xcode para emulador.
- Git.
- O computador e o celular devem estar **na mesma rede Wi-Fi**.

### 1. Backend

```bash
git clone https://github.com/lfernandonassau/MBF202602006.git
cd MBF202602006
```

1. Crie o banco: `CREATE DATABASE IF NOT EXISTS conexao_pet;`
2. Em `src/main/resources/application.properties`, ajuste `spring.datasource.username` e `spring.datasource.password` para o seu MySQL local (não publique a senha).
3. Suba a API:

   ```bash
   # Windows
   mvnw.cmd spring-boot:run
   # Linux / macOS
   ./mvnw spring-boot:run
   ```

4. Aguarde `Tomcat started on port 8081`. A API fica em `http://localhost:8081`.

> É um projeto Java: **não use `npm install` na pasta do backend**.

### 2. Aplicativo mobile

```bash
cd ConexaoPetMobile
npm install
npx expo start
```

Leia o QR Code com o **Expo Go** (Android) ou com a câmera (iOS). Para abrir em emulador, use `npm run android` ou `npm run ios`.

### 3. Endereço da API no app

O `src/services/api.js` **detecta automaticamente o IP do computador** que está rodando o Expo (`hostUri`) e usa `http://<IP>:8081`. Na maioria dos casos não é necessário configurar nada, desde que o backend esteja rodando e o celular esteja na mesma rede.

Se a detecção falhar, o app usa um endereço padrão (*fallback*) definido no mesmo arquivo, que deve ser ajustado:

| Onde o app roda | Endereço da API |
| --------------- | --------------- |
| Celular físico (mesma rede Wi-Fi) | `http://<IP-do-computador>:8081` |
| Emulador **Android** | `http://10.0.2.2:8081` |
| Simulador **iOS** | `http://localhost:8081` |

Para descobrir o IP no Windows, rode `ipconfig` e use o *Endereço IPv4*. Se o celular não conectar, libere a porta **8081** no Firewall do Windows.

### Variáveis de configuração

| Item | Padrão | Descrição |
| ---- | ------ | --------- |
| `server.port` | `8081` | Porta do backend |
| `JWT_SECRET` (variável de ambiente) | chave de desenvolvimento | Segredo do JWT; defina um valor próprio fora do desenvolvimento |
| `app.upload-dir` | `uploads` | Pasta das fotos enviadas |

### Problemas comuns

| Sintoma | Causa provável |
| ------- | -------------- |
| `Connection refused` / `Communications link failure` ao subir o backend | MySQL desligado ou fora da porta 3306 |
| `Access denied for user 'root'` | Senha do `application.properties` diferente da do MySQL |
| `Unknown database 'conexao_pet'` | Banco ainda não criado |
| `JAVA_HOME environment variable is not defined correctly` | Configure o `JAVA_HOME` com a pasta do JDK 21 |
| App exibe "Não foi possível conectar ao servidor…" | Backend parado, celular em outra rede, IP incorreto ou firewall bloqueando a 8081 |
| "Sua sessão expirou…" | Token ausente ou expirado (validade de 2 horas): entre novamente |
| Mensagem de CEP não encontrado | CEP inexistente no ViaCEP; confira os 8 dígitos ou preencha o endereço manualmente |
| `npm install` falha na pasta do backend | O backend é Java (Maven); o `npm` só vale na pasta do app |

---

#### Cobertura por pasta

| Pasta | Req. | Resultado | O que valida |
| ----- | ---- | --------- | ------------ |
| 1 - Auth | 10 | ✅ | Cadastro, duplicidade (409), validação (400), login, JWT, senha errada (401), sem token (401), senha não exposta |
| 2 - Usuários | 6 | ✅ | `/me`, buscar, atualizar, endereço, permissões (403) |
| 3 - Categorias | 7 | ✅ | CRUD, paginação, ordenação, validação, 404 |
| 4 - Vacinas | 5 | ✅ | CRUD, paginação, validação |
| 5 - Animais | 11 | ✅ | CRUD, filtros combinados, paginação, ordenação, validações, 404 |
| 6 - Vacinação | 13 | ✅ | Registro, vencidas, período, validações, atualizar, remover |
| 7 - Anúncios | 15 | ✅ | Cadastro, duplicidade, validações, listagens, permissões (403) |
| 8 - Conversas | 10 | ✅ | Fluxo interessado × anunciante, leitura, validações |
| 9 - Solicitações | 28 | ✅ | Envio, duplicidade, permissões, recusar, cancelar, aprovar, anúncio vira indisponível, cancelamento automático |
| 10 - Fotos | 10 | ✅ | Listagem, validações, 404, leitura pública. Itens manuais ⏭️ |
| 11 - DELETE | 13 | ✅ | Exclusões com recursos temporários e confirmação de 404 |
| 12 - Perfil ADMIN | 3 | ⏭️ opcional | Listagem de usuários e acesso de terceiros |

#### Como reproduzir

1. Suba o backend (`http://localhost:8081`).
2. No Postman: **Import** → arraste o arquivo da coleção.
3. Botão direito na coleção → **Run collection**, na ordem das pastas.

Ou, pela linha de comando:

```bash
npm install -g newman
newman run MBF202602006.postman_collection.json
```

### Testes do aplicativo

Fluxos a percorrer no app, com o backend rodando, para validar a integração de ponta a ponta:

| Fluxo | O que verificar | Resultado |
| ----- | --------------- | --------- |
| Cadastro com ViaCEP | CEP válido preenche o endereço; CEP inválido e inexistente exibem mensagem; conta é criada | 🔲 |
| Login e sessão | Login correto entra no app; senha errada exibe erro; ao reabrir o app a sessão continua | 🔲 |
| Anunciar um animal | Criar anúncio com categoria e fotos; aparece em "Meus anúncios" e em "Adoções" | 🔲 |
| Busca e filtro | Buscar por nome e filtrar por porte na tela de adoções | 🔲 |
| Solicitar adoção | Enviar solicitação com mensagem; mensagem vazia é bloqueada; não é possível solicitar o próprio anúncio | 🔲 |
| Aprovar e recusar | O anunciante aprova ou recusa; o anúncio fica indisponível após a aprovação | 🔲 |
| Conversa | Iniciar conversa pelo detalhe, enviar e receber mensagens | 🔲 |
| Editar e excluir | Editar anúncio, trocar fotos e excluir anúncio e categoria | 🔲 |
| Erros de rede | Backend parado exibe mensagem clara de falha de conexão | 🔲 |

---

## 📦 Entregáveis

| # | Entregável | Situação |
| - | ---------- | -------- |
| 1 | Código-fonte completo (frontend React Native e backend) | ✅ |
| 2 | Banco de dados (instruções de configuração e esquema) | ✅ (seção *Banco de dados*) |
| 3 | Documentação da API (endpoints, métodos, parâmetros, exemplos) | ✅ README + coleção do Postman |
| 4 | README com instalação, configuração e execução | ✅ |
| 5 | Diagrama de arquitetura | ✅ (seção *Arquitetura*) |
| 6 | Vídeo mostrando o aplicativo funcionando | 🔲 *link: ...* |
| 7 | Relatório de participação | ✅ (seção abaixo) |

---

## 📝 Relatório de participação

| Integrante | Atividades no app mobile | Arquivos principais |
| ---------- | ------------------------ | ------------------- |
| Alexandre | Testes do app e documentação | README.md |
| Gustavo Rodrigues | Mensagens e conversas | ConversasScreen.js, ChatScreen.js |
| João Victor | Solicitações de adoção | SolicitacoesScreen.js |
| José Miguel | Anúncios | CriarEditarAnuncioScreen.js |
| José Rodrigo | Login e cadastro | LoginScreen.js, CadastroUsuarioScreen.js |
| Marco Bittencourt | Classes e categorias de animal | ViaCepService.js |


## 🎓 Finalidade acadêmica

Projeto desenvolvido como atividade acadêmica para aplicar conhecimentos de desenvolvimento mobile, APIs REST, backend, banco de dados relacional, segurança, testes e versionamento colaborativo.

---

**Conexão Pet 🐾 — Projeto acadêmico**
