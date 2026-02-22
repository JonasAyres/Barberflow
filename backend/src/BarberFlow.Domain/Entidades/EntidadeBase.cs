namespace BarberFlow.Domain.Entidades;

/// <summary>
/// Entidade base com propriedades comuns a todas as entidades.
/// </summary>
public abstract class EntidadeBase
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
    public DateTime? AtualizadoEm { get; set; }
}
