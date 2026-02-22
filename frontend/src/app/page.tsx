'use client';

import { useEffect, useState } from 'react';
import {
  FiCalendar,
  FiDollarSign,
  FiUsers,
  FiTrendingUp,
} from 'react-icons/fi';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { apiAgendamentos, apiClientes, apiProfissionais, apiServicos, apiInsights } from '@/lib/api';
import type { Agendamento, PrevisaoDia } from '@/lib/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement, Tooltip, Legend, Filler);

const nomesStatus: Record<number, string> = {
  0: 'Agendado',
  1: 'Confirmado',
  2: 'Concluído',
  3: 'Cancelado',
};

export default function PaginaDashboard() {
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([]);
  const [totalClientes, setTotalClientes] = useState(0);
  const [totalProfissionais, setTotalProfissionais] = useState(0);
  const [totalServicos, setTotalServicos] = useState(0);
  const [previsaoSemanal, setPrevisaoSemanal] = useState<PrevisaoDia[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregar() {
      try {
        const [ag, cl, pr, sv, pv] = await Promise.all([
          apiAgendamentos.listar(),
          apiClientes.listar(),
          apiProfissionais.listar(),
          apiServicos.listar(),
          apiInsights.previsaoSemanal(),
        ]);
        setAgendamentos(ag);
        setTotalClientes(cl.length);
        setTotalProfissionais(pr.length);
        setTotalServicos(sv.length);
        setPrevisaoSemanal(pv);
      } catch (e) {
        console.error('Erro ao carregar dashboard:', e);
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, []);

  const faturamento = agendamentos
    .filter((a) => a.status === 2)
    .reduce((acc, a) => acc + a.precoFinal, 0);

  const agendamentosHoje = agendamentos.filter((a) => {
    const hoje = new Date().toISOString().split('T')[0];
    return a.dataHora.startsWith(hoje);
  });

  // Dados para gráfico de barras (agendamentos por status)
  const contagemStatus = [0, 1, 2, 3].map(
    (s) => agendamentos.filter((a) => a.status === s).length
  );

  const dadosBarras = {
    labels: ['Agendado', 'Confirmado', 'Concluído', 'Cancelado'],
    datasets: [
      {
        label: 'Agendamentos',
        data: contagemStatus,
        backgroundColor: [
          'rgba(59, 130, 246, 0.7)',
          'rgba(16, 185, 129, 0.7)',
          'rgba(197, 160, 89, 0.7)',
          'rgba(109, 40, 217, 0.7)',
        ],
        borderRadius: 6,
      },
    ],
  };

  // Dados para gráfico rosca (distribuição de serviços)
  const servicosPorNome = agendamentos.reduce((acc, a) => {
    acc[a.servicoNome || 'Sem serviço'] = (acc[a.servicoNome || 'Sem serviço'] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const dadosRosca = {
    labels: Object.keys(servicosPorNome).length > 0 ? Object.keys(servicosPorNome) : ['Sem dados'],
    datasets: [
      {
        data: Object.values(servicosPorNome).length > 0 ? Object.values(servicosPorNome) : [1],
        backgroundColor: [
          '#6D28D9', '#C5A059', '#10b981', '#3b82f6', '#1A2238', '#7C3AED',
        ],
        borderWidth: 0,
      },
    ],
  };

  // Dados para o gráfico de Previsão de Demanda (IA)
  const dadosLinha = {
    labels: previsaoSemanal.map(p => 
      p.diaDaSemana.charAt(0).toUpperCase() + p.diaDaSemana.slice(1).split('-')[0] // 'Segunda', 'Terça'...
    ),
    datasets: [
      {
        label: 'Demanda Prevista (IA)',
        data: previsaoSemanal.map(p => p.agendamentosPrevistos),
        borderColor: '#C5A059',
        backgroundColor: 'rgba(197, 160, 89, 0.2)',
        tension: 0.4, // Curva suave
        fill: true,
        pointBackgroundColor: '#6D28D9',
        pointBorderColor: '#C5A059',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const opcoesGrafico = {
    responsive: true,
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255,255,255,0.05)' },
        ticks: { color: '#94a3b8' },
      },
      y: {
        grid: { color: 'rgba(255,255,255,0.05)' },
        ticks: { color: '#94a3b8' },
      },
    },
  };

  if (carregando) {
    return (
      <div className="loading">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <>
      <div className="cabecalho-pagina">
        <div>
          <h1>Dashboard</h1>
          <p>Visão geral da sua barbearia</p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grade-kpis">
        <div className="cartao-kpi">
          <div className="cartao-kpi-header">
            <span className="cartao-kpi-titulo">Agendamentos Hoje</span>
            <div className="cartao-kpi-icone ametista"><FiCalendar /></div>
          </div>
          <div className="cartao-kpi-valor">{agendamentosHoje.length}</div>
          <div className="cartao-kpi-variacao positiva">
            <FiTrendingUp /> {agendamentos.length} no total
          </div>
        </div>

        <div className="cartao-kpi">
          <div className="cartao-kpi-header">
            <span className="cartao-kpi-titulo">Faturamento</span>
            <div className="cartao-kpi-icone dourado"><FiDollarSign /></div>
          </div>
          <div className="cartao-kpi-valor">
            R$ {faturamento.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
          <div className="cartao-kpi-variacao positiva">
            <FiTrendingUp /> Serviços concluídos
          </div>
        </div>

        <div className="cartao-kpi">
          <div className="cartao-kpi-header">
            <span className="cartao-kpi-titulo">Clientes</span>
            <div className="cartao-kpi-icone azul"><FiUsers /></div>
          </div>
          <div className="cartao-kpi-valor">{totalClientes}</div>
          <div className="cartao-kpi-variacao positiva">
            <FiTrendingUp /> Cadastrados
          </div>
        </div>

        <div className="cartao-kpi">
          <div className="cartao-kpi-header">
            <span className="cartao-kpi-titulo">Profissionais</span>
            <div className="cartao-kpi-icone dourado"><FiUsers /></div>
          </div>
          <div className="cartao-kpi-valor">{totalProfissionais}</div>
          <div className="cartao-kpi-variacao positiva">
            <FiTrendingUp /> {totalServicos} serviços ativos
          </div>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grade-graficos">
        <div className="painel">
          <div className="painel-header">
            <span className="painel-titulo">Agendamentos por Status</span>
          </div>
          <div style={{ padding: '24px' }}>
            <Bar data={dadosBarras} options={opcoesGrafico} />
          </div>
        </div>

        <div className="painel">
          <div className="painel-header">
            <span className="painel-titulo">Serviços mais Populares</span>
          </div>
          <div style={{ padding: '24px', maxHeight: 300, display: 'flex', justifyContent: 'center' }}>
            <Doughnut
              data={dadosRosca}
              options={{
                responsive: true,
                plugins: {
                  legend: {
                    position: 'bottom',
                    labels: { color: '#94a3b8', padding: 16, usePointStyle: true },
                  },
                },
              }}
            />
          </div>
        </div>
      </div>

      <div className="painel" style={{ marginTop: 20 }}>
        <div className="painel-header">
          <span className="painel-titulo">Previsão de Demanda (Próximos 7 dias)</span>
          <span className="badge badge-confirmado" style={{ marginLeft: 10 }}>✨ IA Ativada</span>
        </div>
        <div style={{ padding: '24px', height: 300 }}>
          <Line data={dadosLinha} options={{ ...opcoesGrafico, maintainAspectRatio: false }} />
        </div>
      </div>

      {/* Últimos agendamentos */}
      <div className="painel" style={{ marginTop: 20 }}>
        <div className="painel-header">
          <span className="painel-titulo">Últimos Agendamentos</span>
        </div>
        <div className="tabela-container">
          <table className="tabela">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Profissional</th>
                <th>Serviço</th>
                <th>Data/Hora</th>
                <th>Status</th>
                <th>Valor</th>
              </tr>
            </thead>
            <tbody>
              {agendamentos.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="estado-vazio">
                      <p>Nenhum agendamento encontrado. Crie o primeiro!</p>
                    </div>
                  </td>
                </tr>
              ) : (
                agendamentos.slice(0, 10).map((a) => (
                  <tr key={a.id}>
                    <td>{a.clienteNome}</td>
                    <td>{a.profissionalNome}</td>
                    <td>{a.servicoNome}</td>
                    <td>{new Date(a.dataHora).toLocaleString('pt-BR')}</td>
                    <td>
                      <span className={`badge badge-${nomesStatus[a.status]?.toLowerCase()}`}>
                        {nomesStatus[a.status]}
                      </span>
                    </td>
                    <td>R$ {a.precoFinal?.toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
