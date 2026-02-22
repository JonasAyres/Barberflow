namespace BarberFlow.Domain.Interfaces;

/// <summary>
/// Unit of Work para garantir transações atômicas.
/// </summary>
public interface IUnitOfWork : IDisposable
{
    Task<int> SalvarAlteracoesAsync(CancellationToken cancellationToken = default);
}
