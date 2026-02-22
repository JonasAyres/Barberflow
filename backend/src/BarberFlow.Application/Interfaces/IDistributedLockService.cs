namespace BarberFlow.Application.Interfaces;

/// <summary>
/// Serviço de lock distribuído para operações concorrentes.
/// </summary>
public interface IDistributedLockService
{
    /// <summary>
    /// Tenta adquirir um lock para a chave especificada.
    /// Retorna true se conseguiu o lock, false se já está bloqueado.
    /// </summary>
    Task<bool> TentarAdquirirLockAsync(string chave, TimeSpan duracao);

    /// <summary>
    /// Libera o lock para a chave especificada.
    /// </summary>
    Task LiberarLockAsync(string chave);
}
