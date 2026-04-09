using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ConnectDB.Migrations
{
    /// <inheritdoc />
    public partial class UpdateProductAttributesAndSoftDeleteV3 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Color",
                table: "ProductVariant");

            migrationBuilder.DropColumn(
                name: "Size",
                table: "ProductVariant");

            migrationBuilder.AddColumn<int>(
                name: "ColorId",
                table: "ProductVariant",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsDeleted",
                table: "ProductVariant",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<int>(
                name: "SizeId",
                table: "ProductVariant",
                type: "int",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "AttributeColors",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    HexCode = table.Column<string>(type: "nvarchar(7)", maxLength: 7, nullable: false),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AttributeColors", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "AttributeSizes",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AttributeSizes", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ProductVariant_ColorId",
                table: "ProductVariant",
                column: "ColorId");

            migrationBuilder.CreateIndex(
                name: "IX_ProductVariant_SizeId",
                table: "ProductVariant",
                column: "SizeId");

            migrationBuilder.AddForeignKey(
                name: "FK_ProductVariant_AttributeColors_ColorId",
                table: "ProductVariant",
                column: "ColorId",
                principalTable: "AttributeColors",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_ProductVariant_AttributeSizes_SizeId",
                table: "ProductVariant",
                column: "SizeId",
                principalTable: "AttributeSizes",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ProductVariant_AttributeColors_ColorId",
                table: "ProductVariant");

            migrationBuilder.DropForeignKey(
                name: "FK_ProductVariant_AttributeSizes_SizeId",
                table: "ProductVariant");

            migrationBuilder.DropTable(
                name: "AttributeColors");

            migrationBuilder.DropTable(
                name: "AttributeSizes");

            migrationBuilder.DropIndex(
                name: "IX_ProductVariant_ColorId",
                table: "ProductVariant");

            migrationBuilder.DropIndex(
                name: "IX_ProductVariant_SizeId",
                table: "ProductVariant");

            migrationBuilder.DropColumn(
                name: "ColorId",
                table: "ProductVariant");

            migrationBuilder.DropColumn(
                name: "IsDeleted",
                table: "ProductVariant");

            migrationBuilder.DropColumn(
                name: "SizeId",
                table: "ProductVariant");

            migrationBuilder.AddColumn<string>(
                name: "Color",
                table: "ProductVariant",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Size",
                table: "ProductVariant",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                defaultValue: "");
        }
    }
}
