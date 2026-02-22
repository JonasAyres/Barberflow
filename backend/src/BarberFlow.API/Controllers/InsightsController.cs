using Microsoft.AspNetCore.Authorization;
using BarberFlow.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace BarberFlow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class InsightsController : ControllerBase
{
    private readonly IIAApiService _iaApiService;

    public InsightsController(IIAApiService iaApiService)
    {
        _iaApiService = iaApiService;
    }

    [HttpGet("previsao-semanal")]
    public async Task<ActionResult<IEnumerable<PrevisaoDiaDto>>> ObterPrevisaoSemanal()
    {
        var previsoes = new List<PrevisaoDiaDto>();
        var hoje = DateTime.Today;

        // Gerar previsão para os próximos 7 dias
        for (int i = 0; i < 7; i++)
        {
            var dataPrevista = hoje.AddDays(i);
            int diaSemana = (int)dataPrevista.DayOfWeek;
            bool isWeekend = diaSemana == 0 || diaSemana == 6; // Domingo=0, Sábado=6

            var qtdAgendamentos = await _iaApiService.PreverDemandaDiariaAsync(diaSemana, isWeekend);

            previsoes.Add(new PrevisaoDiaDto
            {
                Data = dataPrevista,
                DiaDaSemana = dataPrevista.ToString("dddd", new System.Globalization.CultureInfo("pt-BR")),
                AgendamentosPrevistos = qtdAgendamentos
            });
        }

        return Ok(previsoes);
    }
}

public class PrevisaoDiaDto
{
    public DateTime Data { get; set; }
    public string DiaDaSemana { get; set; } = string.Empty;
    public int AgendamentosPrevistos { get; set; }
}

