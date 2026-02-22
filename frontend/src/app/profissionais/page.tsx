'use client';

import { useEffect, useState } from 'react';
import { FiPlus, FiTrash2, FiScissors } from 'react-icons/fi';
import { apiProfissionais, type Profissional, type CriarProfissional } from '@/lib/api';

export default function PaginaProfissionais() {
  const [profissionais, setProfissionais] = useState<Profissional[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);
  const [form, setForm] = useState<CriarProfissional>({ nome: '', email: '', telefone: '', especialidades: '' });

  async function carregar() {
    try {
      const dados = await apiProfissionais.listar();
      setProfissionais(dados);
    } catch (e) {
      console.error(e);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => { carregar(); }, []);

  async function salvar() {
    try {
      await apiProfissionais.criar(form);
      setModalAberto(false);
      setForm({ nome: '', email: '', telefone: '', especialidades: '' });
      carregar();
    } catch (e) {
      alert('Erro ao criar profissional: ' + e);
    }
  }

  async function excluir(id: string) {
    if (!confirm('Deseja excluir este profissional?')) return;
    try {
      await apiProfissionais.excluir(id);
      carregar();
    } catch (e) {
      alert('Erro ao excluir: ' + e);
    }
  }

  if (carregando) return <div className="loading"><div className="spinner" /></div>;

  return (
    <>
      <div className="cabecalho-pagina">
        <div>
          <h1>Profissionais</h1>
          <p>Gerencie a equipe da barbearia</p>
        </div>
        <button className="btn btn-primario" onClick={() => setModalAberto(true)}>
          <FiPlus /> Novo Profissional
        </button>
      </div>

      <div className="painel">
        <div className="tabela-container">
          <table className="tabela">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Email</th>
                <th>Telefone</th>
                <th>Especialidades</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {profissionais.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="estado-vazio">
                      <div className="icone"><FiScissors /></div>
                      <p>Nenhum profissional cadastrado.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                profissionais.map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.nome}</strong></td>
                    <td>{p.email}</td>
                    <td>{p.telefone}</td>
                    <td>{p.especialidades}</td>
                    <td>
                      <span className={`badge ${p.ativo ? 'badge-confirmado' : 'badge-cancelado'}`}>
                        {p.ativo ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td>
                      <div className="acoes">
                        <button className="btn-icone" onClick={() => excluir(p.id)} title="Excluir">
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modalAberto && (
        <div className="modal-overlay" onClick={() => setModalAberto(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-titulo">Novo Profissional</span>
              <button className="btn-icone" onClick={() => setModalAberto(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="campo">
                <label>Nome</label>
                <input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} placeholder="Nome completo" />
              </div>
              <div className="campo">
                <label>Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@exemplo.com" />
              </div>
              <div className="campo">
                <label>Telefone</label>
                <input value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} placeholder="(11) 99999-9999" />
              </div>
              <div className="campo">
                <label>Especialidades</label>
                <input value={form.especialidades} onChange={(e) => setForm({ ...form, especialidades: e.target.value })} placeholder="Corte, barba, platinado..." />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-contorno" onClick={() => setModalAberto(false)}>Cancelar</button>
              <button className="btn btn-primario" onClick={salvar}>Salvar</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
