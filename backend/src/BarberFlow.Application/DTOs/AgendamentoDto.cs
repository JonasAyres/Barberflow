using BarberFlow.Domain.Enums;

namespace BarberFlow.Application.DTOs;

public class AgendamentoDto
{
    public Guid Id { get; set; }
    public Guid ClienteId { get; set; }
    public string ClienteNome { get; set; } = string.Empty;
    public Guid ProfissionalId { get; set; }
    public string ProfissionalNome { get; set; } = string.Empty;
    public Guid ServicoId { get; set; }
    public string ServicoNome { get; set; } = string.Empty;
    public DateTime DataHora { get; set; }
    public StatusAgendamento Status { get; set; }
    public string Observacoes { get; set; } = string.Empty;
    public decimal? PrecoFinal { get; set; }
    public decimal? RiscoCancelamento { get; set; }
}

public class CriarAgendamentoDto
{
    public Guid ClienteId { get; set; }
    public Guid ProfissionalId { get; set; }
    public Guid ServicoId { get; set; }
    public DateTime DataHora { get; set; }
    public string Observacoes { get; set; } = string.Empty;
}
