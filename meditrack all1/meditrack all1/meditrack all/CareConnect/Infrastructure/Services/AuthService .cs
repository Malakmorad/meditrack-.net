using Application.DTOs.Auth;
using Application.Interfaces;
using Infrastructure.Identity;
using Infrastructure.DataContext;
using Infrastructure.Services;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
namespace Infrastructure.Services
{
    public class AuthService : IAuthService
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly RoleManager<IdentityRole> _roleManager;
    private readonly JwtService _jwtService;
    private readonly CareConnectContext _context;

    public AuthService(
        UserManager<ApplicationUser> userManager,
        JwtService jwtService,
        RoleManager<IdentityRole> roleManager,
        CareConnectContext context)
    {
        _userManager = userManager;
        _jwtService = jwtService;
        _roleManager = roleManager;
        _context = context;
    }

    public async Task<AuthResponseDto> RegisterAsync(RegisterDto dto, string role)
    {
#pragma warning disable CS8601 // Possible null reference assignment.
      var user = new ApplicationUser
        {
            UserName = dto.Email,
            Email = dto.Email,
            FullName = dto.FullName,
        };
#pragma warning restore CS8601 // Possible null reference assignment.

#pragma warning disable CS8604 // Possible null reference argument.
      var result = await _userManager.CreateAsync(user, dto.Password);
#pragma warning restore CS8604 // Possible null reference argument.

      if (!result.Succeeded)
        {
            var errors = string.Join(", ", result.Errors.Select(e => e.Description));
            throw new Exception(errors);
        }

#pragma warning disable CS8604 // Possible null reference argument.
      if (!await _roleManager.RoleExistsAsync(role))
#pragma warning restore CS8604 // Possible null reference argument.
            throw new Exception("Role does not exist");

        await _userManager.AddToRoleAsync(user, role);

        var token = _jwtService.CreateToken(user);
        int? employeeId = null;
        if (role == "Employee")
        {
            employeeId = await _context.Employees
                .Where(e => e.UserId == user.Id)
                .Select(e => (int?)e.Id)
                .FirstOrDefaultAsync();
        }

        return new AuthResponseDto
        {
            Email = user.Email,
            Token = token,
            Role = role,
            EmployeeId = employeeId
        };
    }

    public async Task<AuthResponseDto> LoginAsync(LoginDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Email) || string.IsNullOrWhiteSpace(dto.Password))
            throw new UnauthorizedAccessException("Invalid credentials");

        var user = await _userManager.FindByNameAsync(dto.Email.Trim());

        if (user == null || !await _userManager.CheckPasswordAsync(user, dto.Password))
            throw new UnauthorizedAccessException("Invalid credentials");

        var token = _jwtService.CreateToken(user);
        var roles = await _userManager.GetRolesAsync(user);
        var role = roles.FirstOrDefault() ?? "Client";

        int? employeeId = null;
        if (role == "Employee")
        {
            employeeId = await _context.Employees
                .Where(e => e.UserId == user.Id)
                .Select(e => (int?)e.Id)
                .FirstOrDefaultAsync();
        }

        return new AuthResponseDto
        {
            Email = user.Email,
             FullName = user.FullName, 
            Token = token,
            Role = role,
            EmployeeId = employeeId
        };
    }
}
}