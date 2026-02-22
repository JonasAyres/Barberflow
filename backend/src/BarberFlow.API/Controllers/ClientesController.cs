using Microsoft.AspNetCore.Authorization;
using BarberFlow.Domain.Entidades;
using BarberFlow.Domain.Interfaces;
using BarberFlow.Application.DTOs;
using Microsoft.AspNetCore.Mvc;

namespace BarberFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ClientesController : ControllerBase
{
    private readonly IClienteRepositorio _repositorio;
    private readonly IUnitOfWork _unitOfWork;

    public ClientesController(IClienteRepositorio repositorio, IUnitOfWork unitOfWork)
    {
        _repositorio = repositorio;
        _unitOfWork = unitOfWork;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ClienteDto>>> ObterTodos()
    {
        var clientes = await _repositorio.ObterTodosAsync();
        var dtos = clientes.Select(c => new ClienteDto
        {
            Id = c.Id, Nome = c.Nome, Telefone = c.Telefone,
            Email = c.Email, ScoreFidelidade = c.ScoreFidelidade
        });
        return Ok(dtos);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ClienteDto>> ObterPorId(Guid id)
    {
        var cliente = await _repositorio.ObterPorIdAsync(id);
        if (cliente is null) return NotFound();
        return Ok(new ClienteDto
        {
            Id = cliente.Id, Nome = cliente.Nome, Telefone = cliente.Telefone,
            Email = cliente.Email, ScoreFidelidade = cliente.ScoreFidelidade
        });
    }

    [HttpPost]
    public async Task<ActionResult<ClienteDto>> Criar([FromBody] CriarClienteDto dto)
    {
        var cliente = new Cliente
        {
            Nome = dto.Nome, Telefone = dto.Telefone, Email = dto.Email
        };
        await _repositorio.AdicionarAsync(cliente);
        await _unitOfWork.SalvarAlteracoesAsync();

        return CreatedAtAction(nameof(ObterPorId), new { id = cliente.Id }, new ClienteDto
        {
            Id = cliente.Id, Nome = cliente.Nome, Telefone = cliente.Telefone,
            Email = cliente.Email, ScoreFidelidade = cliente.ScoreFidelidade
        });
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Remover(Guid id)
    {
        await _repositorio.RemoverAsync(id);
        await _unitOfWork.SalvarAlteracoesAsync();
        return NoContent();
    }
}

