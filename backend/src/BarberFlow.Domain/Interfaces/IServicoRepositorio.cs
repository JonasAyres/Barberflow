using BarberFlow.Domain.Entidades;

namespace BarberFlow.Domain.Interfaces;

public interface IServicoRepositorio : IRepositorioBase<Servico>
{
    Task<IEnumerable<Servico>> ObterAtivosAsync();
}
