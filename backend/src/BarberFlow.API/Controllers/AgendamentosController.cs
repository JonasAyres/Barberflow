using Microsoft.AspNetCore.Authorization;
using BarberFlow.Application.Interfaces;
using BarberFlow.Domain.Entidades;
using BarberFlow.Domain.Enums;
using BarberFlow.Domain.Interfaces;
using BarberFlow.Application.DTOs;
using Microsoft.AspNetCore.Mvc;

using System.Security.Claims;

namespace BarberFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AgendamentosController : ControllerBase
{
    private readonly IAgendamentoRepositorio _repositorio;
    private readonly IServicoRepositorio _servicoRepo;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IDistributedLockService _lockService;
    private readonly IIAApiService _iaApiService;

    public AgendamentosController(
        IAgendamentoRepositorio repositorio,
        IServicoRepositorio servicoRepo,
        IUnitOfWork unitOfWork,
        IDistributedLockService lockService,
        IIAApiService iaApiService)
    {
        _repositorio = repositorio;
        _servicoRepo = servicoRepo;
        _unitOfWork = unitOfWork;
        _lockService = lockService;
        _iaApiService = iaApiService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<AgendamentoDto>>> ObterTodos()
    {
        var agendamentos = await _repositorio.ObterTodosAsync();
        var dtos = agendamentos.Select(MapearParaDto);
        return Ok(dtos);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<AgendamentoDto>> ObterPorId(Guid id)
    {
        var agendamento = await _repositorio.ObterPorIdAsync(id);
        if (agendamento is null) return NotFound();
        return Ok(MapearParaDto(agendamento));
    }

    [HttpGet("profissional/{profissionalId:guid}")]
    public async Task<ActionResult<IEnumerable<AgendamentoDto>>> ObterPorProfissional(
        Guid profissionalId, [FromQuery] DateTime data)
    {
        var agendamentos = await _repositorio.ObterPorProfissionalAsync(profissionalId, data);
        return Ok(agendamentos.Select(MapearParaDto));
    }

    [HttpPost]
    public async Task<ActionResult<AgendamentoDto>> Criar([FromBody] CriarAgendamentoDto dto)
    {
        var dataHoraUtc = dto.DataHora.Kind == DateTimeKind.Utc ? dto.DataHora : dto.DataHora.ToUniversalTime();
        var servico = await _servicoRepo.ObterPorIdAsync(dto.ServicoId);
        if (servico is null) return BadRequest("Serviço não encontrado.");

        // Redis Lock: impede agendamentos concorrentes para o mesmo profissional/horário
        var chaveLock = $"profissional:{dto.ProfissionalId}:horario:{dto.DataHora:yyyyMMddHHmm}";
        var lockAdquirido = await _lockService.TentarAdquirirLockAsync(chaveLock, TimeSpan.FromSeconds(10));

        if (!lockAdquirido)
            return Conflict("Outro agendamento está sendo processado para este horário. Tente novamente.");

        try
        {
            // Verificação de conflito no banco
            var dataHoraFim = dataHoraUtc.AddMinutes(servico.DuracaoMinutos);
            var temConflito = await _repositorio.ExisteConflitoAsync(dto.ProfissionalId, dataHoraUtc, dataHoraFim);
            if (temConflito)
                return Conflict("Já existe um agendamento neste horário para este profissional.");

            // Calcular histórico simples (se não disponível, assume 0 para fins didáticos/teste)
            var agendamentosPassados = (await _repositorio.ObterPorClienteAsync(dto.ClienteId)).Count();

            // Chamar Serviço de IA para prever risco de cancelamento
            // Simulando os Ids dos profissionais para features (1, 2, 3, 4) já que usamos GUID no banco real
            int profissionalIdInt = Math.Abs(dto.ProfissionalId.GetHashCode()) % 4 + 1;
            int servicoIdInt = Math.Abs(dto.ServicoId.GetHashCode()) % 5 + 1;
            int diaSemana = (int)dataHoraUtc.DayOfWeek;
            int horaDia = dataHoraUtc.Hour;

            var risco = await _iaApiService.CalcularRiscoCancelamentoAsync(
                profissionalIdInt, servicoIdInt, diaSemana, horaDia, agendamentosPassados);

            var agendamento = new Agendamento
            {
                ClienteId = dto.ClienteId,
                ProfissionalId = dto.ProfissionalId,
                ServicoId = dto.ServicoId,
                DataHora = dataHoraUtc,
                Observacoes = dto.Observacoes,
                PrecoFinal = servico.Preco,
                RiscoCancelamento = risco
            };

            await _repositorio.AdicionarAsync(agendamento);
            await _unitOfWork.SalvarAlteracoesAsync();

            return CreatedAtAction(nameof(ObterPorId), new { id = agendamento.Id }, MapearParaDto(agendamento));
        }
        finally
        {
            await _lockService.LiberarLockAsync(chaveLock);
        }
    }

    [HttpPatch("{id:guid}/status")]
    public async Task<IActionResult> AtualizarStatus(Guid id, [FromBody] StatusAgendamento novoStatus)
    {
        var agendamento = await _repositorio.ObterPorIdAsync(id);
        if (agendamento is null) return NotFound();

        agendamento.Status = novoStatus;
        await _repositorio.AtualizarAsync(agendamento);
        await _unitOfWork.SalvarAlteracoesAsync();

        return NoContent();
    }

    private static AgendamentoDto MapearParaDto(Agendamento a) => new()
    {
        Id = a.Id, ClienteId = a.ClienteId,
        ClienteNome = a.Cliente?.Nome ?? string.Empty,
        ProfissionalId = a.ProfissionalId,
        ProfissionalNome = a.Profissional?.Nome ?? string.Empty,
        ServicoId = a.ServicoId,
        ServicoNome = a.Servico?.Nome ?? string.Empty,
        DataHora = a.DataHora, Status = a.Status,
        Observacoes = a.Observacoes, PrecoFinal = a.PrecoFinal,
        RiscoCancelamento = a.RiscoCancelamento
    };
}

