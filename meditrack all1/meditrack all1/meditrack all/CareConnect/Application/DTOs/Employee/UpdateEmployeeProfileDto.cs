using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.DTOs.Employee
{
    public class UpdateEmployeeProfileDto
    {
        public string? FullName { get; set; }

        public string? Address { get; set; }

        public string? PhoneNumber { get; set; }

        public string? ProfileImage { get; set; }

        public string? Gender { get; set; }

        public DateTime? DateOfBirth { get; set; }
    }
}
