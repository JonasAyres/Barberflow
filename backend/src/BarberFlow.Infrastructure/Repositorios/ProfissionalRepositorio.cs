using BarberFlow.Domain.Entidades;
using BarberFlow.Domain.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace BarberFlow.Infrastructure.Repositorios;

public class ProfissionalRepositorio : RepositorioBase<Profissional>, IProfissionalRepositorio
{
    public ProfissionalRepositorio(Dados.AppDbContext contexto) : base(contexto) { }

    public async Task<IEnumerable<Profissional>> ObterAtivosAsync()
        => await _dbSet.Where(p => p.Ativo).ToListAsync();
}
