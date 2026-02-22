using BarberFlow.Domain.Entidades;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BarberFlow.Infrastructure.Dados.Configuracoes;

public class ProfissionalConfiguracao : IEntityTypeConfiguration<Profissional>
{
    public void Configure(EntityTypeBuilder<Profissional> builder)
    {
        builder.ToTable("profissionais");
        builder.HasKey(p => p.Id);
        builder.Property(p => p.Nome).HasMaxLength(200).IsRequired();
        builder.Property(p => p.Especialidade).HasMaxLength(100);
        builder.Property(p => p.Telefone).HasMaxLength(20);
        builder.Property(p => p.Email).HasMaxLength(200);
        builder.Property(p => p.SenhaHash).HasMaxLength(255);
        builder.Property(p => p.Comissao).HasColumnType("decimal(5,2)");
    }
}
