using Application.DTOs.Employee;
using Application.Interfaces;
using Domain.Models;
using Infrastructure.DataContext;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services
{
    public class ServiceService : IServiceService
    {
        private readonly CareConnectContext _context;

        public ServiceService(CareConnectContext context)
        {
            _context = context;
        }

        public async Task<List<Service>> GetAllAsync()
        {
            return await _context.Services.ToListAsync();
        }

        public async Task<List<EmployeeCardDto>> GetEmployeesByServiceAsync(int serviceId)
        {
            return await _context.Employees
                .Where(x => x.EmpApp.EmployeeApplicationServices
                             .Any(s => s.ServiceId == serviceId))
                .Select(x => new EmployeeCardDto
                {
                    Id = x.Id,
                    FullName = x.FullName,
                    ProfileImage = x.ProfileImage,
                    Address = x.Address,
                    IsAvailable = x.IsAvailable,
                    Rating = x.Rating,
                    Gender = x.Gender,

                    Age = x.DateOfBirth == null
                        ? (int?)null
                        : (DateTime.Today.Year - x.DateOfBirth.Value.Year -
                           (DateTime.Today.DayOfYear < x.DateOfBirth.Value.DayOfYear ? 1 : 0)),

                    PricePerHour = x.EmpApp.EmployeeApplicationServices
                        .Where(s => s.ServiceId == serviceId)
                        .Select(s => s.Price)
                        .FirstOrDefault()
                })
                .ToListAsync();
        }
    }
}