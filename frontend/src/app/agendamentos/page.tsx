'use client';

import { useEffect, useState } from 'react';
import { FiPlus, FiCalendar, FiCheck, FiX } from 'react-icons/fi';
import {
  apiAgendamentos, apiClientes, apiProfissionais, apiServicos,
  type Agendamento, type CriarAgendamento,
  type Cliente, type Profissional, type Servico,
} from '@/lib/api';

const nomesStatus: Record<number, string> = {
  0: 'Agendado', 1: 'Confirmado', 2: 'Concluído', 3: 'Cancelado',
};

const classesStatus: Record<number, string> = {
  0: 'badge-agendado', 1: 'badge-confirmado', 2: 'badge-concluido', 3: 'badge-cancelado',
};

export default function PaginaAgendamentos() {
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [profissionais, setProfissionais] = useState<Profissional[]>([]);
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);
  const [form, setForm] = useState<CriarAgendamento>({
    clienteId: '', profissionalId: '', servicoId: '', dataHora: '', observacoes: '',
  });

  async function carregar() {
    try {
      const [ag, cl, pr, sv] = await Promise.all([
        apiAgendamentos.listar(), apiClientes.listar(),
        apiProfissionais.listar(), apiServicos.listar(),
      ]);
      setAgendamentos(ag);
      setClientes(cl);
      setProfissionais(pr);
      setServicos(sv);
    } catch (e) { console.error(e); }
    finally { setCarregando(false); }
  }

  useEffect(() => { carregar(); }, []);

  async function salvar() {
    try {
      await apiAgendamentos.criar(form);
      setModalAberto(false);
      setForm({ clienteId: '', profissionalId: '', servicoId: '', dataHora: '', observacoes: '' });
      carregar();
    } catch (e) { alert('Erro ao agendar: ' + e); }
  }

  async function atualizarStatus(id: string, status: number) {
    try {
      await apiAgendamentos.atualizarStatus(id, status);
      carregar();
    } catch (e) { alert('Erro: ' + e); }
  }

  if (carregando) return <div className="loading"><div className="spinner" /></div>;

  return (
    <>
      <div className="cabecalho-pagina">
        <div>
          <h1>Agendamentos</h1>
          <p>Gerencie a agenda da barbearia</p>
        </div>
        <button className="btn btn-primario" onClick={() => setModalAberto(true)}>
          <FiPlus /> Novo Agendamento
        </button>
      </div>

      <div className="painel">
        <div className="tabela-container">
          <table className="tabela">
            <thead>
              <tr>
                <th>Data/Hora</th>
                <th>Cliente</th>
                <th>Profissional</th>
                <th>Serviço</th>
                <th>Valor</th>
                <th>Risco IA</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {agendamentos.length === 0 ? (
                <tr><td colSpan={7}>
                  <div className="estado-vazio"><div className="icone"><FiCalendar /></div><p>Nenhum agendamento. Crie o primeiro!</p></div>
                </td></tr>
              ) : agendamentos.map((a) => (
                <tr key={a.id}>
                  <td>{new Date(a.dataHora).toLocaleString('pt-BR')}</td>
                  <td><strong>{a.clienteNome}</strong></td>
                  <td>{a.profissionalNome}</td>
                  <td>{a.servicoNome}</td>
                  <td>R$ {a.precoFinal?.toFixed(2)}</td>
                  <td>
                    {a.riscoCancelamento !== undefined && a.riscoCancelamento !== null && a.status === 0 ? (
                      <span className={`badge ${a.riscoCancelamento > 0.7 ? 'badge-cancelado' : a.riscoCancelamento > 0.4 ? 'badge-agendado' : 'badge-sucesso'}`}>
                        {a.riscoCancelamento > 0.7 ? 'Alto' : a.riscoCancelamento > 0.4 ? 'Médio' : 'Baixo'} ({(a.riscoCancelamento * 100).toFixed(0)}%)
                      </span>
                    ) : (
                      <span style={{ color: '#64748b', fontSize: '0.8rem' }}>-</span>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${classesStatus[a.status]}`}>
                      {nomesStatus[a.status]}
                    </span>
                  </td>
                  <td>
                    <div className="acoes">
                      {a.status === 0 && (
                        <button className="btn btn-sucesso btn-sm" onClick={() => atualizarStatus(a.id, 1)} title="Confirmar">
                          <FiCheck /> Confirmar
                        </button>
                      )}
                      {a.status === 1 && (
                        <button className="btn btn-primario btn-sm" onClick={() => atualizarStatus(a.id, 2)} title="Concluir">
                          <FiCheck /> Concluir
                        </button>
                      )}
                      {(a.status === 0 || a.status === 1) && (
                        <button className="btn btn-perigo btn-sm" onClick={() => atualizarStatus(a.id, 3)} title="Cancelar">
                          <FiX /> Cancelar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modalAberto && (
        <div className="modal-overlay" onClick={() => setModalAberto(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-titulo">Novo Agendamento</span>
              <button className="btn-icone" onClick={() => setModalAberto(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="campo">
                <label>Cliente</label>
                <select value={form.clienteId} onChange={(e) => setForm({ ...form, clienteId: e.target.value })}>
                  <option value="">Selecione um cliente</option>
                  {clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
                </select>
              </div>
              <div className="campo">
                <label>Profissional</label>
                <select value={form.profissionalId} onChange={(e) => setForm({ ...form, profissionalId: e.target.value })}>
                  <option value="">Selecione um profissional</option>
                  {profissionais.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
                </select>
              </div>
              <div className="campo">
                <label>Serviço</label>
                <select value={form.servicoId} onChange={(e) => setForm({ ...form, servicoId: e.target.value })}>
                  <option value="">Selecione um serviço</option>
                  {servicos.map((s) => <option key={s.id} value={s.id}>{s.nome} — R$ {s.preco.toFixed(2)}</option>)}
                </select>
              </div>
              <div className="campo">
                <label>Data e Hora</label>
                <input type="datetime-local" value={form.dataHora} onChange={(e) => setForm({ ...form, dataHora: e.target.value })} />
              </div>
              <div className="campo">
                <label>Observações</label>
                <input value={form.observacoes} onChange={(e) => setForm({ ...form, observacoes: e.target.value })} placeholder="Observações opcionais" />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-contorno" onClick={() => setModalAberto(false)}>Cancelar</button>
              <button className="btn btn-primario" onClick={salvar}>Agendar</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
