using System;
using System.Collections.Generic;

namespace Domain.Models;

public partial class Parent
{
    public int ParentId { get; set; }

    public int UserId { get; set; }

    public string? FName { get; set; }

    public string? LName { get; set; }

    public string? Address { get; set; }

    public DateOnly? DateOfBirth { get; set; }

    public virtual User User { get; set; } = null!;
}
