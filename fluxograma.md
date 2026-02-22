# 🔀 Fluxogramas do BarberFlow AI

Este documento contém os diagramas isolados (em formato Mermaid) detalhando as engrenagens de funcionamento do BarberFlow AI.
Para visualizar os diagramas renderizados, visualize este arquivo em plataformas que suportam a extensão Mermaid nativa (GitHub, Azure DevOps, Notion, VSCode Plugin, etc.).

---

## 1. Topologia de Rede e Arquitetura de Serviços (Macro)

Este gráfico de fluxo demonstra como diferentes aplicações (Mobile e Web) conectam-se às engrenagens do backend e como a IA e os contêineres se dividem numa arquitetura de microsserviços blindada pelo JWT.

```mermaid
graph TD
    %% Nós Externos
    subgraph Frontend - Experiência do Usuário
        App[📱 Mobile App - Cliente <br> React Native / Expo]
        Web[💻 Dashboard Admin <br> Next.js / React]
    end

    %% Camada de Proteção
    Gate[🔑 Camada de Autenticação <br> JWT Bearer]

    %% Backend Principal
    subgraph API Core - C# .NET 8
        AgendaCtrl[Agendamentos]
        AuthCtrl[Login / Registro]
        InsightCtrl[Insights Preditivos]
        ServCtrl[Gestão de Profissionais/Serviços]
    end

    %% IA
    subgraph Machine Learning - Fast API
        IAPred[🔮 Modelo KMeans/Regressão <br> Previsão de Demanda]
        IARisco[⚡ Modelo de Risco <br> Probabilidade de No-Show]
    end

    %% Persistência de Dados
    subgraph Bancos de Dados / Infra
        PG[(🐘 PostgreSQL <br> Dados Relacionais)]
        RD[(🔴 Redis <br> Distributed Lock)]
    end

    %% Conexões Frontend -> Backend
    App -->|Requests App| Gate
    Web -->|Requests Dash| Gate

    Gate -->|Login & Token Valid| AuthCtrl
    Gate -->|Token JWT Validado| AgendaCtrl
    Gate -->|Token JWT Validado| InsightCtrl
    Gate -->|Token JWT Validado| ServCtrl

    %% Backend -> Banco de Dados
    AuthCtrl -->|Cadastra e Verifica Hashes| PG
    ServCtrl -->|CRUD| PG

    %% Backend -> Redis (Lock Mechanism)
    AgendaCtrl -->|1. Try Lock (Horário + Especialista)| RD
    RD -.->|Se Liberado, Continua| AgendaCtrl

    %% Backend -> IA
    AgendaCtrl -->|2. HTTP Analytics POST| IARisco
    InsightCtrl -->|Consulta| IAPred

    %% Escrita Final
    AgendaCtrl -->|3. Persiste Agendamento| PG
```

---

## 2. Diagrama de Sequência (Processo de Agendamento Completo)

Como é orquestrada a intenção de um cliente agendar um horário com proteção total contra concorrência e aval da Inteligência Artificial.

```mermaid
sequenceDiagram
    autonumber
    actor Cliente as App Mobile Cliente
    participant API as C# Backend (.NET 8)
    participant Auth as Validador JWT
    participant Redis as Redis (Distributed Lock)
    participant IA as Microsserviço Python IA
    participant DB as PostgreSQL

    Cliente->>API: Solicitacao de Agendamento (JSON c/ Token)
    API->>Auth: Validar Assinatura JWT

    alt Token Inválido ou Expirado
        Auth-->>API: 401 Unauthorized
        API-->>Cliente: Retorna à Tela de Login
    else Token Válido
        Auth-->>API: Libera Acesso (Role User)

        Note over API,Redis: Bloqueio Concorrente Simples
        API->>Redis: Set Key ("profissional_X_horario_Y") NX EX 10s

        alt A Chave já existia no Redis
            Redis-->>API: Falha (False)
            API-->>Cliente: 409 Conflict - Horário em processo por outro cliente.
        else Chave setada com sucesso
            Redis-->>API: Sucesso (True)

            API->>DB: Verifica Duplo Agendamento (Consulta)
            DB-->>API: Horário Livre!

            Note over API,IA: IA Analisa Retenção Simultaneamente
            API->>IA: Faz chamada c/ Histórico e Variáveis do Corte
            IA-->>API: Responde com Risco de No-Show (Ex: 0.15 %)

            Note over API,DB: Prepara Salvar Agendamento
            API->>DB: SaveChanges() na Transação SQL
            DB-->>API: Persistência Concluída

            API->>Redis: Release Key Locking (Deleta Chave)
            API-->>Cliente: 201 Created (Sucesso!)
        end
    end
```

---

## 3. Estrutura Preditiva do DB (ERD)

Este pequeno diagrama relacional resume como o banco se relaciona, especialmente no nó de Agendamento.

```mermaid
erDiagram
    CLIENTES ||--o{ AGENDAMENTOS : realiza
    PROFISSIONAIS ||--o{ AGENDAMENTOS : atende
    SERVICOS ||--o{ AGENDAMENTOS : oferecido_em

    CLIENTES {
        Guid Id PK
        string Nome
        string Email
        string Telefone
        string SenhaHash
    }

    PROFISSIONAIS {
        Guid Id PK
        string Nome
        string Especialidade
        string SenhaHash
    }

    AGENDAMENTOS {
        Guid Id PK
        Guid ClienteId FK
        Guid ProfissionalId FK
        Guid ServicoId FK
        datetime DataHora
        float RiscoCancelamento "Gerado pela IA"
        int Status
    }
```
