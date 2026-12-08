using Application.DTOs;
using Application.DTOs.Auth;
using Application.DTOs.Employee;
using Application.Interfaces;
using Domain.Models;
using Infrastructure.DataContext;
using Infrastructure.Identity;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services
{
    public class EmployeeService : IEmployeeService
    {
        private readonly IWebHostEnvironment _env;
        private readonly CareConnectContext _context;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IEmailService _emailService;


        public EmployeeService(
    IWebHostEnvironment env,
    CareConnectContext context,
    UserManager<ApplicationUser> userManager,
    IEmailService emailService)
        {
            _env = env;
            _context = context;
            _userManager = userManager;
            _emailService = emailService;
        }

        // ================= APPLY =================
        public async Task<bool> ApplyAsync(EmployeeApplicationDto dto)
        {
            try
            {

                // 🔴 CHECK 1: EmployeeApplications
                var existsInApplications = await _context.EmployeeApplications
                    .AnyAsync(x => x.FullName == dto.FullName);

                if (existsInApplications)
                    throw new Exception("Application already exists");

                // 🔴 CHECK 2: Identity Users
                var userExists = await _userManager.Users
                    .AnyAsync(x => x.FullName == dto.FullName);

                if (userExists)
                    throw new Exception("User already exists in system");




                string uploadsFolder = Path.Combine(
                    _env.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"),
                    "uploads"
                );

                if (!Directory.Exists(uploadsFolder))
                    Directory.CreateDirectory(uploadsFolder);

                string cvPath = await SaveFile(dto.CvFile, uploadsFolder);
                string imagePath = await SaveFile(dto.PersonalImage, uploadsFolder);
                string nidPath = await SaveFile(dto.NationalIdImage, uploadsFolder);

                var entity = new EmployeeApplication
                {
                    FullName = dto.FullName,
                    Email = dto.Email,
                    PhoneNumber = dto.PhoneNumber,
                    Address = dto.Address,

                    CvFile = cvPath,
                    PersonalImage = imagePath,
                    NationalIdImage = nidPath,

                    IsAccepted = false,
                    IsRejected = false,
                    AppliedAt = DateTime.UtcNow
                };

                _context.EmployeeApplications.Add(entity);
                await _context.SaveChangesAsync();
                foreach (var serviceId in dto.ServiceIds)
                {
                    _context.EmployeeApplicationServices.Add(
                        new EmployeeApplicationService
                        {
                            ApplicationId = entity.Id,
                            ServiceId = serviceId
                        });
                }

                await _context.SaveChangesAsync();

                return true;
            }
            catch
            {
                return false;
            }
        }

        // ================= GET ALL =================
        public async Task<List<EmployeeApplication>> GetAllAsync()
        {
            return await _context.EmployeeApplications.ToListAsync();
        }

        // ================= GET BY ID =================
        public async Task<EmployeeApplication?> GetByIdAsync(int id)
        {
            return await _context.EmployeeApplications
                .FirstOrDefaultAsync(x => x.Id == id);
        }

        // ================= UPDATE =================
        public async Task<bool> UpdateAsync(int id, EmployeeApplicationDto dto)
        {
            var entity = await _context.EmployeeApplications
                .FirstOrDefaultAsync(x => x.Id == id);

            if (entity == null)
                return false;

            entity.FullName = dto.FullName;
            entity.Email = dto.Email;
            entity.PhoneNumber = dto.PhoneNumber;
            entity.Address = dto.Address;

            if (dto.CvFile != null)
                entity.CvFile = await SaveFile(dto.CvFile);

            if (dto.PersonalImage != null)
                entity.PersonalImage = await SaveFile(dto.PersonalImage);

            if (dto.NationalIdImage != null)
                entity.NationalIdImage = await SaveFile(dto.NationalIdImage);

            await _context.SaveChangesAsync();
            return true;
        }

        // ================= DELETE =================
        public async Task<bool> DeleteAsync(int id)
        {
            var entity = await _context.EmployeeApplications
                .FirstOrDefaultAsync(x => x.Id == id);

            if (entity == null)
                return false;

            _context.EmployeeApplications.Remove(entity);
            await _context.SaveChangesAsync();

            return true;
        }

        // ================= SAVE FILE =================
        private async Task<string> SaveFile(IFormFile file, string? folder = null)
        {
            folder ??= Path.Combine(
                _env.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"),
                "uploads"
            );

            var fileName = Guid.NewGuid() + Path.GetExtension(file.FileName);
            var fullPath = Path.Combine(folder, fileName);

            using (var stream = new FileStream(fullPath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            return "/uploads/" + fileName;
        }

        public async Task<List<EmployeeApplication>> GetPendingAsync()
        {
            return await _context.EmployeeApplications
            .Where(x => x.IsAccepted != true && x.IsRejected != true).ToListAsync();
        }
        ////public async Task<bool> AcceptAsync(int id)
        ////{
        ////    var emp = await _context.EmployeeApplications.FirstOrDefaultAsync(x => x.Id == id);

        ////    if(emp == null || emp.IsAccepted == true)
        ////        return false;

        ////    emp.IsAccepted = true;
        ////    emp.IsRejected = false;

        ////    var password = GeneratePassword();

        ////    var user = new ApplicationUser
        ////    {
        ////        UserName = emp.Email,
        ////        Email = emp.Email,
        ////        FullName = emp.FullName,
        ////        EmailConfirmed = true
        ////    };

        ////    var result = await _userManager.CreateAsync(user, password);

        //////var employeeInfo = new EmployeeInfo
        //////{
        //////    UserId = user.Id,
        //////    FullName = emp.FullName,
        //////    Address = emp.Address,
        //////    PersonalImage = emp.PersonalImage,
        //////    IsAvailable = true,
        //////    Rating = 0
        //////};

        ////    _context.EmployeeInfos.Add(employeeInfo);

        ////    await _context.SaveChangesAsync();

        ////    if (!result.Succeeded)
        ////        return false;

        ////    await _userManager.AddToRoleAsync(user, "Employee");

        ////    await _context.SaveChangesAsync();

        ////    // 🔥 SEND EMAIL
        ////    await _emailService.SendEmployeeCredentials(
        ////        emp.Email,
        ////        emp.Email,
        ////        password
        ////    );

        ////    return true;
        ////}

        public async Task<AcceptEmployeeResultDto> AcceptAsync(int id)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var app = await _context.EmployeeApplications
                    .FirstOrDefaultAsync(x => x.Id == id);

                if (app == null || app.IsAccepted == true)
                    return new AcceptEmployeeResultDto { Success = false, Message = "Application not found or already accepted" };

                app.IsAccepted = true;
                app.IsRejected = false;

                var password = GeneratePassword();

                var user = new ApplicationUser
                {
                    UserName = app.Email,
                    Email = app.Email,
                    FullName = app.FullName,
                    EmailConfirmed = true
                };

                var userResult = await _userManager.CreateAsync(user, password);

                if (!userResult.Succeeded)
                {
                    await transaction.RollbackAsync();
                    return new AcceptEmployeeResultDto { Success = false, Message = "Failed to create user account" };
                }

                var roleResult = await _userManager.AddToRoleAsync(user, "Employee");

                if (!roleResult.Succeeded)
                {
                    await transaction.RollbackAsync();
                    return new AcceptEmployeeResultDto { Success = false, Message = "Failed to assign employee role" };
                }

                var employee = new Employee
                {
                    UserId = user.Id,
                    EmpAppId = app.Id,
                    FullName = app.FullName,
                    Email = app.Email,
                    PhoneNumber = app.PhoneNumber,
                    Address = app.Address,
                    ProfileImage = app.PersonalImage,
                    NationalIdImage = app.NationalIdImage,
                    IsAvailable = true,
                    IsActive = true,
                    Rating = 0,
                    TotalReviews = 0,
                    CreatedAt = DateTime.UtcNow
                };

                _context.Employees.Add(employee);
                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                await _emailService.SendEmployeeCredentials(
                    app.Email!,
                    app.Email!,
                    password
                );

                return new AcceptEmployeeResultDto
                {
                    Success = true,
                    EmployeeId = employee.Id,
                    Message = "Employee accepted successfully"
                };
            }
            catch
            {
                await transaction.RollbackAsync();
                return new AcceptEmployeeResultDto { Success = false, Message = "Unexpected error during acceptance" };
            }
        }
        public async Task<bool> RejectAsync(int id)
        {
            var app = await _context.EmployeeApplications
                .FirstOrDefaultAsync(x => x.Id == id);

            if (app == null)
                return false;

            app.IsAccepted = false;
            app.IsRejected = true;

            await _context.SaveChangesAsync();

            return true;
        }
        private string GeneratePassword()
        {
            return "Emp@" + Guid.NewGuid().ToString("N").Substring(0, 8);
        }


        public async Task<EmployeeProfileDto?> GetMyProfileAsync(string userId)
        {
            var employee = await _context.Employees
                .FirstOrDefaultAsync(x => x.UserId == userId);

            if (employee == null) return null;

            return new EmployeeProfileDto
            {
                Id = employee.Id,
                FullName = employee.FullName,
                Address = employee.Address,
                PhoneNumber = employee.PhoneNumber,
                ProfileImage = employee.ProfileImage,
                Gender = employee.Gender,
                DateOfBirth = employee.DateOfBirth?.ToDateTime(TimeOnly.MinValue),
                Bio = employee.Bio,
                ExperienceYears = employee.ExperienceYears,
                Rating = employee.Rating,
                IsAvailable = employee.IsAvailable,
                HasFaceEnrolled = !string.IsNullOrEmpty(employee.FaceEmbedding)
            };
        }
        public async Task<bool> UpdateMyProfileAsync(string userId, UpdateEmployeeProfileDto dto)
        {
            var employee = await _context.Employees
                .FirstOrDefaultAsync(x => x.UserId == userId);

            if (employee == null)
                return false;

            employee.FullName = dto.FullName ?? employee.FullName;
            employee.Address = dto.Address ?? employee.Address;
            employee.PhoneNumber = dto.PhoneNumber ?? employee.PhoneNumber;
            employee.ProfileImage = dto.ProfileImage ?? employee.ProfileImage;
            employee.Gender = dto.Gender ?? employee.Gender;
            employee.DateOfBirth = dto.DateOfBirth.HasValue
                ? DateOnly.FromDateTime(dto.DateOfBirth.Value)
                : employee.DateOfBirth;
            await _context.SaveChangesAsync();

            return true;
        }

    }
}
