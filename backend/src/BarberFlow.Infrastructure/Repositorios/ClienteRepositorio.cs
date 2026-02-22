using BarberFlow.Domain.Entidades;
using BarberFlow.Domain.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace BarberFlow.Infrastructure.Repositorios;

public class ClienteRepositorio : RepositorioBase<Cliente>, IClienteRepositorio
{
    public ClienteRepositorio(Dados.AppDbContext contexto) : base(contexto) { }

    public async Task<Cliente?> ObterPorTelefoneAsync(string telefone)
        => await _dbSet.FirstOrDefaultAsync(c => c.Telefone == telefone);
}
