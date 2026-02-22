namespace BarberFlow.Domain.Entidades;

/// <summary>
/// Profissional (barbeiro) da barbearia.
/// </summary>
public class Profissional : EntidadeBase
{
    public string Nome { get; set; } = string.Empty;
    public string Especialidade { get; set; } = string.Empty;
    public string Telefone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? SenhaHash { get; set; }
    public decimal Comissao { get; set; }
    public bool Ativo { get; set; } = true;

    // Navegação
    public ICollection<Agendamento> Agendamentos { get; set; } = new List<Agendamento>();
}
