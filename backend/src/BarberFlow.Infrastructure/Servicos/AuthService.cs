using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using BarberFlow.Application.DTOs;
using BarberFlow.Application.Interfaces;
using BarberFlow.Domain.Entidades;
using BarberFlow.Domain.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace BarberFlow.Infrastructure.Servicos;

public class AuthService : IAuthService
{
    private readonly IClienteRepositorio _clienteRepositorio;
    private readonly IProfissionalRepositorio _profissionalRepositorio;
    private readonly IConfiguration _configuration;
    private readonly IUnitOfWork _unitOfWork;

    public AuthService(
        IClienteRepositorio clienteRepositorio, 
        IProfissionalRepositorio profissionalRepositorio,
        IConfiguration configuration, 
        IUnitOfWork unitOfWork)
    {
        _clienteRepositorio = clienteRepositorio;
        _profissionalRepositorio = profissionalRepositorio;
        _configuration = configuration;
        _unitOfWork = unitOfWork;
    }

    public async Task<string> RegistrarClienteAsync(CriarClienteDto dto, string senha)
    {
        // Verificar se já existe email
        var clientes = await _clienteRepositorio.ObterTodosAsync();
        if (clientes.Any(c => c.Email == dto.Email))
            throw new Exception("Email já está em uso.");

        var cliente = new Cliente
        {
            Nome = dto.Nome,
            Email = dto.Email,
            Telefone = dto.Telefone,
            SenhaHash = BCrypt.Net.BCrypt.HashPassword(senha)
        };

        await _clienteRepositorio.AdicionarAsync(cliente);
        await _unitOfWork.SalvarAlteracoesAsync();

        return GerarJwtToken(cliente.Id.ToString(), cliente.Email ?? "", cliente.Nome, "Cliente");
    }

    public async Task<string?> LoginClienteAsync(string email, string senha)
    {
        var clientes = await _clienteRepositorio.ObterTodosAsync();
        var cliente = clientes.FirstOrDefault(c => c.Email == email);

        if (cliente == null || cliente.SenhaHash == null)
            return null;

        if (!BCrypt.Net.BCrypt.Verify(senha, cliente.SenhaHash))
            return null;

        return GerarJwtToken(cliente.Id.ToString(), cliente.Email ?? "", cliente.Nome, "Cliente");
    }

    public async Task<string> RegistrarProfissionalAsync(CriarProfissionalDto dto, string senha)
    {
        var profissionais = await _profissionalRepositorio.ObterTodosAsync();
        if (profissionais.Any(p => p.Email == dto.Email))
            throw new Exception("Email já está em uso.");

        var profissional = new Profissional
        {
            Nome = dto.Nome,
            Email = dto.Email,
            Telefone = dto.Telefone,
            Especialidade = dto.Especialidade,
            Comissao = dto.Comissao,
            SenhaHash = BCrypt.Net.BCrypt.HashPassword(senha)
        };

        await _profissionalRepositorio.AdicionarAsync(profissional);
        await _unitOfWork.SalvarAlteracoesAsync();

        return GerarJwtToken(profissional.Id.ToString(), profissional.Email ?? "", profissional.Nome, "Admin");
    }

    public async Task<string?> LoginAdminAsync(string email, string senha)
    {
        var profissionais = await _profissionalRepositorio.ObterTodosAsync();
        var profissional = profissionais.FirstOrDefault(p => p.Email == email);

        if (profissional == null || string.IsNullOrEmpty(profissional.SenhaHash))
            return null;

        if (!BCrypt.Net.BCrypt.Verify(senha, profissional.SenhaHash))
            return null;

        return GerarJwtToken(profissional.Id.ToString(), profissional.Email ?? "", profissional.Nome, "Admin");
    }

    private string GerarJwtToken(string id, string email, string nome, string role)
    {
        var tokenHandler = new JwtSecurityTokenHandler();
        var key = Encoding.ASCII.GetBytes(_configuration["Jwt:Secret"]!);
        
        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(new[]
            {
                new Claim(ClaimTypes.NameIdentifier, id),
                new Claim(ClaimTypes.Email, email),
                new Claim(ClaimTypes.Name, nome),
                new Claim(ClaimTypes.Role, role)
            }),
            Expires = DateTime.UtcNow.AddMinutes(int.Parse(_configuration["Jwt:ExpirationInMinutes"]!)),
            Issuer = _configuration["Jwt:Issuer"],
            Audience = _configuration["Jwt:Audience"],
            SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
        };

        var token = tokenHandler.CreateToken(tokenDescriptor);
        return tokenHandler.WriteToken(token);
    }
}
