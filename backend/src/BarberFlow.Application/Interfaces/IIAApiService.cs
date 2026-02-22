namespace BarberFlow.Application.Interfaces;

public interface IIAApiService
{
    Task<decimal> CalcularRiscoCancelamentoAsync(int profissionalId, int servicoId, int diaSemana, int horaDia, int agendamentosPassados);
    Task<int> PreverDemandaDiariaAsync(int diaSemana, bool isWeekend);
}
