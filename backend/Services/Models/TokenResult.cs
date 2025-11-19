namespace backend.Services.Models;

public record TokenResult(string Token, DateTimeOffset ExpiresAt);
