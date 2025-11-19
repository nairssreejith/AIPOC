namespace backend.Dtos;

public record LoginResponse(string Token, DateTimeOffset ExpiresAt, UserResponse User);
