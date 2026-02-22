using BarberFlow.Domain.Entidades;
using BarberFlow.Domain.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace BarberFlow.Infrastructure.Repositorios;

/// <summary>
/// Implementação genérica do repositório base.
/// </summary>
public class RepositorioBase<T> : IRepositorioBase<T> where T : EntidadeBase
{
    protected readonly Dados.AppDbContext _contexto;
    protected readonly DbSet<T> _dbSet;

    public RepositorioBase(Dados.AppDbContext contexto)
    {
        _contexto = contexto;
        _dbSet = contexto.Set<T>();
    }

    public async Task<T?> ObterPorIdAsync(Guid id)
        => await _dbSet.FindAsync(id);

    public async Task<IEnumerable<T>> ObterTodosAsync()
        => await _dbSet.ToListAsync();

    public async Task<T> AdicionarAsync(T entidade)
    {
        await _dbSet.AddAsync(entidade);
        return entidade;
    }

    public Task AtualizarAsync(T entidade)
    {
        _dbSet.Update(entidade);
        return Task.CompletedTask;
    }

    public async Task RemoverAsync(Guid id)
    {
        var entidade = await ObterPorIdAsync(id);
        if (entidade is not null)
            _dbSet.Remove(entidade);
    }
}
