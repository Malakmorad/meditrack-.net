namespace Application.DTOs.Employee
{
    public class EmployeeCardDto
    {
        public int Id { get; set; }

        public string? FullName { get; set; }

        public string? ProfileImage { get; set; }

        public string? Address { get; set; }

        public bool? IsAvailable { get; set; }

        public double? Rating { get; set; }

        public decimal? PricePerHour { get; set; }

        public string? Gender { get; set; }   

        public int? Age { get; set; }        
    }
}