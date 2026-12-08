namespace Domain.Models;

public class CareSessionRecord
{
    public int Id { get; set; }
    public string ClientUserId { get; set; } = null!;
    public int EmployeeId { get; set; }
    public int? DependentId { get; set; }
    public string? DependentName { get; set; }
    public string? EmployeeName { get; set; }
    public string? EmployeeSpecialty { get; set; }
    public string? EmployeeImage { get; set; }
    public DateOnly BookingDate { get; set; }
    public string? BookingTime { get; set; }
    public int Hours { get; set; } = 1;
    public decimal PricePerHour { get; set; }
    public string Status { get; set; } = "pending";
    public bool FaceVerified { get; set; }
    public DateTime? FaceVerifiedAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
