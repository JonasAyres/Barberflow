using BarberFlow.Application.DTOs;
using BarberFlow.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace BarberFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("registro")]
    public async Task<IActionResult> Registrar([FromBody] CriarClienteDto dto, [FromQuery] string senha)
    {
        // Na prática, a senha viria no próprio DTO de Registro. 
        // Para simplificar a Fase 4, estamos recebendo a senha na query ou precisaria criar um RegistroClienteDto.
        // O ideal é a senha vir no body, então vamos usar um objeto dinâmico temporário se o DTO não a suportar.
        
        if (string.IsNullOrWhiteSpace(senha))
            return BadRequest("A senha é obrigatória.");

        try
        {
            var token = await _authService.RegistrarClienteAsync(dto, senha);
            return Ok(new { Token = token });
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginDto dto)
    {
        var token = await _authService.LoginClienteAsync(dto.Email, dto.Senha);
        if (token == null)
            return Unauthorized(new { Erro = "E-mail ou senha inválidos." });

        return Ok(new { Token = token });
    }

    [HttpPost("registro-admin")]
    public async Task<IActionResult> RegistrarAdmin([FromBody] CriarProfissionalDto dto, [FromQuery] string senha)
    {
        if (string.IsNullOrWhiteSpace(senha))
            return BadRequest("A senha é obrigatória.");

        try
        {
            var token = await _authService.RegistrarProfissionalAsync(dto, senha);
            return Ok(new { Token = token });
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPost("login-admin")]
    public async Task<IActionResult> LoginAdmin([FromBody] LoginDto dto)
    {
        var token = await _authService.LoginAdminAsync(dto.Email, dto.Senha);
        if (token == null)
            return Unauthorized(new { Erro = "E-mail ou senha inválidos." });

        return Ok(new { Token = token });
    }
}

public class LoginDto
{
    public string Email { get; set; } = string.Empty;
    public string Senha { get; set; } = string.Empty;
}
