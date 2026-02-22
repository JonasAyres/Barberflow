using Microsoft.AspNetCore.Authorization;
using BarberFlow.Domain.Entidades;
using BarberFlow.Domain.Interfaces;
using BarberFlow.Application.DTOs;
using Microsoft.AspNetCore.Mvc;

namespace BarberFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ServicosController : ControllerBase
{
    private readonly IServicoRepositorio _repositorio;
    private readonly IUnitOfWork _unitOfWork;

    public ServicosController(IServicoRepositorio repositorio, IUnitOfWork unitOfWork)
    {
        _repositorio = repositorio;
        _unitOfWork = unitOfWork;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ServicoDto>>> ObterTodos()
    {
        var servicos = await _repositorio.ObterTodosAsync();
        var dtos = servicos.Select(s => new ServicoDto
        {
            Id = s.Id, Nome = s.Nome, Descricao = s.Descricao,
            Preco = s.Preco, DuracaoMinutos = s.DuracaoMinutos, Ativo = s.Ativo
        });
        return Ok(dtos);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ServicoDto>> ObterPorId(Guid id)
    {
        var servico = await _repositorio.ObterPorIdAsync(id);
        if (servico is null) return NotFound();
        return Ok(new ServicoDto
        {
            Id = servico.Id, Nome = servico.Nome, Descricao = servico.Descricao,
            Preco = servico.Preco, DuracaoMinutos = servico.DuracaoMinutos, Ativo = servico.Ativo
        });
    }

    [HttpPost]
    public async Task<ActionResult<ServicoDto>> Criar([FromBody] CriarServicoDto dto)
    {
        var servico = new Servico
        {
            Nome = dto.Nome, Descricao = dto.Descricao,
            Preco = dto.Preco, DuracaoMinutos = dto.DuracaoMinutos
        };
        await _repositorio.AdicionarAsync(servico);
        await _unitOfWork.SalvarAlteracoesAsync();

        return CreatedAtAction(nameof(ObterPorId), new { id = servico.Id }, new ServicoDto
        {
            Id = servico.Id, Nome = servico.Nome, Descricao = servico.Descricao,
            Preco = servico.Preco, DuracaoMinutos = servico.DuracaoMinutos, Ativo = servico.Ativo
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

