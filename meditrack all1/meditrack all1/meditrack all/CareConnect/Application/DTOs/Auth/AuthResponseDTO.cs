using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.DTOs.Auth
{
    public class AuthResponseDto
    {
        public string? FullName { get; set; }
        public string? Token { get; set; }
        public string? Email { get; set; }
        public string? Role { get; set; }
        public int? EmployeeId { get; set; }
    }
}
