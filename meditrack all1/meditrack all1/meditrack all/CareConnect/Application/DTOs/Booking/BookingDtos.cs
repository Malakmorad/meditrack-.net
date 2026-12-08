namespace Application.DTOs.Booking;

public class CreateBookingDto
{
    public int EmployeeId { get; set; }
    public int? DependentId { get; set; }
    public string? DependentName { get; set; }
    public string? EmployeeName { get; set; }
    public string? EmployeeSpecialty { get; set; }
    public string? EmployeeImage { get; set; }
    public string BookingDate { get; set; } = null!;
    public string? BookingTime { get; set; }
    public int Hours { get; set; } = 1;
    public decimal PricePerHour { get; set; }
}

public class BookingResponseDto
{
    public int Id { get; set; }
    public int? DependentId { get; set; }
    public string? DependentName { get; set; }
    public int EmployeeId { get; set; }
    public string? EmployeeName { get; set; }
    public string? EmployeeSpecialty { get; set; }
    public string? EmployeeImage { get; set; }
    public string BookingDate { get; set; } = null!;
    public string? BookingTime { get; set; }
    public int Hours { get; set; }
    public decimal PricePerHour { get; set; }
    public string Status { get; set; } = null!;
    public bool FaceVerified { get; set; }
    public string CreatedAt { get; set; } = null!;
}

public class UpdateBookingStatusDto
{
    public string Status { get; set; } = null!;
}

public class ConfirmSessionDto
{
    public bool FaceVerified { get; set; }
}
