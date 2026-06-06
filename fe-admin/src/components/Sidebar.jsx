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
  Layers,
  Building2,
  Package,  
  Film ,
  FileCheck2,
  Video,
  CircleDollarSign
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
    { name: "Giá Theo Băng", icon: CircleDollarSign, path: "/admin/price-tape-customers" },
    { name: "Tên Theo TNS", icon: Video, path: "/admin/tape-name-tns" },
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
          top-0 left-0 h-full w-64
          bg-slate-900 text-white
          z-50
          flex flex-col /* Thêm dòng này để chia bố cục trên dưới */
          transform transition-transform duration-300
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0
        `}
      >
        {/* HEADER - SẼ ĐỨNG IM CỐ ĐỊNH */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700 shrink-0">
          <h2 className="text-lg font-bold text-purple-400">
            Book Haven Admin
          </h2>

          {/* CLOSE BTN MOBILE */}
          <button
            className="md:hidden"
            onClick={() => setIsOpen(false)}
          >
            <X />
          </button>
        </div>

        {/* MENU - SẼ CUỘN ĐƯỢC (Đã thêm overflow-y-auto và pb-24) */}
        <nav className="p-3 space-y-1 flex-1 overflow-y-auto pb-24 scrollbar-hide">
          {menu.map((item, index) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={index}
                to={item.path}
                onClick={() => setIsOpen(false)} 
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
