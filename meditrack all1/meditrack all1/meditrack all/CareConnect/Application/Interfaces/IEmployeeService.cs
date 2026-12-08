using Application.DTOs;
using Application.DTOs.Auth;
using Application.DTOs.Employee;
using Domain.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Interfaces
{
    public interface IEmployeeService
    {
        Task<bool> ApplyAsync(EmployeeApplicationDto dto);

        Task<List<EmployeeApplication>> GetAllAsync();
        Task<EmployeeApplication?> GetByIdAsync(int id);
        Task<bool> UpdateAsync(int id, EmployeeApplicationDto dto);
        Task<bool> DeleteAsync(int id);
        Task<List<EmployeeApplication>> GetPendingAsync();
        Task<AcceptEmployeeResultDto> AcceptAsync(int id);
        Task<bool> RejectAsync(int id);
        Task<EmployeeProfileDto?> GetMyProfileAsync(string userId);
        Task<bool> UpdateMyProfileAsync(string userId, UpdateEmployeeProfileDto dto);
    }

}
