using BarberFlow.Domain.Entidades;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BarberFlow.Infrastructure.Dados.Configuracoes;

public class ServicoConfiguracao : IEntityTypeConfiguration<Servico>
{
    public void Configure(EntityTypeBuilder<Servico> builder)
    {
        builder.ToTable("servicos");
        builder.HasKey(s => s.Id);
        builder.Property(s => s.Nome).HasMaxLength(200).IsRequired();
        builder.Property(s => s.Descricao).HasMaxLength(500);
        builder.Property(s => s.Preco).HasColumnType("decimal(10,2)").IsRequired();
        builder.Property(s => s.DuracaoMinutos).IsRequired();
    }
}
