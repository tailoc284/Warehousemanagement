using System;

namespace ConnectDB.Models
{
    public class FlashSale
    {
        public int Id { get; set; }
        public int ProductId { get; set; }
        public int FlashSalePrice { get; set; }
        public int StockQuantity { get; set; } // Số lượng dành cho flash sale
        public DateTime StartTime { get; set; }
        public DateTime EndTime { get; set; }
        public bool IsActive { get; set; }

        public Product Product { get; set; }
    }
}
