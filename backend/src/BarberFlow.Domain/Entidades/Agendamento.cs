using BarberFlow.Domain.Enums;

namespace BarberFlow.Domain.Entidades;

/// <summary>
/// Agendamento de um serviço para um cliente com um profissional.
/// </summary>
public class Agendamento : EntidadeBase
{
    public Guid ClienteId { get; set; }
    public Guid ProfissionalId { get; set; }
    public Guid ServicoId { get; set; }
    public DateTime DataHora { get; set; }
    public StatusAgendamento Status { get; set; } = StatusAgendamento.Agendado;
    public string Observacoes { get; set; } = string.Empty;
    public decimal? PrecoFinal { get; set; }
    
    /// <summary>
    /// Probabilidade (0 a 1) do cliente não comparecer, calculada pela IA.
    /// </summary>
    public decimal? RiscoCancelamento { get; set; }

    // Navegação
    public Cliente Cliente { get; set; } = null!;
    public Profissional Profissional { get; set; } = null!;
    public Servico Servico { get; set; } = null!;
}
