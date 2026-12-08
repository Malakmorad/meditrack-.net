using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.DTOs.Auth
{
    public class EmployeeApplicationDto
    {
        public string FullName { get; set; } = null!;
        public string Email { get; set; } = null!;
        public string PhoneNumber { get; set; } = null!;
        public string Address { get; set; } = null!;
        [NotMapped]
        public IFormFile CvFile { get; set; } = null!;
        [NotMapped]
        public IFormFile PersonalImage { get; set; } = null!;
        [NotMapped]
        public IFormFile NationalIdImage { get; set; } = null!;

        public List<int>? ServiceIds { get; set; }
    }
}