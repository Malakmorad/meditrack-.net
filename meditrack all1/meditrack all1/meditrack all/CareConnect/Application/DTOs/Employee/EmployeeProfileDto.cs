using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.DTOs.Employee
{
    public class EmployeeProfileDto
    {
        public int? Id { get; set; }
        public string? FullName { get; set; }
        public string? Address { get; set; }
        public string? PhoneNumber { get; set; }
        public string? ProfileImage { get; set; }
        public string? Gender { get; set; }
        public DateTime? DateOfBirth { get; set; }
        public string? Bio { get; set; }
        public int? ExperienceYears { get; set; }
        public double? Rating { get; set; }
        public bool? IsAvailable { get; set; }
        public bool HasFaceEnrolled { get; set; }
    }
}
