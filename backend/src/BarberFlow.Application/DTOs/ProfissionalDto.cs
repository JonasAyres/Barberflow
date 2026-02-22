namespace BarberFlow.Application.DTOs;

public class ProfissionalDto
{
    public Guid Id { get; set; }
    public string Nome { get; set; } = string.Empty;
    public string Especialidade { get; set; } = string.Empty;
    public string Telefone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public decimal Comissao { get; set; }
    public bool Ativo { get; set; }
}

public class CriarProfissionalDto
{
    public string Nome { get; set; } = string.Empty;
    public string Especialidade { get; set; } = string.Empty;
    public string Telefone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public decimal Comissao { get; set; }
}
