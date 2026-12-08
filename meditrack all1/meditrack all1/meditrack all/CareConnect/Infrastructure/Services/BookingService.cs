using Application.DTOs.Booking;
using Application.Interfaces;
using Domain.Models;
using Infrastructure.DataContext;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services;

public class BookingService : IBookingService
{
    private readonly CareConnectContext _context;

    public BookingService(CareConnectContext context)
    {
        _context = context;
    }

    public async Task<List<BookingResponseDto>> GetClientBookingsAsync(string clientUserId)
    {
        var rows = await _context.CareSessionRecords
            .Where(x => x.ClientUserId == clientUserId)
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync();
        return rows.Select(MapEntity).ToList();
    }

    public async Task<List<BookingResponseDto>> GetEmployeeBookingsAsync(int employeeId)
    {
        var rows = await _context.CareSessionRecords
            .Where(x => x.EmployeeId == employeeId)
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync();
        return rows.Select(MapEntity).ToList();
    }

    public async Task<BookingResponseDto?> CreateBookingAsync(string clientUserId, CreateBookingDto dto)
    {
        if (!DateOnly.TryParse(dto.BookingDate, out var bookingDate))
            return null;

        var entity = new CareSessionRecord
        {
            ClientUserId = clientUserId,
            EmployeeId = dto.EmployeeId,
            DependentId = dto.DependentId,
            DependentName = dto.DependentName,
            EmployeeName = dto.EmployeeName,
            EmployeeSpecialty = dto.EmployeeSpecialty,
            EmployeeImage = dto.EmployeeImage,
            BookingDate = bookingDate,
            BookingTime = dto.BookingTime,
            Hours = dto.Hours,
            PricePerHour = dto.PricePerHour,
            Status = "pending",
            CreatedAt = DateTime.UtcNow
        };

        _context.CareSessionRecords.Add(entity);
        await _context.SaveChangesAsync();
        return MapEntity(entity);
    }

    public async Task<bool> UpdateStatusAsync(int bookingId, string status, int? employeeId = null)
    {
        var booking = await _context.CareSessionRecords.FirstOrDefaultAsync(x => x.Id == bookingId);
        if (booking == null) return false;
        if (employeeId.HasValue && booking.EmployeeId != employeeId.Value) return false;

        booking.Status = status;
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> ConfirmSessionAsync(int bookingId, int employeeId, bool faceVerified)
    {
        var booking = await _context.CareSessionRecords.FirstOrDefaultAsync(x => x.Id == bookingId);
        if (booking == null || booking.EmployeeId != employeeId) return false;
        if (booking.Status != "accepted") return false;

        booking.FaceVerified = faceVerified;
        booking.FaceVerifiedAt = faceVerified ? DateTime.UtcNow : null;
        if (faceVerified) booking.Status = "in_progress";
        await _context.SaveChangesAsync();
        return true;
    }

    private static BookingResponseDto MapEntity(CareSessionRecord x) => new()
    {
        Id = x.Id,
        DependentId = x.DependentId,
        DependentName = x.DependentName,
        EmployeeId = x.EmployeeId,
        EmployeeName = x.EmployeeName,
        EmployeeSpecialty = x.EmployeeSpecialty,
        EmployeeImage = x.EmployeeImage,
        BookingDate = x.BookingDate.ToString("yyyy-MM-dd"),
        BookingTime = x.BookingTime,
        Hours = x.Hours,
        PricePerHour = x.PricePerHour,
        Status = x.Status,
        FaceVerified = x.FaceVerified,
        CreatedAt = x.CreatedAt.ToString("yyyy-MM-dd")
    };

}
