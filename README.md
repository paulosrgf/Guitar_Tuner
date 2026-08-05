# 🎸 Stage Tuner Pro

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/FastAPI-async-009688?logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/MongoDB-preset%20storage-47A248?logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white" alt="Docker" />
  <img src="https://img.shields.io/badge/license-MIT-lightgrey" alt="License" />
</p>

<p align="center">
  Um afinador de instrumentos de precisão em tempo real, com arquitetura FullStack conteinerizada,<br/>
  inspirado na estabilidade e experiência visual de afinadores de palco profissionais (Strobe/LED).
</p>

---

## 📖 Sobre o projeto

O **Stage Tuner Pro** nasceu para demonstrar, na prática, a integração entre **processamento de sinais de áudio no lado do cliente** (DSP) e uma **API robusta e assíncrona**, tudo orquestrado em um ambiente de infraestrutura imutável via Docker.

Diferente de afinadores web simples, o objetivo aqui é ir além do "detectar uma nota": o app trata de estabilidade de leitura, tolerância a ruído e persistência de afinações alternativas (Drop D, Drop C, DADGAD, etc.) através de uma API própria, sem depender de serviços de terceiros.

### ✨ Principais funcionalidades

- 🎙️ **Detecção de pitch em tempo real** via Web Audio API, direto no navegador (sem upload de áudio).
- 📊 **Algoritmo de Autocorrelação** para estimativa de frequência fundamental, com Noise Gate para ignorar ruído de fundo.
- 🎯 **Indicador visual estilo Strobe/LED**, mostrando o desvio em cents em relação à nota alvo.
- 🎼 **Presets de afinação alternativa** (Standard, Drop D, Drop C, Open G, DADGAD, entre outras), persistidos no MongoDB.
- 🔌 **API RESTful assíncrona** para CRUD completo de presets.
- 🐳 **Zero configuração local** — todo o ambiente sobe via Docker Compose.

---

## 🏗️ Arquitetura

A aplicação é dividida em microsserviços independentes, cada um em seu próprio container, garantindo isolamento de responsabilidades e facilidade de escalar cada camada separadamente.

```
┌──────────────────┐      HTTP/JSON       ┌──────────────────┐      Motor/Mongo       ┌──────────────────┐
│                  │  ───────────────────▶ │                  │  ────────────────────▶ │                  │
│  Frontend (React)│                       │  Backend (FastAPI)│                        │    MongoDB       │
│  Web Audio API   │ ◀───────────────────  │  Python 3.11      │ ◀────────────────────  │  Presets store   │
│  useTuner hook   │      Presets JSON     │                  │                        │                  │
└──────────────────┘                       └──────────────────┘                        └──────────────────┘
        ▲
        │ captura de áudio local (microfone)
        │ autocorrelação + noise gate
   🎸 Instrumento
```

O processamento de áudio (captura, autocorrelação, filtragem de ruído) acontece **inteiramente no cliente**, garantindo baixa latência. O backend é responsável apenas por servir e persistir os presets de afinação, sem tocar no sinal de áudio.

---

## 🚀 Stack tecnológica

| Camada | Tecnologia | Papel |
|---|---|---|
| **Frontend** | React.js + Vite + TailwindCSS | Interface, visualização e captura de áudio |
| **DSP (áudio)** | Web Audio API + Autocorrelação + Noise Gate | Detecção de pitch em tempo real (`useTuner` hook) |
| **Backend** | Python 3.11 + FastAPI | API REST assíncrona de presets |
| **Banco de dados** | MongoDB | Armazenamento de afinações alternativas |
| **Infraestrutura** | Docker + Docker Compose | Orquestração de containers (imagens Alpine/Slim) |

---

## ⚙️ Como executar

Este projeto segue o princípio de **"Zero Configuração Local"**: você não precisa ter Node.js, Python ou MongoDB instalados. Apenas o **Docker Engine** e o **Docker Compose** são necessários.

### Pré-requisitos

- [Docker](https://docs.docker.com/get-docker/) instalado e em execução
- [Docker Compose](https://docs.docker.com/compose/install/) (já incluso no Docker Desktop)
- Um microfone disponível no navegador (para captura de áudio)

### Passo a passo

1. Clone este repositório:

   ```bash
   git clone https://github.com/paulosrgf/stage-tuner-pro.git
   cd stage-tuner-pro
   ```

2. Copie o arquivo de variáveis de ambiente de exemplo:

   ```bash
   cp .env.example .env
   ```

3. Suba todos os serviços com Docker Compose:

   ```bash
   docker compose up --build
   ```

4. Acesse a aplicação:

   | Serviço | URL |
   |---|---|
   | Frontend | http://localhost:5173 |
   | Backend (API) | http://localhost:8000 |
   | Docs interativas (Swagger) | http://localhost:8000/docs |

5. Para encerrar os containers:

   ```bash
   docker compose down
   ```

   Para remover também os volumes do MongoDB (apaga os presets salvos):

   ```bash
   docker compose down -v
   ```

---

## 🔐 Variáveis de ambiente

| Variável | Descrição | Exemplo |
|---|---|---|
| `MONGO_URI` | String de conexão do MongoDB | `mongodb://mongo:27017` |
| `MONGO_DB_NAME` | Nome do banco usado pela API | `stage_tuner` |
| `API_PORT` | Porta exposta pelo backend | `8000` |
| `VITE_API_URL` | URL da API consumida pelo frontend | `http://localhost:8000` |

> Ajuste os nomes acima conforme o `.env.example` real do projeto.

---

## 📂 Estrutura do projeto

```
stage-tuner-pro/
├── frontend/                # React + Vite + TailwindCSS
│   ├── src/
│   │   ├── hooks/
│   │   │   └── useTuner.js  # Autocorrelação + Noise Gate
│   │   ├── components/
│   │   └── pages/
│   └── Dockerfile
├── backend/                 # FastAPI
│   ├── app/
│   │   ├── routers/
│   │   ├── models/
│   │   └── main.py
│   └── Dockerfile
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 📡 Principais endpoints da API

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/health` | Verifica se a API está no ar |
| `GET` | `/presets` | Lista todas as afinações disponíveis |
| `GET` | `/presets/{id}` | Retorna um preset específico |
| `POST` | `/presets` | Cria uma nova afinação alternativa |
| `PUT` | `/presets/{id}` | Atualiza um preset existente |
| `DELETE` | `/presets/{id}` | Remove um preset |

A documentação interativa completa (Swagger/OpenAPI) fica disponível em `/docs` assim que o backend está rodando.

---

## 🧠 Como funciona a detecção de pitch

1. O navegador captura o áudio do microfone via `getUserMedia`.
2. O sinal passa por um **Noise Gate**, descartando amostras abaixo de um limiar de energia (evita falsos positivos com ruído ambiente).
3. O algoritmo de **Autocorrelação** estima a frequência fundamental do sinal.
4. A frequência é comparada à nota mais próxima na afinação selecionada, calculando o desvio em **cents**.
5. O hook `useTuner` expõe esse estado para a UI, que renderiza o indicador visual estilo strobe/LED em tempo real.

---

## 🗺️ Roadmap

- [ ] Suporte a múltiplos instrumentos (violão, baixo, ukulele)
- [ ] Modo de calibração de A4 (432Hz / 440Hz / 444Hz)
- [ ] Histórico de sessões de afinação
- [ ] Testes automatizados (frontend e backend)
- [ ] Deploy em produção (CI/CD)

---

## 🤝 Contribuindo

Contribuições são bem-vindas! Para contribuir:

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nome-da-feature`)
3. Commit suas mudanças (`git commit -m 'feat: adiciona nome-da-feature'`)
4. Push para a branch (`git push origin feature/nome-da-feature`)
5. Abra um Pull Request

---

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---

## 👤 Autor

**Paulo**
GitHub: [@paulosrgf](https://github.com/paulosrgf)
