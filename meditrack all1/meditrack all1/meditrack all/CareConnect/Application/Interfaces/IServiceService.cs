using Domain.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Application.DTOs.Employee;

namespace Application.Interfaces
{
    public interface IServiceService
    {
        Task<List<Service>> GetAllAsync();
        Task<List<EmployeeCardDto>> GetEmployeesByServiceAsync(int serviceId);
    }
}
