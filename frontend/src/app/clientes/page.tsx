'use client';

import { useEffect, useState } from 'react';
import { FiPlus, FiTrash2, FiUser } from 'react-icons/fi';
import { apiClientes, type Cliente, type CriarCliente } from '@/lib/api';

export default function PaginaClientes() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);
  const [form, setForm] = useState<CriarCliente>({ nome: '', email: '', telefone: '' });

  async function carregar() {
    try {
      setClientes(await apiClientes.listar());
    } catch (e) { console.error(e); }
    finally { setCarregando(false); }
  }

  useEffect(() => { carregar(); }, []);

  async function salvar() {
    try {
      await apiClientes.criar(form);
      setModalAberto(false);
      setForm({ nome: '', email: '', telefone: '' });
      carregar();
    } catch (e) { alert('Erro: ' + e); }
  }

  async function excluir(id: string) {
    if (!confirm('Excluir este cliente?')) return;
    try { await apiClientes.excluir(id); carregar(); }
    catch (e) { alert('Erro: ' + e); }
  }

  if (carregando) return <div className="loading"><div className="spinner" /></div>;

  return (
    <>
      <div className="cabecalho-pagina">
        <div>
          <h1>Clientes</h1>
          <p>Base de clientes da barbearia</p>
        </div>
        <button className="btn btn-primario" onClick={() => setModalAberto(true)}>
          <FiPlus /> Novo Cliente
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
                <th>Cadastrado em</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {clientes.length === 0 ? (
                <tr><td colSpan={5}>
                  <div className="estado-vazio"><div className="icone"><FiUser /></div><p>Nenhum cliente cadastrado.</p></div>
                </td></tr>
              ) : clientes.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.nome}</strong></td>
                  <td>{c.email}</td>
                  <td>{c.telefone}</td>
                  <td>{new Date(c.criadoEm).toLocaleDateString('pt-BR')}</td>
                  <td>
                    <button className="btn-icone" onClick={() => excluir(c.id)}><FiTrash2 /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalAberto && (
        <div className="modal-overlay" onClick={() => setModalAberto(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-titulo">Novo Cliente</span>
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
