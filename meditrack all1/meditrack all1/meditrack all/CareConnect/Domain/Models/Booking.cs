using System;
using System.Collections.Generic;

namespace Domain.Models;

public partial class Booking
{
    public int BookingId { get; set; }

    public int SlotId { get; set; }

    public int EmployeeServiceId { get; set; }

    public int DependentId { get; set; }

    public DateOnly BookingDate { get; set; }

    public TimeOnly? StartTime { get; set; }

    public TimeOnly? EndTime { get; set; }

    public string? Status { get; set; }

    public decimal? TotalPrice { get; set; }

    public string UserId { get; set; } = null!;

    public virtual ScheduleSlot Slot { get; set; } = null!;

    public virtual AspNetUser User { get; set; } = null!;
}
