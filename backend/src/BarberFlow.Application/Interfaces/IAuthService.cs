using BarberFlow.Application.DTOs;

namespace BarberFlow.Application.Interfaces;

public interface IAuthService
{
    Task<string> RegistrarClienteAsync(CriarClienteDto dto, string senha);
    Task<string?> LoginClienteAsync(string email, string senha);
    
    // Administrativo
    Task<string> RegistrarProfissionalAsync(CriarProfissionalDto dto, string senha);
    Task<string?> LoginAdminAsync(string email, string senha);
}
