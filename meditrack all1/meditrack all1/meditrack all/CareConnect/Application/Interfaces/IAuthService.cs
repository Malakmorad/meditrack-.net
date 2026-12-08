using Application.DTOs;
using Application.DTOs.Auth;

namespace Application.Interfaces
{
    public interface IAuthService
    {
        Task<AuthResponseDto> RegisterAsync(RegisterDto dto,string role);

        Task<AuthResponseDto> LoginAsync(LoginDto dto);
       // Task<bool> ChangePasswordAsync(ChangePasswordDto dto);
    }
}