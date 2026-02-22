using Microsoft.AspNetCore.Authorization;
using BarberFlow.Domain.Entidades;
using BarberFlow.Domain.Interfaces;
using BarberFlow.Application.DTOs;
using Microsoft.AspNetCore.Mvc;

namespace BarberFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProfissionaisController : ControllerBase
{
    private readonly IProfissionalRepositorio _repositorio;
    private readonly IUnitOfWork _unitOfWork;

    public ProfissionaisController(IProfissionalRepositorio repositorio, IUnitOfWork unitOfWork)
    {
        _repositorio = repositorio;
        _unitOfWork = unitOfWork;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ProfissionalDto>>> ObterTodos()
    {
        var profissionais = await _repositorio.ObterTodosAsync();
        var dtos = profissionais.Select(p => new ProfissionalDto
        {
            Id = p.Id, Nome = p.Nome, Especialidade = p.Especialidade,
            Telefone = p.Telefone, Email = p.Email, Comissao = p.Comissao, Ativo = p.Ativo
        });
        return Ok(dtos);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ProfissionalDto>> ObterPorId(Guid id)
    {
        var profissional = await _repositorio.ObterPorIdAsync(id);
        if (profissional is null) return NotFound();
        return Ok(new ProfissionalDto
        {
            Id = profissional.Id, Nome = profissional.Nome, Especialidade = profissional.Especialidade,
            Telefone = profissional.Telefone, Email = profissional.Email,
            Comissao = profissional.Comissao, Ativo = profissional.Ativo
        });
    }

    [HttpPost]
    public async Task<ActionResult<ProfissionalDto>> Criar([FromBody] CriarProfissionalDto dto)
    {
        var profissional = new Profissional
        {
            Nome = dto.Nome, Especialidade = dto.Especialidade,
            Telefone = dto.Telefone, Email = dto.Email, Comissao = dto.Comissao
        };
        await _repositorio.AdicionarAsync(profissional);
        await _unitOfWork.SalvarAlteracoesAsync();

        return CreatedAtAction(nameof(ObterPorId), new { id = profissional.Id }, new ProfissionalDto
        {
            Id = profissional.Id, Nome = profissional.Nome, Especialidade = profissional.Especialidade,
            Telefone = profissional.Telefone, Email = profissional.Email,
            Comissao = profissional.Comissao, Ativo = profissional.Ativo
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

