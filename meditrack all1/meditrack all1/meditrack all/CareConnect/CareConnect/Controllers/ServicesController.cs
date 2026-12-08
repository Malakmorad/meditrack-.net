using Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace CareConnect.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ServicesController : ControllerBase
    {
        private readonly IServiceService _serviceService;

        public ServicesController(IServiceService serviceService)
        {
            _serviceService = serviceService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var services = await _serviceService.GetAllAsync();

            return Ok(services);
        }

        [HttpGet("{serviceId}/employees")]
        public async Task<IActionResult> GetEmployeesByService(int serviceId)
        {
            var result = await _serviceService.GetEmployeesByServiceAsync(serviceId);
            if (result == null || !result.Any())
                return NotFound("No employees found for this service.");
            return Ok(result);
        }
    }
}