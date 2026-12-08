using System;
using System.Collections.Generic;

namespace Domain.Models;

public partial class Dependent
{
    public int DependentId { get; set; }

    public int UserId { get; set; }

    public string? Name { get; set; }

    public int? Age { get; set; }

    public string? Gender { get; set; }

    public string? HealthStatus { get; set; }

    public string? Allergy { get; set; }

    public string? Notes { get; set; }

    public bool? IsActive { get; set; }
}
