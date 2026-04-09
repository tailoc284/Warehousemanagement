using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ConnectDB.Migrations
{
    /// <inheritdoc />
    public partial class AddShippingAndOrderDetails : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "ShippingZoneId",
                table: "Orders",
                type: "int",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "ShippingZones",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    BaseCost = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    CostPerKm = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    DistanceKm = table.Column<double>(type: "float", nullable: false),
                    MaxCost = table.Column<decimal>(type: "decimal(18,2)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ShippingZones", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Orders_ShippingZoneId",
                table: "Orders",
                column: "ShippingZoneId");

            migrationBuilder.AddForeignKey(
                name: "FK_Orders_ShippingZones_ShippingZoneId",
                table: "Orders",
                column: "ShippingZoneId",
                principalTable: "ShippingZones",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Orders_ShippingZones_ShippingZoneId",
                table: "Orders");

            migrationBuilder.DropTable(
                name: "ShippingZones");

            migrationBuilder.DropIndex(
                name: "IX_Orders_ShippingZoneId",
                table: "Orders");

            migrationBuilder.DropColumn(
                name: "ShippingZoneId",
                table: "Orders");
        }
    }
}
