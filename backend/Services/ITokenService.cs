using backend.Models;
using backend.Services.Models;

namespace backend.Services;

public interface ITokenService
{
    TokenResult CreateToken(User user);
}
