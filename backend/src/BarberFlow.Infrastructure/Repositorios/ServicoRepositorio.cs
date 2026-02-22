using BarberFlow.Domain.Entidades;
using BarberFlow.Domain.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace BarberFlow.Infrastructure.Repositorios;

public class ServicoRepositorio : RepositorioBase<Servico>, IServicoRepositorio
{
    public ServicoRepositorio(Dados.AppDbContext contexto) : base(contexto) { }

    public async Task<IEnumerable<Servico>> ObterAtivosAsync()
        => await _dbSet.Where(s => s.Ativo).ToListAsync();
}
