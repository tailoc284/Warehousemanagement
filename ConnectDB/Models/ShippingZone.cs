using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ConnectDB.Models
{
    /// <summary>
    /// Represents a shipping zone (region) with pricing rules.
    /// The fee is calculated as: BaseCost + CostPerKm * DistanceKm.
    /// DistanceKm can be stored per zone or derived from a lookup table.
    /// </summary>
    public class ShippingZone
    {
        [Key]
        public int Id { get; set; }

        /// <summary>
        /// Human‑readable name, e.g., "Hồ Chí Minh (inner city)".
        /// </summary>
        [Required]
        [MaxLength(100)]
        public string Name { get; set; }

        /// <summary>
        /// Fixed base cost for any order in this zone (currency units).
        /// </summary>
        [Column(TypeName = "decimal(18,2)")]
        public decimal BaseCost { get; set; }

        /// <summary>
        /// Cost per kilometre in this zone.
        /// </summary>
        [Column(TypeName = "decimal(18,2)")]
        public decimal CostPerKm { get; set; }

        // Average distance (km) from warehouse to this zone – used for fee calculation
        public double DistanceKm { get; set; }

        /// <summary>
        /// Optional maximum fee cap.
        /// </summary>
        [Column(TypeName = "decimal(18,2)")]
        public decimal? MaxCost { get; set; }
    }
}
