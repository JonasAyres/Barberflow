using BarberFlow.Application.Interfaces;
using BarberFlow.Domain.Interfaces;
using BarberFlow.Infrastructure.Dados;
using BarberFlow.Infrastructure.Repositorios;
using BarberFlow.Infrastructure.Servicos;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using StackExchange.Redis;

namespace BarberFlow.Infrastructure;

/// <summary>
/// Extensão para registrar os serviços da camada Infrastructure no DI container.
/// </summary>
public static class InfrastructureDependencyInjection
{
    public static IServiceCollection AdicionarInfraestrutura(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        // PostgreSQL
        services.AddDbContext<AppDbContext>(options =>
            options.UseNpgsql(
                configuration.GetConnectionString("DefaultConnection"),
                b => b.MigrationsAssembly(typeof(AppDbContext).Assembly.FullName)));

        // Redis
        var redisConnection = configuration.GetConnectionString("Redis") ?? "localhost:6379";
        services.AddSingleton<IConnectionMultiplexer>(
            ConnectionMultiplexer.Connect(redisConnection));

        // Repositórios
        services.AddScoped(typeof(IRepositorioBase<>), typeof(RepositorioBase<>));
        services.AddScoped<IProfissionalRepositorio, ProfissionalRepositorio>();
        services.AddScoped<IClienteRepositorio, ClienteRepositorio>();
        services.AddScoped<IServicoRepositorio, ServicoRepositorio>();
        services.AddScoped<IAgendamentoRepositorio, AgendamentoRepositorio>();
        services.AddScoped<IProdutoRepositorio, ProdutoRepositorio>();

        // Unit of Work
        services.AddScoped<IUnitOfWork, UnitOfWork>();

        // Serviços
        services.AddSingleton<IDistributedLockService, RedisLockService>();
        services.AddHttpClient<IIAApiService, IAApiService>();
        services.AddScoped<IAuthService, AuthService>();

        return services;
    }
}
