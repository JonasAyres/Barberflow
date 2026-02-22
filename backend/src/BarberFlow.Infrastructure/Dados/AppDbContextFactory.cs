using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;

namespace BarberFlow.Infrastructure.Dados;

public class AppDbContextFactory : IDesignTimeDbContextFactory<AppDbContext>
{
    public AppDbContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<AppDbContext>();
        
        // Em tempo de design, usamos a connection string padrão de desenvolvimento local
        var connectionString = "Host=localhost;Port=5432;Database=barberflow_db;Username=barberflow_user;Password=<SUA_SENHA_AQUI>";
        
        optionsBuilder.UseNpgsql(connectionString, b => b.MigrationsAssembly("BarberFlow.Infrastructure"));

        return new AppDbContext(optionsBuilder.Options);
    }
}
