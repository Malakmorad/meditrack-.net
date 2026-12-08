using System;
using System.Collections.Generic;

namespace Domain.Models;

public partial class ScheduleSlot
{
    public int SlotId { get; set; }

    public int EmployeeId { get; set; }

    public string? DayOfWeek { get; set; }

    public TimeOnly StartTime { get; set; }

    public TimeOnly EndTime { get; set; }

    public bool? IsAvailable { get; set; }

    public virtual ICollection<Booking> Bookings { get; set; } = new List<Booking>();

    public virtual Employee Employee { get; set; } = null!;
}
