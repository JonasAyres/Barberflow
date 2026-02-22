namespace BarberFlow.Domain.Entidades;

/// <summary>
/// Serviço oferecido pela barbearia.
/// </summary>
public class Servico : EntidadeBase
{
    public string Nome { get; set; } = string.Empty;
    public string Descricao { get; set; } = string.Empty;
    public decimal Preco { get; set; }
    public int DuracaoMinutos { get; set; }
    public bool Ativo { get; set; } = true;

    // Navegação
    public ICollection<Agendamento> Agendamentos { get; set; } = new List<Agendamento>();
}
