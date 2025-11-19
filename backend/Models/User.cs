using System.ComponentModel.DataAnnotations;
using backend.Enums;

namespace backend.Models;

public static class UserRoles
{
    public const string Admin = "Admin";
    public const string User = "User";
}

public class User
{
    public Guid Id { get; set; }

    [Required]
    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    [MaxLength(256)]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string PasswordHash { get; set; } = string.Empty;

    [Required]
    public UserStatus Status { get; set; } = UserStatus.Pending;

    public string Role { get; set; } = UserRoles.User;

    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}
