using System;
using System.Collections.Generic;

namespace Domain.Models;

public partial class EmployeeApplicationService
{
    public int ApplicationId { get; set; }

    public int ServiceId { get; set; }

    public decimal? Price { get; set; }

    public virtual EmployeeApplication Application { get; set; } = null!;

    public virtual Service Service { get; set; } = null!;
}
