using Microsoft.AspNetCore.Mvc;
using ConnectDB.Services;
using ConnectDB.Data;
using Microsoft.EntityFrameworkCore;

namespace ConnectDB.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class VNPayController : ControllerBase
    {
        private readonly IVNPayService _vnPayService;
        private readonly AppDbContext _context;

        public VNPayController(IVNPayService vnPayService, AppDbContext context)
        {
            _vnPayService = vnPayService;
            _context = context;
        }

        [HttpPost("create-payment-url/{orderId}")]
        public async Task<IActionResult> CreatePaymentUrl(int orderId)
        {
            var order = await _context.Orders.FindAsync(orderId);
            if (order == null)
            {
                return NotFound("Order not found");
            }

            var url = _vnPayService.CreatePaymentUrl(order, HttpContext);
            return Ok(new { url });
        }

        [HttpGet("ipn")]
        public async Task<IActionResult> VNPayIPN()
        {
            try
            {
                var collections = Request.Query;
                if (collections.Count > 0)
                {
                    bool checkSignature = _vnPayService.ValidateSignature(collections);
                    if (checkSignature)
                    {
                        string orderIdStr = collections["vnp_TxnRef"];
                        string vnp_ResponseCode = collections["vnp_ResponseCode"];
                        string vnp_TransactionStatus = collections["vnp_TransactionStatus"];

                        if (int.TryParse(orderIdStr, out int orderId))
                        {
                            var order = await _context.Orders.FindAsync(orderId);
                            if (order != null)
                            {
                                if (order.PaymentStatus == "Paid")
                                {
                                    return Ok(new { RspCode = "02", Message = "Order already confirmed" });
                                }

                                if (vnp_ResponseCode == "00" && vnp_TransactionStatus == "00")
                                {
                                    order.PaymentStatus = "Paid";
                                    order.Status = "Confirmed";
                                }
                                else
                                {
                                    order.PaymentStatus = "Failed";
                                    order.Status = "Cancelled";
                                }

                                await _context.SaveChangesAsync();
                                return Ok(new { RspCode = "00", Message = "Confirm Success" });
                            }
                            return Ok(new { RspCode = "01", Message = "Order not found" });
                        }
                    }
                    else
                    {
                        return Ok(new { RspCode = "97", Message = "Invalid signature" });
                    }
                }
                return Ok(new { RspCode = "99", Message = "Input data required" });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"IPN Error: {ex}");
                return Ok(new { RspCode = "99", Message = "Unknown error" });
            }
        }
    }
}
