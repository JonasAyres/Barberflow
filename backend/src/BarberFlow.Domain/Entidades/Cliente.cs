namespace BarberFlow.Domain.Entidades;

/// <summary>
/// Cliente da barbearia.
/// </summary>
public class Cliente : EntidadeBase
{
    public string Nome { get; set; } = string.Empty;
    public string Telefone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? SenhaHash { get; set; }
    public int ScoreFidelidade { get; set; } = 0;

    // Navegação
    public ICollection<Agendamento> Agendamentos { get; set; } = new List<Agendamento>();
}
