import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Book,
  ShoppingCart,
  BookOpen,
  Calendar,
  X,
  Shield,
  Tv,
  Clock,
  Building2,
  Package,  
  Film ,
  FileCheck2,
  Video,
  CircleDollarSign,
  Layers,
  Star,
  FileText ,
   CalendarDays
} from "lucide-react";

const Sidebar = ({ isOpen, setIsOpen }) => {
  const location = useLocation();

  const menu = [
    { name: "Users", icon: Users, path: "/admin/users" },
    { name: "Phân quyền", icon: Shield, path: "/admin/permissions" },
    { name: "Nhóm Block", icon: Layers, path: "/admin/block-groups" },
    { name: "Buổi phát sóng", icon: Clock, path: "/admin/day-periods" },
    { name: "Kênh phát sóng", icon: Tv, path: "/admin/channels" },
    { name: "Khách hàng", icon: Users, path: "/admin/customers" }, 
    { name: "Nhóm Khách Hàng", icon: Users, path: "/admin/customer-groups" },
    { name: "Nhóm Sản Phẩm", icon: Layers, path: "/admin/product-groups" },
    { name: "Nhà Sản Xuất", icon: Building2, path: "/admin/productions" },
    { name: "Sản Phẩm", icon: Package, path: "/admin/products" },  
    { name: "Chương trình", icon: Tv, path: "/admin/contents" },
    { name: "Loại Băng Hình", icon: Film, path: "/admin/ad-types" },
    { name: "Bảng giá loại băng", icon: FileCheck2, path: "/admin/ad-type-prices" },
    { name: "Băng Hình", icon: Video, path: "/admin/tapes" },
    { name: "Bảng giá", icon: CircleDollarSign, path: "/admin/prices" },
    { name: "Giá ưu tiên", icon: Star, path: "/admin/priority-policies" },
    { name: "Block (Chương trình)", icon: Layers, path: "/admin/blocks" },
    { name: "Quản lý hợp đồng", icon: FileText, path: "/admin/contracts" },
    { name: "Lịch Book", icon: BookOpen, path: "/admin/books" },
    { name: "Lịch phát sóng", icon: CalendarDays, path: "/admin/daily-schedules" },
  ];

  return (
    <>
      {/* OVERLAY MOBILE */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <div
        className={`
          fixed md:fixed
          top-0 left-0 h-screen w-64 /* Đã sửa h-full thành h-screen */
          bg-slate-900 text-white
          z-50
          flex flex-col
          transform transition-transform duration-300
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0
        `}
      >
        {/* HEADER - SẼ ĐỨNG IM CỐ ĐỊNH */}
        <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-700/50 bg-slate-900 shrink-0">
            <div className="bg-indigo-500 p-1.5 rounded-lg shadow-sm shadow-indigo-500/50">
                <Tv size={20} className="text-white" strokeWidth={2.5} />
            </div>
            <span className="text-lg font-extrabold text-white tracking-widest">
                HTV <span className="text-indigo-400">AMS</span>
            </span>
        </div>

        {/* MENU - SẼ CUỘN ĐƯỢC */}
        {/* Đã thêm overscroll-contain để thanh cuộn hoạt động độc lập, không bị trôi */}
        <nav className="p-3 space-y-1 flex-1 overflow-y-auto pb-24 scrollbar-hide overscroll-contain">
          {menu.map((item, index) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={index}
                to={item.path}
                // CHỈ FIX CHỖ NÀY: Chỉ gọi hàm đóng Menu khi đang dùng màn hình nhỏ (Mobile)
                onClick={() => {
                  if (window.innerWidth < 768) {
                    setIsOpen(false);
                  }
                }} 
                className={`
                  flex items-center gap-3 px-3 py-2 rounded-lg transition
                  ${
                    isActive
                      ? "bg-indigo-600 text-white"
                      : "text-gray-300 hover:bg-gray-800"
                  }
                `}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
};

export default Sidebar;