using ConnectDB.Models;
using System.Security.Cryptography;
using System.Text;
using System.Web;

namespace ConnectDB.Services
{
    public interface IVNPayService
    {
        string CreatePaymentUrl(Order order, HttpContext context);
        bool ValidateSignature(IQueryCollection collections);
    }

    public class VNPayService : IVNPayService
    {
        private readonly IConfiguration _configuration;

        public VNPayService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public string CreatePaymentUrl(Order order, HttpContext context)
        {
            var timeZoneById = TimeZoneInfo.FindSystemTimeZoneById("SE Asia Standard Time");
            var timeNow = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, timeZoneById);

            var vnpayRequest = new SortedList<string, string>(new VNPayCompare())
            {
                { "vnp_Version", "2.1.0" },
                { "vnp_Command", "pay" },
                { "vnp_TmnCode", _configuration["VNPAY:TmnCode"] },
                { "vnp_Amount", ((long)(order.TotalAmount * 100)).ToString() }, // VNPAY expects amount in VND * 100
                { "vnp_CreateDate", timeNow.ToString("yyyyMMddHHmmss") },
                { "vnp_CurrCode", "VND" },
                { "vnp_IpAddr", context.Connection.RemoteIpAddress?.ToString() ?? "127.0.0.1" },
                { "vnp_Locale", "vn" },
                { "vnp_OrderInfo", $"Thanh toan don hang {order.Id}" },
                { "vnp_OrderType", "other" },
                { "vnp_ReturnUrl", _configuration["VNPAY:ReturnUrl"] },
                { "vnp_TxnRef", order.Id.ToString() }
            };

            var baseUrl = _configuration["VNPAY:BaseUrl"];
            var hashSecret = _configuration["VNPAY:HashSecret"];

            var signData = string.Join("&", vnpayRequest.Select(kv => $"{kv.Key}={HttpUtility.UrlEncode(kv.Value)}"));
            var vnp_SecureHash = HmacSha512(hashSecret, signData);
            
            return $"{baseUrl}?{signData}&vnp_SecureHash={vnp_SecureHash}";
        }

        public bool ValidateSignature(IQueryCollection collections)
        {
            var vnpayData = new SortedList<string, string>(new VNPayCompare());
            string vnp_SecureHash = collections.FirstOrDefault(k => k.Key == "vnp_SecureHash").Value;

            foreach (var (key, value) in collections)
            {
                if (!string.IsNullOrEmpty(key) && key.StartsWith("vnp_") && key != "vnp_SecureHash" && key != "vnp_SecureHashType")
                {
                    vnpayData.Add(key, value.ToString());
                }
            }

            var signData = string.Join("&", vnpayData.Select(kv => $"{kv.Key}={HttpUtility.UrlEncode(kv.Value)}"));
            var hashSecret = _configuration["VNPAY:HashSecret"];
            var checkSignature = HmacSha512(hashSecret, signData);

            return checkSignature.Equals(vnp_SecureHash, StringComparison.OrdinalIgnoreCase);
        }

        private string HmacSha512(string key, string inputData)
        {
            var hash = new StringBuilder();
            byte[] keyBytes = Encoding.UTF8.GetBytes(key);
            byte[] inputBytes = Encoding.UTF8.GetBytes(inputData);
            using (var hmac = new HMACSHA512(keyBytes))
            {
                byte[] hashValue = hmac.ComputeHash(inputBytes);
                foreach (var theByte in hashValue)
                {
                    hash.Append(theByte.ToString("x2"));
                }
            }
            return hash.ToString();
        }
    }

    public class VNPayCompare : IComparer<string>
    {
        public int Compare(string x, string y)
        {
            if (x == y) return 0;
            if (x == null) return -1;
            if (y == null) return 1;
            var vnpCompare = string.Compare(x, y, StringComparison.Ordinal);
            if (vnpCompare != 0) return vnpCompare;
            return string.Compare(x, y, StringComparison.Ordinal);
        }
    }
}
