using backend.Enums;
using backend.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace backend.Data;

public class DataSeeder
{
    private readonly AppDbContext _dbContext;
    private readonly IPasswordHasher<User> _passwordHasher;
    private readonly IConfiguration _configuration;
    private readonly ILogger<DataSeeder> _logger;

    public DataSeeder(AppDbContext dbContext, IPasswordHasher<User> passwordHasher, IConfiguration configuration, ILogger<DataSeeder> logger)
    {
        _dbContext = dbContext;
        _passwordHasher = passwordHasher;
        _configuration = configuration;
        _logger = logger;
    }

    public async Task SeedAdminAsync(CancellationToken cancellationToken = default)
    {
        var adminEmail = _configuration["ADMIN_SEED_EMAIL"]
            ?? _configuration["AdminSeed:Email"];
        var adminPassword = _configuration["ADMIN_SEED_PASSWORD"]
            ?? _configuration["AdminSeed:Password"];

        if (string.IsNullOrWhiteSpace(adminEmail) || string.IsNullOrWhiteSpace(adminPassword))
        {
            _logger.LogWarning("Admin seed variables not provided. Skipping admin creation.");
            return;
        }

        var normalizedEmail = adminEmail.Trim().ToLowerInvariant();

        var existingAdmin = await _dbContext.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Email == normalizedEmail, cancellationToken);

        if (existingAdmin != null)
        {
            _logger.LogInformation("Admin user {Email} already exists.", normalizedEmail);
            return;
        }

        var admin = new User
        {
            Id = Guid.NewGuid(),
            Name = "Seed Admin",
            Email = normalizedEmail,
            Status = UserStatus.Approved,
            Role = UserRoles.Admin,
            CreatedAt = DateTimeOffset.UtcNow
        };

        admin.PasswordHash = _passwordHasher.HashPassword(admin, adminPassword);

        await _dbContext.Users.AddAsync(admin, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Seeded admin user {Email}", normalizedEmail);
    }
}
