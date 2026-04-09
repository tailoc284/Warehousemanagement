using Microsoft.AspNetCore.Mvc;
using ConnectDB.Services;

namespace ConnectDB.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class GhnController : ControllerBase
    {
        private readonly IGhnService _ghnService;

        public GhnController(IGhnService ghnService)
        {
            _ghnService = ghnService;
        }

        [HttpGet("provinces")]
        public async Task<IActionResult> GetProvinces()
        {
            var data = await _ghnService.GetProvincesAsync();
            return Ok(data);
        }

        [HttpGet("districts/{provinceId}")]
        public async Task<IActionResult> GetDistricts(int provinceId)
        {
            var data = await _ghnService.GetDistrictsAsync(provinceId);
            return Ok(data);
        }

        [HttpGet("wards/{districtId}")]
        public async Task<IActionResult> GetWards(int districtId)
        {
            var data = await _ghnService.GetWardsAsync(districtId);
            return Ok(data);
        }

        [HttpGet("fee")]
        public async Task<IActionResult> CalculateFee([FromQuery] int toDistrictId, [FromQuery] string toWardCode)
        {
            if (toDistrictId == 0 || string.IsNullOrEmpty(toWardCode))
            {
                return BadRequest("Invalid district or ward");
            }
            var fee = await _ghnService.CalculateFeeAsync(toDistrictId, toWardCode);
            return Ok(new { fee });
        }
    }
}
