using BarberFlow.Domain.Entidades;

namespace BarberFlow.Domain.Interfaces;

public interface IClienteRepositorio : IRepositorioBase<Cliente>
{
    Task<Cliente?> ObterPorTelefoneAsync(string telefone);
}
