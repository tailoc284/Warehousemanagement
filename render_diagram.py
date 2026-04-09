import zlib
import base64
import urllib.request
import os

def render_diagram(text, diagram_type, output_path):
    # Kroki URL-safe base64 deflate encoding
    compressed = zlib.compress(text.encode('utf-8'), 9)
    encoded = base64.b64encode(compressed)
    encoded_str = encoded.decode('ascii').replace('+', '-').replace('/', '_')
    
    url = f"https://kroki.io/{diagram_type}/png/{encoded_str}"
    
    print(f"Sending request to Kroki: {url[:100]}...")
    try:
        req = urllib.request.Request(
            url, 
            headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}
        )
        with urllib.request.urlopen(req) as response:
            with open(output_path, 'wb') as f:
                f.write(response.read())
        print(f"Successfully generated and saved to: {output_path}")
        return True
    except Exception as e:
        print(f"Error rendering: {e}")
        return False

# Use case diagram content in Mermaid syntax
usecase_mermaid = """
flowchart LR
    classDef actor fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px,color:#1b5e20;
    classDef usecase fill:#e3f2fd,stroke:#1565c0,stroke-width:2px,color:#0d47a1;
    classDef external fill:#fff3e0,stroke:#ef6c00,stroke-width:2px,color:#e65100;

    Customer(["🧑 Khách hàng (User)"]):::actor
    Admin(["👨‍💼 Quản trị viên (Admin)"]):::actor
    SysVNPay[["💳 Cổng VNPay"]]:::external
    SysGHN[["🚚 ĐVVC GHN"]]:::external

    subgraph Storefront [Hệ thống Cửa hàng - Next.js]
        UC1(Xem & Tìm kiếm Sản phẩm):::usecase
        UC2(Quản lý Giỏ hàng):::usecase
        UC3(Đặt hàng & Thanh toán):::usecase
        UC4(Tra cứu Đơn hàng):::usecase
        UC5(Tương tác AI Chatbot):::usecase
    end
    style Storefront fill:#37474f,stroke:#455a64,stroke-width:2px,color:#fff

    subgraph Dashboard [Admin Dashboard - React]
        UC6(Quản lý Sản phẩm & Biến thể):::usecase
        UC7(Quản lý Kho & Tồn kho):::usecase
        UC8(Quản lý Đơn hàng):::usecase
        UC9(Quản lý Người dùng):::usecase
        UC10(Xem Báo cáo Thống kê):::usecase
    end
    style Dashboard fill:#37474f,stroke:#455a64,stroke-width:2px,color:#fff

    Customer --> UC1
    Customer --> UC2
    Customer --> UC3
    Customer --> UC4
    Customer --> UC5

    Admin --> UC6
    Admin --> UC7
    Admin --> UC8
    Admin --> UC9
    Admin --> UC10

    UC3 -.->|Thanh toán| SysVNPay
    UC8 -.->|Đẩy vận đơn| SysGHN
    UC4 -.->|Tra cứu trạng thái| SysGHN
"""

# Output paths
workspace_dir = r"d:\Đồ án CSharp\Warehousemanagement"
output_png = os.path.join(workspace_dir, "usecase_diagram.png")

# Run rendering
render_diagram(usecase_mermaid, "mermaid", output_png)
