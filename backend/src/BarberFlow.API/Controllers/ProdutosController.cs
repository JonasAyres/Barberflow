using BarberFlow.Domain.Entidades;
using BarberFlow.Domain.Interfaces;
using BarberFlow.Application.DTOs;
using Microsoft.AspNetCore.Mvc;

namespace BarberFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProdutosController : ControllerBase
{
    private readonly IProdutoRepositorio _repositorio;
    private readonly IUnitOfWork _unitOfWork;

    public ProdutosController(IProdutoRepositorio repositorio, IUnitOfWork unitOfWork)
    {
        _repositorio = repositorio;
        _unitOfWork = unitOfWork;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ProdutoDto>>> ObterTodos()
    {
        var produtos = await _repositorio.ObterTodosAsync();
        var dtos = produtos.Select(p => new ProdutoDto
        {
            Id = p.Id, Nome = p.Nome, Descricao = p.Descricao,
            QtdEstoque = p.QtdEstoque, PrecoVenda = p.PrecoVenda, Ativo = p.Ativo
        });
        return Ok(dtos);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ProdutoDto>> ObterPorId(Guid id)
    {
        var produto = await _repositorio.ObterPorIdAsync(id);
        if (produto is null) return NotFound();
        return Ok(new ProdutoDto
        {
            Id = produto.Id, Nome = produto.Nome, Descricao = produto.Descricao,
            QtdEstoque = produto.QtdEstoque, PrecoVenda = produto.PrecoVenda, Ativo = produto.Ativo
        });
    }

    [HttpPost]
    public async Task<ActionResult<ProdutoDto>> Criar([FromBody] CriarProdutoDto dto)
    {
        var produto = new Produto
        {
            Nome = dto.Nome, Descricao = dto.Descricao,
            QtdEstoque = dto.QtdEstoque, PrecoVenda = dto.PrecoVenda, PrecoCusto = dto.PrecoCusto
        };
        await _repositorio.AdicionarAsync(produto);
        await _unitOfWork.SalvarAlteracoesAsync();

        return CreatedAtAction(nameof(ObterPorId), new { id = produto.Id }, new ProdutoDto
        {
            Id = produto.Id, Nome = produto.Nome, Descricao = produto.Descricao,
            QtdEstoque = produto.QtdEstoque, PrecoVenda = produto.PrecoVenda, Ativo = produto.Ativo
        });
    }

    [HttpGet("estoque-baixo")]
    public async Task<ActionResult<IEnumerable<ProdutoDto>>> ObterEstoqueBaixo([FromQuery] int limite = 5)
    {
        var produtos = await _repositorio.ObterComEstoqueBaixoAsync(limite);
        var dtos = produtos.Select(p => new ProdutoDto
        {
            Id = p.Id, Nome = p.Nome, Descricao = p.Descricao,
            QtdEstoque = p.QtdEstoque, PrecoVenda = p.PrecoVenda, Ativo = p.Ativo
        });
        return Ok(dtos);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Remover(Guid id)
    {
        await _repositorio.RemoverAsync(id);
        await _unitOfWork.SalvarAlteracoesAsync();
        return NoContent();
    }
}
