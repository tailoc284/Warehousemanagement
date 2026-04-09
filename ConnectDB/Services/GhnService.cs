using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace ConnectDB.Services
{
    public interface IGhnService
    {
        Task<object> GetProvincesAsync();
        Task<object> GetDistrictsAsync(int provinceId);
        Task<object> GetWardsAsync(int districtId);
        Task<decimal> CalculateFeeAsync(int toDistrictId, string toWardCode, int weight = 500, int length = 20, int width = 15, int height = 10);
    }

    public class GhnService : IGhnService
    {
        private readonly HttpClient _httpClient;
        private readonly IConfiguration _configuration;
        private readonly string _token;
        private readonly string _shopId;
        private readonly string _baseUrl;

        public GhnService(HttpClient httpClient, IConfiguration configuration)
        {
            _httpClient = httpClient;
            _configuration = configuration;
            _token = _configuration["GHN:Token"];
            _shopId = _configuration["GHN:ShopId"];
            _baseUrl = _configuration["GHN:BaseUrl"];

            _httpClient.DefaultRequestHeaders.Add("Token", _token);
        }

        public async Task<object> GetProvincesAsync()
        {
            var response = await _httpClient.GetAsync($"{_baseUrl}/master-data/province");
            var content = await response.Content.ReadAsStringAsync();
            return JsonSerializer.Deserialize<object>(content);
        }

        public async Task<object> GetDistrictsAsync(int provinceId)
        {
            var response = await _httpClient.GetAsync($"{_baseUrl}/master-data/district?province_id={provinceId}");
            var content = await response.Content.ReadAsStringAsync();
            return JsonSerializer.Deserialize<object>(content);
        }

        public async Task<object> GetWardsAsync(int districtId)
        {
            var response = await _httpClient.GetAsync($"{_baseUrl}/master-data/ward?district_id={districtId}");
            var content = await response.Content.ReadAsStringAsync();
            return JsonSerializer.Deserialize<object>(content);
        }

        public async Task<decimal> CalculateFeeAsync(int toDistrictId, string toWardCode, int weight = 500, int length = 20, int width = 15, int height = 10)
        {
            var requestData = new
            {
                service_type_id = 2,
                to_district_id = toDistrictId,
                to_ward_code = toWardCode,
                weight = weight,
                length = length,
                width = width,
                height = height
            };

            var jsonContent = new StringContent(JsonSerializer.Serialize(requestData), Encoding.UTF8, "application/json");
            _httpClient.DefaultRequestHeaders.Remove("ShopId");
            _httpClient.DefaultRequestHeaders.Add("ShopId", _shopId);

            var response = await _httpClient.PostAsync($"{_baseUrl}/v2/shipping-order/fee", jsonContent);
            if (!response.IsSuccessStatusCode)
            {
                var error = await response.Content.ReadAsStringAsync();
                Console.WriteLine($"GHN Error: {error}");
                return 0m;
            }

            var content = await response.Content.ReadAsStringAsync();
            using var doc = JsonDocument.Parse(content);
            var fee = doc.RootElement.GetProperty("data").GetProperty("total").GetDecimal();
            return fee;
        }
    }
}
