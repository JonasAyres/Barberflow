using BarberFlow.Domain.Entidades;
using BarberFlow.Domain.Enums;

namespace BarberFlow.Domain.Interfaces;

public interface IAgendamentoRepositorio : IRepositorioBase<Agendamento>
{
    Task<IEnumerable<Agendamento>> ObterPorProfissionalAsync(Guid profissionalId, DateTime data);
    Task<IEnumerable<Agendamento>> ObterPorClienteAsync(Guid clienteId);
    Task<IEnumerable<Agendamento>> ObterPorStatusAsync(StatusAgendamento status);
    Task<bool> ExisteConflitoAsync(Guid profissionalId, DateTime dataHoraInicio, DateTime dataHoraFim);
}
