namespace Domain.Models;

public class ClientDependentRecord
{
    public int Id { get; set; }
    public string ClientUserId { get; set; } = null!;
    public string Name { get; set; } = null!;
    public string? Relation { get; set; }
    public int? Age { get; set; }
    public string? Gender { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
