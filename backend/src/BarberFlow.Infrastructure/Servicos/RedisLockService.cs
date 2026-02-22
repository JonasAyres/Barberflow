using BarberFlow.Application.Interfaces;
using StackExchange.Redis;

namespace BarberFlow.Infrastructure.Servicos;

/// <summary>
/// Implementação do lock distribuído usando Redis SET NX com expiração.
/// </summary>
public class RedisLockService : IDistributedLockService
{
    private readonly IConnectionMultiplexer _redis;

    public RedisLockService(IConnectionMultiplexer redis)
    {
        _redis = redis;
    }

    public async Task<bool> TentarAdquirirLockAsync(string chave, TimeSpan duracao)
    {
        var db = _redis.GetDatabase();
        // SET NX: apenas define se a chave não existir
        return await db.StringSetAsync($"lock:{chave}", "locked", duracao, When.NotExists);
    }

    public async Task LiberarLockAsync(string chave)
    {
        var db = _redis.GetDatabase();
        await db.KeyDeleteAsync($"lock:{chave}");
    }
}
