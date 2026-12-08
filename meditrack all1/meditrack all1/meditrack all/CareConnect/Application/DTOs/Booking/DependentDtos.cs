namespace Application.DTOs.Booking;

public class DependentDto
{
    public int Id { get; set; }
    public string Name { get; set; } = null!;
    public string? Relation { get; set; }
    public int? Age { get; set; }
    public string? Gender { get; set; }
}

public class CreateDependentDto
{
    public string Name { get; set; } = null!;
    public string? Relation { get; set; }
    public int? Age { get; set; }
    public string? Gender { get; set; }
}
