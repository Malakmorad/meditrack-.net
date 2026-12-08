using System;
using System.Collections.Generic;

namespace Domain.Models;

public partial class Employee
{
    public int Id { get; set; }

    public string? UserId { get; set; }

    public int? EmpAppId { get; set; }

    public string? FullName { get; set; }

    public string? Email { get; set; }

    public string? PhoneNumber { get; set; }

    public string? Address { get; set; }

    public string? ProfileImage { get; set; }

    public string? NationalIdImage { get; set; }

    public string? Gender { get; set; }

    public DateOnly? DateOfBirth { get; set; }

    public string? Bio { get; set; }

    public int? ExperienceYears { get; set; }

    public double? Rating { get; set; }

    public int? TotalReviews { get; set; }

    public bool? IsAvailable { get; set; }

    public bool? IsActive { get; set; }

    public DateTime? CreatedAt { get; set; }

    public string? FaceEmbedding { get; set; }

    public virtual EmployeeApplication? EmpApp { get; set; }

    public virtual ICollection<ScheduleSlot> ScheduleSlots { get; set; } = new List<ScheduleSlot>();

    public virtual AspNetUser? User { get; set; }
}
