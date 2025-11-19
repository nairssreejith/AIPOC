using backend.Enums;
using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(u => u.Id);
            entity.Property(u => u.Email)
                .HasMaxLength(256)
                .IsRequired();
            entity.HasIndex(u => u.Email)
                .IsUnique();
            entity.Property(u => u.Name)
                .HasMaxLength(200)
                .IsRequired();
            entity.Property(u => u.Role)
                .HasMaxLength(50)
                .IsRequired();
            entity.Property(u => u.Status)
                .HasConversion<string>()
                .HasMaxLength(20)
                .IsRequired();
            entity.Property(u => u.CreatedAt)
                .HasDefaultValueSql("SYSUTCDATETIME()");
        });
    }
}
