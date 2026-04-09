const fs = require('fs');
const zlib = require('zlib');
const https = require('https');
const path = require('path');

const logPath = path.join(__dirname, 'render_log.txt');
function log(msg) {
  console.log(msg);
  fs.appendFileSync(logPath, msg + '\n');
}

fs.writeFileSync(logPath, 'Starting diagram rendering...\n');

function renderDiagram(text, diagramType, outputPath) {
  try {
    // 1. Deflate compress
    const compressed = zlib.deflateSync(text, { level: 9 });
    // 2. Base64 encode & make URL-safe
    const encodedStr = compressed.toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');
    
    const url = `https://kroki.io/${diagramType}/png/${encodedStr}`;
    
    log(`Downloading from Kroki: ${url.substring(0, 100)}...`);
    
    const file = fs.createWriteStream(outputPath);
    https.get(url, (response) => {
      log(`Response Status: ${response.statusCode} - ${response.statusMessage}`);
      if (response.statusCode !== 200) {
        log(`Failed to download: ${response.statusCode}`);
        return;
      }
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        log(`Successfully saved diagram to ${outputPath}`);
      });
    }).on('error', (err) => {
      fs.unlink(outputPath, () => {});
      log(`Error during HTTP request: ${err.message}`);
    });
  } catch (err) {
    log(`Exception in script: ${err.stack}`);
  }
}

const usecaseMermaid = `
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
`;

const outputPath = path.join(__dirname, 'usecase_diagram.png');
renderDiagram(usecaseMermaid, 'mermaid', outputPath);
