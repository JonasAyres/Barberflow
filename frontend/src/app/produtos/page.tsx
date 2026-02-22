'use client';

import { useEffect, useState } from 'react';
import { FiPlus, FiTrash2, FiPackage, FiAlertTriangle } from 'react-icons/fi';
import { apiProdutos, type Produto, type CriarProduto } from '@/lib/api';

export default function PaginaProdutos() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);
  const [form, setForm] = useState<CriarProduto>({
    nome: '', descricao: '', preco: 0, quantidadeEstoque: 0, estoqueMinimo: 5,
  });

  async function carregar() {
    try { setProdutos(await apiProdutos.listar()); }
    catch (e) { console.error(e); }
    finally { setCarregando(false); }
  }

  useEffect(() => { carregar(); }, []);

  async function salvar() {
    try {
      await apiProdutos.criar({
        ...form,
        preco: Number(form.preco),
        quantidadeEstoque: Number(form.quantidadeEstoque),
        estoqueMinimo: Number(form.estoqueMinimo),
      });
      setModalAberto(false);
      setForm({ nome: '', descricao: '', preco: 0, quantidadeEstoque: 0, estoqueMinimo: 5 });
      carregar();
    } catch (e) { alert('Erro: ' + e); }
  }

  async function excluir(id: string) {
    if (!confirm('Excluir este produto?')) return;
    try { await apiProdutos.excluir(id); carregar(); }
    catch (e) { alert('Erro: ' + e); }
  }

  if (carregando) return <div className="loading"><div className="spinner" /></div>;

  return (
    <>
      <div className="cabecalho-pagina">
        <div>
          <h1>Produtos</h1>
          <p>Gestão de estoque e produtos</p>
        </div>
        <button className="btn btn-primario" onClick={() => setModalAberto(true)}>
          <FiPlus /> Novo Produto
        </button>
      </div>

      <div className="painel">
        <div className="tabela-container">
          <table className="tabela">
            <thead>
              <tr>
                <th>Produto</th>
                <th>Descrição</th>
                <th>Preço</th>
                <th>Estoque</th>
                <th>Mínimo</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {produtos.length === 0 ? (
                <tr><td colSpan={7}>
                  <div className="estado-vazio"><div className="icone"><FiPackage /></div><p>Nenhum produto cadastrado.</p></div>
                </td></tr>
              ) : produtos.map((p) => {
                const estoqueBaixo = p.quantidadeEstoque <= p.estoqueMinimo;
                return (
                  <tr key={p.id}>
                    <td><strong>{p.nome}</strong></td>
                    <td>{p.descricao}</td>
                    <td>R$ {p.preco.toFixed(2)}</td>
                    <td>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {p.quantidadeEstoque}
                        {estoqueBaixo && <FiAlertTriangle style={{ color: '#f59e0b' }} />}
                      </span>
                    </td>
                    <td>{p.estoqueMinimo}</td>
                    <td>
                      <span className={`badge ${estoqueBaixo ? 'badge-cancelado' : 'badge-confirmado'}`}>
                        {estoqueBaixo ? 'Estoque Baixo' : 'Normal'}
                      </span>
                    </td>
                    <td>
                      <button className="btn-icone" onClick={() => excluir(p.id)}><FiTrash2 /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {modalAberto && (
        <div className="modal-overlay" onClick={() => setModalAberto(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-titulo">Novo Produto</span>
              <button className="btn-icone" onClick={() => setModalAberto(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="campo">
                <label>Nome</label>
                <input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} placeholder="Ex: Pomada Modeladora" />
              </div>
              <div className="campo">
                <label>Descrição</label>
                <input value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} placeholder="Descrição do produto" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                <div className="campo">
                  <label>Preço (R$)</label>
                  <input type="number" step="0.01" value={form.preco} onChange={(e) => setForm({ ...form, preco: parseFloat(e.target.value) })} />
                </div>
                <div className="campo">
                  <label>Estoque</label>
                  <input type="number" value={form.quantidadeEstoque} onChange={(e) => setForm({ ...form, quantidadeEstoque: parseInt(e.target.value) })} />
                </div>
                <div className="campo">
                  <label>Mínimo</label>
                  <input type="number" value={form.estoqueMinimo} onChange={(e) => setForm({ ...form, estoqueMinimo: parseInt(e.target.value) })} />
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
