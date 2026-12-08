using Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace CareConnect.Controllers
{
    [ApiController]
    [Route("api/admin/employees")]
    public class EmployeeAdminController : ControllerBase
    {
        private readonly IEmployeeService _service;

        public EmployeeAdminController(IEmployeeService service)
        {
            _service = service;
        }

        [HttpGet("pending")]
        public async Task<IActionResult> GetPending()
        {
            return Ok(await _service.GetPendingAsync());
        }

        [HttpPost("accept/{id}")]
        public async Task<IActionResult> Accept(int id)
        {
            return Ok(await _service.AcceptAsync(id));
        }

        [HttpPost("reject/{id}")]
        public async Task<IActionResult> Reject(int id)
        {
            return Ok(await _service.RejectAsync(id));
        }
    }
}
