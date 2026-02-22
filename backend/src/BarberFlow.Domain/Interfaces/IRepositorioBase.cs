using BarberFlow.Domain.Entidades;

namespace BarberFlow.Domain.Interfaces;

/// <summary>
/// Repositório genérico para operações CRUD.
/// </summary>
public interface IRepositorioBase<T> where T : EntidadeBase
{
    Task<T?> ObterPorIdAsync(Guid id);
    Task<IEnumerable<T>> ObterTodosAsync();
    Task<T> AdicionarAsync(T entidade);
    Task AtualizarAsync(T entidade);
    Task RemoverAsync(Guid id);
}
