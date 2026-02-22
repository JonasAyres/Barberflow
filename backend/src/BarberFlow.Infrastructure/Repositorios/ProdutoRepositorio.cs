using BarberFlow.Domain.Entidades;
using BarberFlow.Domain.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace BarberFlow.Infrastructure.Repositorios;

public class ProdutoRepositorio : RepositorioBase<Produto>, IProdutoRepositorio
{
    public ProdutoRepositorio(Dados.AppDbContext contexto) : base(contexto) { }

    public async Task<IEnumerable<Produto>> ObterComEstoqueBaixoAsync(int limiteMinimo)
        => await _dbSet.Where(p => p.Ativo && p.QtdEstoque <= limiteMinimo).ToListAsync();
}
