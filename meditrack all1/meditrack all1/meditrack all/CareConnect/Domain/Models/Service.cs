using System;
using System.Collections.Generic;

namespace Domain.Models;

public partial class Service
{
    public int Id { get; set; }

    public string Name { get; set; } = null!;

    public virtual ICollection<EmployeeApplicationService> EmployeeApplicationServices { get; set; } = new List<EmployeeApplicationService>();
}
