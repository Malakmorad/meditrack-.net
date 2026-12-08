using Application.DTOs;
using Application.DTOs.Auth;
using Application.DTOs.Employee;
using Application.Interfaces;
using Domain.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration.UserSecrets;
using System.Security.Claims;

namespace CareConnect.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EmployeeController : ControllerBase
    {
        private readonly IEmployeeService _service;
        private readonly IHttpContextAccessor _httpContextAccessor;

        
        public EmployeeController(IEmployeeService service , IHttpContextAccessor httpContextAccessor)
        {
            _service = service;
            _httpContextAccessor = httpContextAccessor;
        }

        // ================= APPLY =================
        [HttpPost("apply")]
        public async Task<IActionResult> Apply([FromForm] EmployeeApplicationDto dto)
        {
            var result = await _service.ApplyAsync(dto);

            if (result)
                return Ok("Application submitted successfully");

            return BadRequest("Something went wrong");
        }

        // ================= GET ALL =================
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var result = await _service.GetAllAsync();
            return Ok(result);
        }

        // ================= GET BY ID =================
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);

            if (result == null)
                return NotFound();

            return Ok(result);
        }

        // ================= UPDATE =================
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromForm] EmployeeApplicationDto dto)
        {
            var result = await _service.UpdateAsync(id, dto);

            if (!result)
                return NotFound();

            return Ok("Updated successfully");
        }

        // ================= DELETE =================
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _service.DeleteAsync(id);

            if (!result)
                return NotFound();

            return Ok("Deleted successfully");
        }

        [HttpPost("accept/{id}")]
        public async Task<IActionResult> Accept(int id)
        {
            var result = await _service.AcceptAsync(id);

            if (!result.Success)
                return BadRequest(result.Message ?? "Accept failed");

            return Ok(result);
        }

        [HttpPost("reject/{id}")]
        public async Task<IActionResult> Reject(int id)
        {
            var result = await _service.RejectAsync(id);

            if (!result)
                return BadRequest("Reject failed");

            return Ok("Employee rejected successfully");
        }




        [Authorize]
        [HttpGet("my-profile")]
        public async Task<IActionResult> GetMyProfile()
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(userId))
                return Unauthorized();

            var profile = await _service.GetMyProfileAsync(userId);

            if (profile == null)
                return NotFound("Employee not found");

            return Ok(profile);
        }

        [Authorize]
    [HttpPut("update-my-profile")]
        public async Task<IActionResult> UpdateMyProfile([FromBody] UpdateEmployeeProfileDto dto)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(userId))
                return Unauthorized();

            var result = await _service.UpdateMyProfileAsync(userId, dto);

            if (!result)
                return NotFound("Employee not found");

            return Ok("Updated successfully");
        }
    }
}