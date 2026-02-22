using BarberFlow.Domain.Interfaces;

namespace BarberFlow.Infrastructure.Dados;

/// <summary>
/// Implementação do Unit of Work usando o AppDbContext.
/// </summary>
public class UnitOfWork : IUnitOfWork
{
    private readonly AppDbContext _contexto;

    public UnitOfWork(AppDbContext contexto)
    {
        _contexto = contexto;
    }

    public async Task<int> SalvarAlteracoesAsync(CancellationToken cancellationToken = default)
        => await _contexto.SaveChangesAsync(cancellationToken);

    public void Dispose()
    {
        _contexto.Dispose();
        GC.SuppressFinalize(this);
    }
}
