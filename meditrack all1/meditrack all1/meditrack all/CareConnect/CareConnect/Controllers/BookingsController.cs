using Application.DTOs.Booking;
using Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace CareConnect.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BookingsController : ControllerBase
{
    private readonly IBookingService _bookingService;

    public BookingsController(IBookingService bookingService)
    {
        _bookingService = bookingService;
    }

    [HttpGet("my")]
    public async Task<IActionResult> GetMyBookings()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();
        return Ok(await _bookingService.GetClientBookingsAsync(userId));
    }

    [HttpGet("employee")]
    public async Task<IActionResult> GetEmployeeBookings([FromQuery] int employeeId)
    {
        return Ok(await _bookingService.GetEmployeeBookingsAsync(employeeId));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateBookingDto dto)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();

        var result = await _bookingService.CreateBookingAsync(userId, dto);
        if (result == null) return BadRequest("Invalid booking data");
        return Ok(result);
    }

    [HttpPut("{id}/status")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateBookingStatusDto dto, [FromQuery] int? employeeId)
    {
        var ok = await _bookingService.UpdateStatusAsync(id, dto.Status, employeeId);
        if (!ok) return NotFound();
        return Ok(new { success = true });
    }

    [HttpPost("{id}/confirm-session")]
    public async Task<IActionResult> ConfirmSession(int id, [FromBody] ConfirmSessionDto dto, [FromQuery] int employeeId)
    {
        if (!dto.FaceVerified) return BadRequest("Face verification required");
        var ok = await _bookingService.ConfirmSessionAsync(id, employeeId, dto.FaceVerified);
        if (!ok) return BadRequest("Cannot confirm session");
        return Ok(new { success = true, status = "in_progress" });
    }
}
