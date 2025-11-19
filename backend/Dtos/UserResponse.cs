using backend.Enums;

namespace backend.Dtos;

public record UserResponse(Guid Id, string Name, string Email, UserStatus Status, string Role, DateTimeOffset CreatedAt);
