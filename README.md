# 🐾 Conexão Pet — Aplicativo Mobile de Adoção de Animais

Aplicativo mobile **full stack** que conecta pessoas que querem disponibilizar animais para adoção a pessoas interessadas em adotá-los. O projeto reúne um app **React Native**, um **backend próprio** (API REST em Java/Spring Boot) e um **banco de dados MySQL**, além da integração com uma **API externa**.

Projeto prático em grupo: *Desenvolvimento de Aplicativo Mobile Full Stack* (tema livre).

> **Como ler este documento:** ✅ implementado e verificado · 🔲 **preencher** (informação do aplicativo mobile que a equipe precisa completar) · 🔜 pendente.
> As seções de backend, banco de dados e testes foram escritas a partir do código e dos testes realizados. As seções do app React Native trazem a estrutura exigida e marcações 🔲 para a equipe completar com o que foi de fato implementado.

---

## 📑 Sumário

1. [Sobre o projeto](#-sobre-o-projeto)
2. [Equipe](#-equipe)
3. [Arquitetura](#-arquitetura)
4. [Tecnologias](#-tecnologias)
5. [Requisitos da atividade × atendimento](#-requisitos-da-atividade--atendimento)
6. [Aplicativo mobile](#-aplicativo-mobile-react-native)
7. [API externa](#-integração-com-api-externa)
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

**Público-alvo:** 🔲 *(ex.: pessoas que querem adotar, protetores independentes e ONGs de animais)*

### Objetivos

- Cadastrar e autenticar usuários.
- Cadastrar animais (com fotos e categorias) e registrar a vacinação de cada um.
- Criar e gerenciar anúncios de adoção.
- Permitir solicitações de adoção, com aprovação, recusa e cancelamento.
- Possibilitar a comunicação entre interessado e anunciante.
- Aplicar boas práticas de desenvolvimento e organização de código.

---

## 👥 Equipe

| Nome | GitHub | Backend (API) | Aplicativo mobile |
| ---- | ------ | ------------- | ----------------- |
| Alexandre | [@Alexandre13444](https://github.com/Alexandre13444) | Testes e documentação | 🔲 |
| Gustavo Rodrigues | [@Guxzz0](https://github.com/Guxzz0) | Mensagens e conversas | 🔲 |
| João Victor | [@joaolindberg](https://github.com/joaolindberg) | Solicitações de adoção | 🔲 |
| José Miguel | [@miguelcorread](https://github.com/miguelcorread) | Anúncios | 🔲 |
| José Rodrigo | [@Rodriguinn](https://github.com/Rodriguinn) | Login e cadastro | 🔲 |
| Marco Bittencourt | [@MarcoBittencourt](https://github.com/MarcoBittencourt) | Classes e categorias de animal | 🔲 |

O detalhamento individual está em [Relatório de participação](#-relatório-de-participação).

---

## 🏗️ Arquitetura

```mermaid
flowchart LR
    A["📱 App React Native<br/>(React Navigation)"] -- "HTTP + JSON<br/>Bearer JWT" --> B["⚙️ Backend Spring Boot<br/>API REST :8081"]
    B -- "JPA / Hibernate" --> C[("🗄️ MySQL<br/>conexao_pet")]
    A -- "HTTP + JSON" --> D["🌐 API externa<br/>🔲 (ex.: ViaCEP)"]
    B --- E["📁 Pasta uploads/<br/>fotos dos animais"]
```

- O **app** consome a API REST própria e a API externa.
- O **backend** valida, aplica as regras de negócio e persiste no **MySQL**.
- As fotos dos animais são gravadas em disco pelo backend e servidas por uma rota pública.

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

### Estrutura do app mobile 🔲

```text
conexao-pet-mobile/
├── src/
│   ├── components/     🔲 componentes reutilizáveis
│   ├── screens/        🔲 telas
│   ├── navigation/     🔲 stack e tabs
│   ├── services/       🔲 cliente HTTP (axios/fetch) e chamadas à API
│   └── ...
└── App.js
```

---

## 🛠️ Tecnologias

**Aplicativo mobile**

| Tecnologia | Uso | Versão |
| ---------- | --- | ------ |
| React Native | Interface do aplicativo | 🔲 |
| React Navigation | Stack Navigation e Bottom Tabs/Drawer | 🔲 |
| axios ou fetch | Requisições HTTP | 🔲 |
| 🔲 AsyncStorage / SecureStore | Guardar o token JWT no aparelho | 🔲 |
| 🔲 Expo ou React Native CLI | Execução e build | 🔲 |

**Backend**

Java 21 · Spring Boot 4.0.0 · Spring Web MVC · Spring Data JPA / Hibernate 7 · Spring Security · JWT (jjwt 0.12.6) · BCrypt · Bean Validation · Maven Wrapper

**Banco de dados:** MySQL (schema `conexao_pet`)

**Ferramentas:** Git e GitHub · Postman e Newman (testes da API)

---

## ✅ Requisitos da atividade × atendimento

### Requisitos funcionais

| Código | Requisito | Como o projeto atende | Status |
| ------ | --------- | --------------------- | ------ |
| RF01 | Cadastro de informações | Formulários enviam `POST` para `/usuarios`, `/animais`, `/anuncios/cadastrar`, `/solicitacoes/...` etc. | ✅ API · 🔲 telas |
| RF02 | Consulta | `GET` com listagens paginadas e busca por id | ✅ API · 🔲 telas |
| RF03 | Atualização | `PUT` em usuários, animais, anúncios, vacinas, categorias; `PATCH` em solicitações e conversas | ✅ API · 🔲 telas |
| RF04 | Exclusão | `DELETE` em animais, anúncios, fotos, vacinas, categorias, usuários | ✅ API · 🔲 telas |
| RF05 | Pesquisa ou filtragem | `GET /animais?nome=&porte=&sexo=&categoriaId=` com ordenação e paginação | ✅ API · 🔲 tela |
| RF06 | Integração externa | 🔲 *(informar a API e onde é usada)* | 🔲 |
| RF07 | Navegação | React Navigation (Stack + Tabs/Drawer) | 🔲 |
| RF08 | Persistência | Dados gravados no MySQL; sobrevivem ao fechar o app e ao reiniciar o backend | ✅ |
| RF09 | Tratamento de erros | A API devolve JSON padronizado com status HTTP coerentes; o app exibe a mensagem | ✅ API · 🔲 app |

### Requisitos técnicos

| Requisito | Status |
| --------- | ------ |
| Pelo menos 6 telas funcionais | 🔲 |
| Componentização e reutilização de componentes | 🔲 |
| `useState` e `useEffect` | 🔲 |
| `FlatList` para exibir dados | 🔲 |
| Formulários com validação | 🔲 |
| Indicadores de carregamento e tratamento de erros | 🔲 |
| Stack Navigation + Bottom Tab ou Drawer | 🔲 |
| Pelo menos uma API externa | 🔲 |
| Backend próprio com GET, POST, PUT/PATCH e DELETE | ✅ |
| JSON, validações, tratamento de erros e status HTTP | ✅ |
| Banco com CRUD e no mínimo 3 entidades | ✅ (11 entidades) |

---

## 📱 Aplicativo mobile (React Native)

### Telas 🔲

Liste aqui as telas reais do app (mínimo de 6). A tabela abaixo mostra o formato e **sugere** o endpoint de cada uma; ajuste conforme o que foi implementado.

| # | Tela | Função | Endpoint(s) usados | Captura |
| - | ---- | ------ | ------------------ | ------- |
| 1 | 🔲 Login | Autenticar e guardar o token | `POST /auth/login` | 🔲 |
| 2 | 🔲 Cadastro | Criar conta (com CEP/endereço) | `POST /usuarios` | 🔲 |
| 3 | 🔲 Lista de animais/anúncios | `FlatList` com busca e filtros | `GET /animais`, `GET /anuncios/listaAnuncio` | 🔲 |
| 4 | 🔲 Detalhe do animal | Fotos, dados, vacinas e botão de solicitar | `GET /animais/{id}`, `/fotos`, `/vacinas` | 🔲 |
| 5 | 🔲 Cadastro/edição de animal e anúncio | Formulário com validação e upload de foto | `POST/PUT /animais`, `POST /anuncios/cadastrar` | 🔲 |
| 6 | 🔲 Solicitações | Enviadas e recebidas; aprovar, recusar, cancelar | `GET /solicitacoes/enviadas`, `/recebidas`, `PATCH` | 🔲 |
| 7 | 🔲 Conversas e chat | Lista e mensagens | `GET/POST /conversas...` | 🔲 |
| 8 | 🔲 Perfil | Dados do usuário e endereço | `GET /usuarios/me`, `PUT /usuarios/{id}` | 🔲 |

### Navegação 🔲

| Tipo | Onde é usada | Parâmetros passados |
| ---- | ------------ | ------------------- |
| Stack Navigation | 🔲 *(ex.: Login → Cadastro; Lista → Detalhe)* | 🔲 *(ex.: `animalId`)* |
| Bottom Tabs / Drawer | 🔲 *(ex.: Início, Meus anúncios, Solicitações, Conversas, Perfil)* | — |

### Boas práticas aplicadas 🔲

- Componentes reutilizáveis: 🔲 *(ex.: `CardAnimal`, `BotaoPrimario`, `CampoTexto`)*
- Estado e efeitos com `useState` e `useEffect`: 🔲
- Validação de formulários: 🔲
- Estados de carregamento e erro: 🔲
- Cliente HTTP único com o token no cabeçalho `Authorization: Bearer <token>`: 🔲

### Autenticação no app

1. O usuário faz login em `POST /auth/login` e recebe `{ "token": "..." }` (JWT com validade de 2 horas).
2. O app guarda o token (🔲 *onde*) e o envia no cabeçalho `Authorization: Bearer <token>` nas demais chamadas.
3. Se a API responder `401`, o app deve limpar o token e voltar à tela de login.
4. As rotas de **conversas** exigem também o cabeçalho `X-Usuario-Tipo` (`ANUNCIANTE` ou `INTERESSADO`).

---

## 🌐 Integração com API externa

| Item | Informação |
| ---- | ---------- |
| API utilizada | 🔲 *(ex.: ViaCEP)* |
| Finalidade no projeto | 🔲 *(ex.: preencher endereço a partir do CEP no cadastro, já que o usuário possui `Endereco`)* |
| Endpoint consumido | 🔲 *(ex.: `https://viacep.com.br/ws/{cep}/json/`)* |
| Tela que usa | 🔲 |
| Tratamento de erro | 🔲 *(CEP inválido, sem internet, resposta vazia)* |

A API externa **não substitui** o backend próprio: são requisitos independentes.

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

Os dados permanecem após fechar o aplicativo e reiniciar o backend, pois são gravados no MySQL. 🔲 *Evidência: print do banco com registros ou do app reaberto exibindo os dados.*

---

## 🚀 Como executar

### Pré-requisitos

- **JDK 21** (com `JAVA_HOME` configurado) e **MySQL 8.x** na porta 3306 (recomendado o 8.4 LTS).
- 🔲 **Node.js** (versão) e gerenciador de pacotes (`npm`/`yarn`).
- 🔲 **Expo Go** no celular, ou Android Studio / Xcode para emulador.
- Git.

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

### 2. Aplicativo mobile 🔲

```bash
cd <pasta-do-app>
npm install
npx expo start        # 🔲 ajuste se usar React Native CLI
```

### 3. Apontar o app para a API

O endereço da API muda conforme onde o app roda. Configure-o em um único lugar (🔲 *arquivo*, ex.: `src/services/api.js`):

| Onde o app roda | Endereço da API |
| --------------- | --------------- |
| Emulador **Android** | `http://10.0.2.2:8081` |
| Simulador **iOS** | `http://localhost:8081` |
| **Celular físico** (mesma rede Wi-Fi do computador) | `http://<IP-do-computador>:8081` |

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
| App mostra `Network request failed` | Endereço da API errado para o ambiente, backend parado ou firewall bloqueando a 8081 |
| `401` em todas as chamadas | Token ausente ou expirado (validade de 2 horas) |

---

**Todos os testes executados passaram.** As 7 puladas dependem de ação do usuário: 4 itens `[MANUAL]` de upload de foto (exigem selecionar uma imagem) e 3 itens da pasta opcional de perfil `ADMIN`.

Na primeira execução houve uma falha: o teste "Enviar para animal inexistente (404)" esperava o status errado. A API estava correta (respondeu `400`, pois valida o arquivo antes de buscar o animal) e a expectativa do teste foi corrigida.

### Cobertura por pasta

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

### Como reproduzir

1. Suba o backend (`http://localhost:8081`).
2. No Postman: **Import** → arraste o arquivo da coleção.
3. Botão direito na coleção → **Run collection**, na ordem das pastas.

Ou, pela linha de comando:

```bash
npm install -g newman
newman run MBF202602006.postman_collection.json
```

### Testes do aplicativo 🔲

Descreva como o app foi testado: dispositivos ou emuladores usados, fluxos testados manualmente (login, cadastro, criar anúncio, solicitar adoção, chat, exclusão) e casos de erro (sem internet, credenciais erradas, API indisponível).

| Fluxo testado no app | Resultado |
| -------------------- | --------- |
| 🔲 | 🔲 |

---

## 📦 Entregáveis

| # | Entregável | Situação |
| - | ---------- | -------- |
| 1 | Código-fonte completo (frontend React Native e backend) | ✅ backend · 🔲 app |
| 2 | Banco de dados (instruções de configuração e esquema) | ✅ (seção *Banco de dados*) |
| 3 | Documentação da API (endpoints, métodos, parâmetros, exemplos) | ✅ README + coleção do Postman |
| 4 | README com instalação, configuração e execução | ✅ |
| 5 | Diagrama de arquitetura | ✅ (seção *Arquitetura*) · 🔲 revisar com a API externa escolhida |
| 6 | Vídeo mostrando o aplicativo funcionando | 🔲 *link: ...* |
| 7 | Relatório de participação | 🔲 (seção abaixo) |

---

## 📝 Relatório de participação

Descreva o que cada integrante desenvolveu, com os arquivos principais e uma funcionalidade que consiga demonstrar e explicar.

| Integrante | Atividades no backend | Atividades no app mobile | Arquivos principais |
| ---------- | --------------------- | ------------------------ | ------------------- |
| Alexandre | Testes da API (coleção Postman) e documentação | 🔲 | 🔲 |
| Gustavo Rodrigues | Mensagens e conversas | 🔲 | 🔲 |
| João Victor | Solicitações de adoção | 🔲 | 🔲 |
| José Miguel | Anúncios | 🔲 | 🔲 |
| José Rodrigo | Login e cadastro | 🔲 | 🔲 |
| Marco Bittencourt | Classes e categorias de animal | 🔲 | 🔲 |

---
---

## 🎓 Finalidade acadêmica

Projeto desenvolvido como atividade acadêmica para aplicar conhecimentos de desenvolvimento mobile, APIs REST, backend, banco de dados relacional, segurança, testes e versionamento colaborativo.

---

**Conexão Pet 🐾 — Projeto acadêmico**
