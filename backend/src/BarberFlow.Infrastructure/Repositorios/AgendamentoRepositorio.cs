using BarberFlow.Domain.Entidades;
using BarberFlow.Domain.Enums;
using BarberFlow.Domain.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace BarberFlow.Infrastructure.Repositorios;

public class AgendamentoRepositorio : RepositorioBase<Agendamento>, IAgendamentoRepositorio
{
    public AgendamentoRepositorio(Dados.AppDbContext contexto) : base(contexto) { }

    public async Task<IEnumerable<Agendamento>> ObterPorProfissionalAsync(Guid profissionalId, DateTime data)
        => await _dbSet
            .Include(a => a.Cliente)
            .Include(a => a.Servico)
            .Where(a => a.ProfissionalId == profissionalId && a.DataHora.Date == data.Date)
            .OrderBy(a => a.DataHora)
            .ToListAsync();

    public async Task<IEnumerable<Agendamento>> ObterPorClienteAsync(Guid clienteId)
        => await _dbSet
            .Include(a => a.Profissional)
            .Include(a => a.Servico)
            .Where(a => a.ClienteId == clienteId)
            .OrderByDescending(a => a.DataHora)
            .ToListAsync();

    public async Task<IEnumerable<Agendamento>> ObterPorStatusAsync(StatusAgendamento status)
        => await _dbSet
            .Include(a => a.Cliente)
            .Include(a => a.Profissional)
            .Include(a => a.Servico)
            .Where(a => a.Status == status)
            .OrderBy(a => a.DataHora)
            .ToListAsync();

    public async Task<bool> ExisteConflitoAsync(Guid profissionalId, DateTime dataHoraInicio, DateTime dataHoraFim)
        => await _dbSet.AnyAsync(a =>
            a.ProfissionalId == profissionalId &&
            a.Status == StatusAgendamento.Agendado &&
            a.DataHora < dataHoraFim &&
            a.DataHora >= dataHoraInicio);
}
