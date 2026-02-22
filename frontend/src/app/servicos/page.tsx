'use client';

import { useEffect, useState } from 'react';
import { FiPlus, FiTrash2, FiTag } from 'react-icons/fi';
import { apiServicos, type Servico, type CriarServico } from '@/lib/api';

export default function PaginaServicos() {
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);
  const [form, setForm] = useState<CriarServico>({ nome: '', descricao: '', preco: 0, duracaoMinutos: 30 });

  async function carregar() {
    try { setServicos(await apiServicos.listar()); }
    catch (e) { console.error(e); }
    finally { setCarregando(false); }
  }

  useEffect(() => { carregar(); }, []);

  async function salvar() {
    try {
      await apiServicos.criar({ ...form, preco: Number(form.preco), duracaoMinutos: Number(form.duracaoMinutos) });
      setModalAberto(false);
      setForm({ nome: '', descricao: '', preco: 0, duracaoMinutos: 30 });
      carregar();
    } catch (e) { alert('Erro: ' + e); }
  }

  async function excluir(id: string) {
    if (!confirm('Excluir este serviço?')) return;
    try { await apiServicos.excluir(id); carregar(); }
    catch (e) { alert('Erro: ' + e); }
  }

  if (carregando) return <div className="loading"><div className="spinner" /></div>;

  return (
    <>
      <div className="cabecalho-pagina">
        <div>
          <h1>Serviços</h1>
          <p>Catálogo de serviços oferecidos</p>
        </div>
        <button className="btn btn-primario" onClick={() => setModalAberto(true)}>
          <FiPlus /> Novo Serviço
        </button>
      </div>

      <div className="painel">
        <div className="tabela-container">
          <table className="tabela">
            <thead>
              <tr>
                <th>Serviço</th>
                <th>Descrição</th>
                <th>Duração</th>
                <th>Preço</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {servicos.length === 0 ? (
                <tr><td colSpan={6}>
                  <div className="estado-vazio"><div className="icone"><FiTag /></div><p>Nenhum serviço cadastrado.</p></div>
                </td></tr>
              ) : servicos.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.nome}</strong></td>
                  <td>{s.descricao}</td>
                  <td>{s.duracaoMinutos} min</td>
                  <td>R$ {s.preco.toFixed(2)}</td>
                  <td>
                    <span className={`badge ${s.ativo ? 'badge-confirmado' : 'badge-cancelado'}`}>
                      {s.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td>
                    <button className="btn-icone" onClick={() => excluir(s.id)}><FiTrash2 /></button>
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
              <span className="modal-titulo">Novo Serviço</span>
              <button className="btn-icone" onClick={() => setModalAberto(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="campo">
                <label>Nome</label>
                <input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} placeholder="Ex: Corte Degradê" />
              </div>
              <div className="campo">
                <label>Descrição</label>
                <input value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} placeholder="Descrição do serviço" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="campo">
                  <label>Preço (R$)</label>
                  <input type="number" step="0.01" value={form.preco} onChange={(e) => setForm({ ...form, preco: parseFloat(e.target.value) })} />
                </div>
                <div className="campo">
                  <label>Duração (min)</label>
                  <input type="number" value={form.duracaoMinutos} onChange={(e) => setForm({ ...form, duracaoMinutos: parseInt(e.target.value) })} />
                </div>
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
