namespace BarberFlow.Domain.Entidades;

/// <summary>
/// Produto vendido na barbearia.
/// </summary>
public class Produto : EntidadeBase
{
    public string Nome { get; set; } = string.Empty;
    public string Descricao { get; set; } = string.Empty;
    public int QtdEstoque { get; set; }
    public decimal PrecoVenda { get; set; }
    public decimal? PrecoCusto { get; set; }
    public bool Ativo { get; set; } = true;
}
