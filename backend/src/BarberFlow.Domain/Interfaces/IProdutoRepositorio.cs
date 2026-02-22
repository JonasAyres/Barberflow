using BarberFlow.Domain.Entidades;

namespace BarberFlow.Domain.Interfaces;

public interface IProdutoRepositorio : IRepositorioBase<Produto>
{
    Task<IEnumerable<Produto>> ObterComEstoqueBaixoAsync(int limiteMinimo);
}
