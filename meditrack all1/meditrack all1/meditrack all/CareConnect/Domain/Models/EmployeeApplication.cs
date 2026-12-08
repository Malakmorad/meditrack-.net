using System;
using System.Collections.Generic;

namespace Domain.Models;

public partial class EmployeeApplication
{
    public int Id { get; set; }

    public string? FullName { get; set; }

    public string? Email { get; set; }

    public string? PhoneNumber { get; set; }

    public string? Address { get; set; }

    public string? CvFile { get; set; }

    public string? PersonalImage { get; set; }

    public string? NationalIdImage { get; set; }

    public bool? IsAccepted { get; set; }

    public bool? IsRejected { get; set; }

    public DateTime? AppliedAt { get; set; }

    public virtual ICollection<EmployeeApplicationService> EmployeeApplicationServices { get; set; } = new List<EmployeeApplicationService>();

    public virtual ICollection<Employee> Employees { get; set; } = new List<Employee>();
}
