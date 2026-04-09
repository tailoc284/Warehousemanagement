"use client";
import Link from "next/link";
import {
  Users,
  ShoppingBag,
  Package,
  ListOrdered,
  Image,
  FileText,
  MessageCircle,
  Send,
  Settings,
  ClipboardList,
  PhoneCall,
} from "lucide-react";

export default function DashboardPage() {
  const menus = [

    { name: "Banners", path: "/admin/banners" },
    { name: "Categories", path: "/admin/categories" },
    { name: "Comments", path: "/admin/comments" },
    { name: "Contact", path: "/admin/contact" },
    { name: "Dashboard", path: "/admin/dashboard" },
    { name: "Feedback", path: "/admin/feedback" },
    { name: "Logout", path: "/admin/logout" },
    { name: "Order Detail", path: "/admin/orderdetail" },
    { name: "Orders", path: "/admin/orders" },
    { name: "PostTopic", path: "/admin/posttopic" },
    { name: "Posts", path: "/admin/posts" },
    { name: "Product", path: "/admin/products" },
    { name: "ProductSale", path: "/admin/productsale" },
    { name: "ProductStore", path: "/admin/productstore" },
    { name: "Settings", path: "/admin/settings" },
    { name: "Menu", path: "/admin/menu" }

  ];

  const cards = [
    { title: "Users", value: "1,245", desc: "Registered users", icon: <Users size={28} />, color: "from-indigo-500 to-purple-500" },
    { title: "Orders", value: "420", desc: "This month", icon: <ShoppingBag size={28} />, color: "from-green-500 to-emerald-500" },
    { title: "Order Detail", value: "1,020", desc: "Items in orders", icon: <ClipboardList size={28} />, color: "from-blue-500 to-sky-500" },
    { title: "Products", value: "152", desc: "Active products", icon: <Package size={28} />, color: "from-pink-500 to-rose-500" },
    { title: "Categories", value: "18", desc: "Product groups", icon: <ListOrdered size={28} />, color: "from-yellow-500 to-orange-500" },
    { title: "Banners", value: "6", desc: "Active banners", icon: <Image size={28} />, color: "from-blue-500 to-cyan-500" },
    { title: "Posts", value: "24", desc: "Published posts", icon: <FileText size={28} />, color: "from-red-500 to-pink-500" },
    { title: "Comments", value: "356", desc: "User comments", icon: <MessageCircle size={28} />, color: "from-purple-500 to-indigo-500" },
    { title: "Feedback", value: "89", desc: "Customer feedback", icon: <Send size={28} />, color: "from-teal-500 to-green-500" },
    { title: "Contact", value: "45", desc: "Customer messages", icon: <PhoneCall size={28} />, color: "from-amber-500 to-orange-600" },
    { title: "Settings", value: "✔", desc: "System settings", icon: <Settings size={28} />, color: "from-gray-500 to-slate-500" },
  ];

  return (
    <div className="min-h-screen flex bg-gray-100">
      {/* Sidebar */}
      <aside className="w-1/3 md:w-1/4 lg:w-1/5 bg-black text-white p-6 shadow-lg">
        <h2 className="text-2xl font-bold mb-8 text-center text-red-600 tracking-wide">
          Shop Quần Áo
        </h2>
        <ul className="space-y-3">
          {menus.map((menu, idx) => (
            <li key={idx}>
              <Link
                href={menu.path}
                className="block px-4 py-2 rounded cursor-pointer transition hover:bg-red-600 hover:text-white"
              >
                {menu.name}
              </Link>
            </li>
          ))}
        </ul>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 bg-[#f9f9f9]">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card, idx) => (
            <div
              key={idx}
              className={`bg-gradient-to-r ${card.color} text-white p-6 rounded-2xl shadow-lg transform hover:scale-105 transition duration-300`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="bg-white/20 p-3 rounded-xl">{card.icon}</div>
                <span className="text-2xl font-bold">{card.value}</span>
              </div>
              <h3 className="text-lg font-semibold">{card.title}</h3>
              <p className="text-sm opacity-80">{card.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
