"use client";

import Link from "next/link";
import { formatImageUrl } from "@/utils/config";

export default function ProductCate({ categories = [] }) {
  // logic fetch đã được đưa ra ngoài HomePage để đồng bộ dữ liệu


  if (!categories.length) {
    return <p className="py-10 text-center">Không có danh mục nào</p>;
  }

  return (
    <section className="px-6 py-10">
      <h2 className="text-2xl font-bold mb-6 text-center text-red-600">
        📂 Danh mục sản phẩm
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
        {categories.map((cate) => (
          <Link
            key={cate.id}
            href={`/san-pham?cate=${cate.id}`}
            className="text-center hover:scale-105 transition transform cursor-pointer"
          >
            <img
              src={formatImageUrl(cate.image)}
              alt={cate.name}
              className="w-full h-40 object-cover rounded-lg shadow"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "/no-image.png";
              }}
            />
            <p className="mt-3 text-lg font-bold text-red-600">{cate.name}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
