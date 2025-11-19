using backend.Data;
using backend.Dtos;
using backend.Enums;
using backend.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = UserRoles.Admin)]
public class AdminController : ControllerBase
{
    private readonly AppDbContext _dbContext;

    public AdminController(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    [HttpGet("pending")]
    [ProducesResponseType(typeof(IEnumerable<UserResponse>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetPendingUsers(CancellationToken cancellationToken = default)
    {
        var users = await _dbContext.Users
            .Where(u => u.Status == UserStatus.Pending)
            .OrderBy(u => u.CreatedAt)
            .Select(u => new UserResponse(u.Id, u.Name, u.Email, u.Status, u.Role, u.CreatedAt))
            .ToListAsync(cancellationToken);

        return Ok(users);
    }

    [HttpPost("approve/{id:guid}")]
    [ProducesResponseType(typeof(UserResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> ApproveUser(Guid id, CancellationToken cancellationToken = default)
    {
        var user = await _dbContext.Users.FirstOrDefaultAsync(u => u.Id == id, cancellationToken);
        if (user is null)
        {
            return NotFound(new { message = "User not found." });
        }

        if (user.Status != UserStatus.Pending)
        {
            return Conflict(new { message = "Only pending users can be approved." });
        }

        user.Status = UserStatus.Approved;
        await _dbContext.SaveChangesAsync(cancellationToken);

        return Ok(new UserResponse(user.Id, user.Name, user.Email, user.Status, user.Role, user.CreatedAt));
    }

    [HttpPost("reject/{id:guid}")]
    [ProducesResponseType(typeof(UserResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> RejectUser(Guid id, CancellationToken cancellationToken = default)
    {
        var user = await _dbContext.Users.FirstOrDefaultAsync(u => u.Id == id, cancellationToken);
        if (user is null)
        {
            return NotFound(new { message = "User not found." });
        }

        if (user.Status != UserStatus.Pending)
        {
            return Conflict(new { message = "Only pending users can be rejected." });
        }

        user.Status = UserStatus.Rejected;
        await _dbContext.SaveChangesAsync(cancellationToken);

        return Ok(new UserResponse(user.Id, user.Name, user.Email, user.Status, user.Role, user.CreatedAt));
    }
}
