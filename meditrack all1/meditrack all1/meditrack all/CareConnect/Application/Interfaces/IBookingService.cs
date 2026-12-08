using Application.DTOs.Booking;

namespace Application.Interfaces;

public interface IBookingService
{
    Task<List<BookingResponseDto>> GetClientBookingsAsync(string clientUserId);
    Task<List<BookingResponseDto>> GetEmployeeBookingsAsync(int employeeId);
    Task<BookingResponseDto?> CreateBookingAsync(string clientUserId, CreateBookingDto dto);
    Task<bool> UpdateStatusAsync(int bookingId, string status, int? employeeId = null);
    Task<bool> ConfirmSessionAsync(int bookingId, int employeeId, bool faceVerified);
}

public interface IDependentService
{
    Task<List<DependentDto>> GetDependentsAsync(string clientUserId);
    Task<DependentDto?> CreateDependentAsync(string clientUserId, CreateDependentDto dto);
    Task<bool> DeleteDependentAsync(string clientUserId, int dependentId);
}
