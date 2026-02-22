const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5050';

// Tipos
export interface Profissional {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  especialidades: string;
  ativo: boolean;
  criadoEm: string;
}

export interface Cliente {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  dataNascimento?: string;
  criadoEm: string;
}

export interface Servico {
  id: string;
  nome: string;
  descricao: string;
  preco: number;
  duracaoMinutos: number;
  ativo: boolean;
}

export interface Agendamento {
  id: string;
  clienteId: string;
  clienteNome: string;
  profissionalId: string;
  profissionalNome: string;
  servicoId: string;
  servicoNome: string;
  dataHora: string;
  status: number;
  observacoes: string;
  precoFinal: number;
  riscoCancelamento?: number;
}

export interface Produto {
  id: string;
  nome: string;
  descricao: string;
  preco: number;
  quantidadeEstoque: number;
  estoqueMinimo: number;
}

// DTOs de criação
export interface CriarProfissional {
  nome: string;
  email: string;
  telefone: string;
  especialidades: string;
}

export interface CriarCliente {
  nome: string;
  email: string;
  telefone: string;
  dataNascimento?: string;
}

export interface CriarServico {
  nome: string;
  descricao: string;
  preco: number;
  duracaoMinutos: number;
}

export interface CriarAgendamento {
  clienteId: string;
  profissionalId: string;
  servicoId: string;
  dataHora: string;
  observacoes?: string;
}

export interface CriarProduto {
  nome: string;
  descricao: string;
  preco: number;
  quantidadeEstoque: number;
  estoqueMinimo: number;
}

// Funções de API
async function requisicao<T>(endpoint: string, opcoes?: RequestInit): Promise<T> {
  const resposta = await fetch(`${API_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    ...opcoes,
  });
  if (!resposta.ok) {
    const erro = await resposta.text();
    throw new Error(erro || `Erro ${resposta.status}`);
  }
  if (resposta.status === 204) return {} as T;
  return resposta.json();
}

// Profissionais
export const apiProfissionais = {
  listar: () => requisicao<Profissional[]>('/api/profissionais'),
  obter: (id: string) => requisicao<Profissional>(`/api/profissionais/${id}`),
  criar: (dados: CriarProfissional) =>
    requisicao<Profissional>('/api/profissionais', { method: 'POST', body: JSON.stringify(dados) }),
  excluir: (id: string) =>
    requisicao<void>(`/api/profissionais/${id}`, { method: 'DELETE' }),
};

// Clientes
export const apiClientes = {
  listar: () => requisicao<Cliente[]>('/api/clientes'),
  obter: (id: string) => requisicao<Cliente>(`/api/clientes/${id}`),
  criar: (dados: CriarCliente) =>
    requisicao<Cliente>('/api/clientes', { method: 'POST', body: JSON.stringify(dados) }),
  excluir: (id: string) =>
    requisicao<void>(`/api/clientes/${id}`, { method: 'DELETE' }),
};

// Serviços
export const apiServicos = {
  listar: () => requisicao<Servico[]>('/api/servicos'),
  obter: (id: string) => requisicao<Servico>(`/api/servicos/${id}`),
  criar: (dados: CriarServico) =>
    requisicao<Servico>('/api/servicos', { method: 'POST', body: JSON.stringify(dados) }),
  excluir: (id: string) =>
    requisicao<void>(`/api/servicos/${id}`, { method: 'DELETE' }),
};

// Agendamentos
export const apiAgendamentos = {
  listar: () => requisicao<Agendamento[]>('/api/agendamentos'),
  obter: (id: string) => requisicao<Agendamento>(`/api/agendamentos/${id}`),
  criar: (dados: CriarAgendamento) =>
    requisicao<Agendamento>('/api/agendamentos', { method: 'POST', body: JSON.stringify(dados) }),
  atualizarStatus: (id: string, status: number) =>
    requisicao<void>(`/api/agendamentos/${id}/status`, { method: 'PATCH', body: JSON.stringify(status) }),
};

// Produtos
export const apiProdutos = {
  listar: () => requisicao<Produto[]>('/api/produtos'),
  obter: (id: string) => requisicao<Produto>(`/api/produtos/${id}`),
  criar: (dados: CriarProduto) =>
    requisicao<Produto>('/api/produtos', { method: 'POST', body: JSON.stringify(dados) }),
  excluir: (id: string) =>
    requisicao<void>(`/api/produtos/${id}`, { method: 'DELETE' }),
  estoqueBaixo: () => requisicao<Produto[]>('/api/produtos/estoque-baixo'),
};

// Insights (IA)
export interface PrevisaoDia {
  data: string;
  diaDaSemana: string;
  agendamentosPrevistos: number;
}

export const apiInsights = {
  previsaoSemanal: () => requisicao<PrevisaoDia[]>('/api/insights/previsao-semanal'),
};

