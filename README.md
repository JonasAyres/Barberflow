# 💈 BarberFlow AI

O **BarberFlow AI** é um ecossistema inteligente de gestão para barbearias projetado para revolucionar a forma como barbearias operam, gerenciam agendamentos e interagem com clientes, utilizando uma arquitetura moderna e integrando Inteligência Artificial preditiva para mitigação de prejuízos com "No-Shows" (cancelamentos de última hora) e estimativa de demanda.

---

## 🏗️ Arquitetura do Ecossistema

O sistema é dividido em pequenos e poderosos microsserviços e frontends, garantindo escalabilidade, segurança e excelente experiência do usuário:

1.  **Backend API (.NET 8):** O "cérebro" das operações de negócio. Trabalha com conceitos fortes de Clean Architecture e repositórios assíncronos.
2.  **Dashboard Administrativo (Next.js):** Interface unificada para administradores e barbeiros gerenciarem recursos, aprovarem clientes e visualizarem as estatísticas de IA.
3.  **Aplicativo Cliente (React Native / Expo):** A ponta do usuário. Um App para Android/iOS otimizado para que clientes agendem cortes de cabelo pelo celular, completamente blindado via JWT.
4.  **Serviço de Inteligência Artificial (FastAPI / Python):** Microsserviço satélite dedicado à predição, treinando e servindo modelos scikit-learn.

### Tecnologias

- **Linguagens:** C#, TypeScript, Python
- **Frameworks:** ASP.NET Core 8, Next.js (App Router), React Native (Expo), FastAPI
- **Bancos de Dados & Caching:** PostgreSQL e Redis
- **Styling:** Tailwind CSS integrado (via NativeWind v2 no Mobile e global no Web)
- **Segurança:** Criptografia BCrypt, Autenticação JWT com expiração temporal (Interceptor Global).
- **Orquestração:** Docker Compose

---

## ⚙️ Como o BarberFlow Funciona? (Diagramas)

Abaixo estão as representações de como as peças do sistema conversam.

### 1. Fluxo de Macro Arquitetura

```mermaid
graph TD
    subgraph Mobile App Cliente
        M_Auth[Login / Cadastro]
        M_Home[Explorar Barbearia]
        M_Agendar[Agendar Serviço]
    end

    subgraph Web Dashboard Admin
        W_Auth[Login Restrito]
        W_Dash[Painel Ametista]
        W_AGENDA[Gestão Agendamentos]
        W_IA[Gráficos e Insights]
    end

    subgraph Backend Core API .NET 8
        API_Auth[Segurança e JWT]
        API_Agenda[Agendamentos Controller]
        API_IA[Integração AI Controller]
        Redis[(Redis Lock)]
        PG[(PostgreSQL DB)]
    end

    subgraph AI Service Python
        IA_Prev[Demanda Futura]
        IA_Risco[Risco de No-Show]
    end

    M_Auth --> |Autenticação| API_Auth
    W_Auth --> |Autenticação| API_Auth

    M_Agendar --> |Agendamento via Token| API_Agenda
    API_Agenda --> |Evita Concorrência| Redis
    API_Agenda --> |Gravação de Dados| PG

    API_Agenda -.-> |Verifica Confiabilidade| IA_Risco

    W_Dash --> |Gerenciar e Aprovar| API_Agenda
    W_IA --> |Exibe Relatórios| API_IA
    API_IA -.-> |Consulta Predição| IA_Prev
```

### 2. O Processo Inteligente de Agendamento (Sequence Diagram)

O nosso modelo usa um lock distribuído no Redis para garantir que 2 pessoas não comprem o mesmo horário simultaneamente, seguido de uma chamada paralela à IA antes da inserção no banco de dados.

```mermaid
sequenceDiagram
    participant C as Cliente (Mobile)
    participant API as Backend (.NET 8)
    participant Redis as Redis (Sync Lock)
    participant IA as Microsserviço de IA
    participant DB as PostgreSQL

    C->>API: 1. POST /api/Agendamentos (Data, Profissional, Serviço)

    API->>Redis: 2. Pede um Lock para aquele [Profissional + Horário]
    alt Lock Rejeitado
        Redis-->>API: Negado
        API-->>C: HTTP 409 Conflict - Alguém já agendou!
    else Lock Adquirido
        Redis-->>API: Liberado (TBD: 10 segundos)

        API->>DB: 3. Dupla checagem: Horário já existe no banco?
        DB-->>API: Livre.

        Note over API,IA: 🧠 Processamento Preditivo
        API->>IA: 4. POST /api/ia/risco-cancelamento (Features do agendamento)
        IA-->>API: Retorna Probabilidade de No-Show (Ex: 27.5%)

        API->>DB: 5. Insere Agendamento com o Risco Anexado
        DB-->>API: Salvo.

        API->>Redis: 6. Libera Lock
        API-->>C: 7. HTTP 201 Created - Sucesso!
    end
```

---

## 🚀 Repositório e Ferramentas

O projeto utiliza um arquivo `docker-compose.yml` mestre na raiz do repositório responsável por levantar simultaneamente:

- O banco Postgres com as senhas integradas.
- O Node do Redis.
- O Serviço de IA em Python (porta 8000).
- O Backend .NET 8 (escutando na porta 5050 e comunicando com os serviços por DNS do Docker).

### Como Rodar o Dashboard Web

A Web reside na pasta `/frontend` e roda independente no ambiente do host pela porta `:3000`.

```bash
cd frontend
npm install
npm run dev
```

### Como Rodar o App Mobile

O App reside na pasta `/mobile` e interage através do Expo e Metro Bundler:

```bash
cd mobile
npm install
npx expo start --clear --android
```

> **Aviso de Compatibilidade:** O aplicativo usa o NativeWind em versão 2 (e Tailwind 3.3.2). Ao desenvolver em Windows via Expo, manter o ecossistema livre da Engine ESM previne crashs de rota. O Interceptor Axios já está nativamente apontando para `10.0.2.2:5050` a fim de conversar com o backend no localhost via Android Emulator.
