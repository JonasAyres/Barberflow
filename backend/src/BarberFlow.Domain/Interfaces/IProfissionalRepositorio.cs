using BarberFlow.Domain.Entidades;

namespace BarberFlow.Domain.Interfaces;

public interface IProfissionalRepositorio : IRepositorioBase<Profissional>
{
    Task<IEnumerable<Profissional>> ObterAtivosAsync();
}
