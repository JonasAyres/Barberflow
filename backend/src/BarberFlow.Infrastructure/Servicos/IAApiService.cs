using System.Net.Http.Json;
using BarberFlow.Application.Interfaces;
using Microsoft.Extensions.Configuration;

namespace BarberFlow.Infrastructure.Servicos;

public class IAApiService : IIAApiService
{
    private readonly HttpClient _httpClient;
    private readonly string _baseUrl;

    public IAApiService(HttpClient httpClient, IConfiguration configuration)
    {
        _httpClient = httpClient;
        _baseUrl = configuration["IA_SERVICE_URL"] ?? "http://localhost:8000";
    }

    public async Task<decimal> CalcularRiscoCancelamentoAsync(int profissionalId, int servicoId, int diaSemana, int horaDia, int agendamentosPassados)
    {
        try
        {
            var request = new
            {
                profissional_id = profissionalId,
                servico_id = servicoId,
                dia_semana = diaSemana,
                hora_dia = horaDia,
                agendamentos_passados = agendamentosPassados
            };

            var response = await _httpClient.PostAsJsonAsync($"{_baseUrl}/api/ia/risco-cancelamento", request);
            
            if (!response.IsSuccessStatusCode)
                return 0m; // Fallback se a IA falhar
                
            var result = await response.Content.ReadFromJsonAsync<RiscoCancelamentoResponse>();
            return (decimal)(result?.risco_probabilidade ?? 0);
        }
        catch
        {
            return 0m; // Em caso de falha de conexão, não bloqueia o agendamento
        }
    }

    public async Task<int> PreverDemandaDiariaAsync(int diaSemana, bool isWeekend)
    {
        try
        {
            var request = new
            {
                dia_semana = diaSemana,
                is_weekend = isWeekend ? 1 : 0
            };

            var response = await _httpClient.PostAsJsonAsync($"{_baseUrl}/api/ia/previsao-demanda", request);
            
            if (!response.IsSuccessStatusCode)
                return 0;
                
            var result = await response.Content.ReadFromJsonAsync<PrevisaoDemandaResponse>();
            return result?.previsao_agendamentos ?? 0;
        }
        catch
        {
            return 0;
        }
    }

    private class RiscoCancelamentoResponse
    {
        public double risco_probabilidade { get; set; }
    }

    private class PrevisaoDemandaResponse
    {
        public int previsao_agendamentos { get; set; }
    }
}
