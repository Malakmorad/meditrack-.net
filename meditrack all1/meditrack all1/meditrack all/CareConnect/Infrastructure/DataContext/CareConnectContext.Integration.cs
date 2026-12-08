using Domain.Models;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.DataContext;

public partial class CareConnectContext
{
    partial void OnModelCreatingPartial(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<ClientDependentRecord>(entity =>
        {
            entity.ToTable("ClientDependentRecords");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.ClientUserId).HasMaxLength(450);
            entity.Property(e => e.Name).HasMaxLength(100);
            entity.Property(e => e.Relation).HasMaxLength(50);
            entity.Property(e => e.Gender).HasMaxLength(20);
        });

        modelBuilder.Entity<CareSessionRecord>(entity =>
        {
            entity.ToTable("CareSessionRecords");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.ClientUserId).HasMaxLength(450);
            entity.Property(e => e.DependentName).HasMaxLength(100);
            entity.Property(e => e.EmployeeName).HasMaxLength(200);
            entity.Property(e => e.EmployeeSpecialty).HasMaxLength(100);
            entity.Property(e => e.BookingTime).HasMaxLength(20);
            entity.Property(e => e.Status).HasMaxLength(50);
            entity.Property(e => e.PricePerHour).HasColumnType("decimal(10, 2)");
        });

        modelBuilder.Entity<Employee>(entity =>
        {
            entity.Property(e => e.FaceEmbedding).HasColumnType("nvarchar(max)");
        });
    }
}
