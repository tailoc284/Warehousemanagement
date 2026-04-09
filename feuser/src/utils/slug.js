// src/utils/slug.js

export function generateSlug(text) {
  return text
    .toString()
    .normalize("NFD")                // chuyển tiếng Việt có dấu thành không dấu
    .replace(/[\u0300-\u036f]/g, "") // xoá dấu thanh
    .toLowerCase()                   // chữ thường
    .trim()                          // bỏ khoảng trắng đầu cuối
    .replace(/\s+/g, "-")            // thay khoảng trắng bằng dấu gạch ngang
    .replace(/&/g, "-and-")          // thay dấu & bằng and
    .replace(/[^\w\-]+/g, "")        // xoá ký tự đặc biệt
    .replace(/\-\-+/g, "-");         // xoá gạch thừa
}
