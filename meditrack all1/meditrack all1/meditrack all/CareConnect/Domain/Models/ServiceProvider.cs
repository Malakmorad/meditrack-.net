using System;
using System.Collections.Generic;

namespace Domain.Models;

public partial class ServiceProvider
{
    public int ProviderId { get; set; }

    public int UserId { get; set; }

    public string? Bio { get; set; }

    public string? Specialization { get; set; }

    public int? ExperienceYears { get; set; }

    public decimal? HourlyRate { get; set; }

    public bool? AvailabilityStatus { get; set; }

    public decimal? RatingsAverage { get; set; }

    public int? TotalReviews { get; set; }

    public virtual User User { get; set; } = null!;

    public virtual ICollection<Verification> Verifications { get; set; } = new List<Verification>();
}
