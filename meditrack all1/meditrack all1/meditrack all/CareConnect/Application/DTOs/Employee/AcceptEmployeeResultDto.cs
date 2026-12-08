namespace Application.DTOs.Employee;

public class AcceptEmployeeResultDto
{
    public bool Success { get; set; }
    public int? EmployeeId { get; set; }
    public string? Message { get; set; }
}
