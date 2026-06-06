import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../contexts/useCart";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { totalItems } = useCart();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const dropdownRef = useRef();
  const mobileMenuRef = useRef();

  // Lấy user an toàn (fix lỗi undefined JSON)
  let user = null;
  try {
    const stored = localStorage.getItem("userInfo");
    user = stored && stored !== "undefined" ? JSON.parse(stored) : null;
  } catch {
    user = null;
  }

  // click ngoài → đóng dropdown
  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Cấm scroll body khi menu mobile mở
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMenuOpen]);

  // Đóng menu mobile khi chuyển trang
  useLayoutEffect(() => {
    const timer = setTimeout(() => {
      setIsMenuOpen(false);
    }, 0);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  const linkClass = (path) =>
    `cursor-pointer transition-colors duration-200 ${
      location.pathname === path
        ? "text-red-500 font-semibold"
        : "hover:text-red-500 text-gray-600"
    }`;

  const handleLogout = () => {
    localStorage.removeItem("userToken");
    localStorage.removeItem("userInfo");
    navigate("/login");
    setIsDropdownOpen(false);
    setIsMenuOpen(false);
  };

  return (
    <>
      <div className="border-b bg-white sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-4">

          {/* LOGO - Responsive font */}
          <Link to="/" className="text-xl sm:text-2xl font-bold text-gray-800 shrink-0">
            📚 Book Haven
          </Link>

          {/* DESKTOP MENU - Ẩn trên mobile */}
          <div className="hidden md:flex gap-6 lg:gap-8 font-medium">
            <Link to="/" className={linkClass("/")}>Trang chủ</Link>
            <Link to="/seat-bookings" className={linkClass("/seat-bookings")}>Đặt chỗ</Link>
            <Link to="/books" className={linkClass("/books")}>Sách</Link>
          </div>

          {/* RIGHT SIDE */}
          <div className="flex items-center gap-2 sm:gap-4">
            
            {/* CART ICON */}
            <Link to="/cart" className="relative p-1 sm:p-2 hover:bg-gray-100 rounded-full transition">
              <span className="text-xl sm:text-2xl">🛒</span>
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] sm:text-xs rounded-full w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center font-bold">
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              )}
            </Link>

            {/* USER - Desktop */}
            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-1 sm:gap-2 bg-gray-100 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg hover:bg-gray-200 transition"
                >
                  {/* Avatar */}
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-red-500 text-white flex items-center justify-center text-xs sm:text-sm font-semibold">
                    {user.lastName?.[0] || user.firstName?.[0] || "U"}
                  </div>

                  {/* TÊN - Ẩn trên mobile rất nhỏ */}
                  <span className="hidden sm:inline text-sm font-medium">
                    {user.lastName || user.firstName || "User"}
                  </span>

                  {/* ICON MŨI TÊN */}
                  <svg
                    className={`w-3 h-3 sm:w-4 sm:h-4 transition-transform duration-200 ${
                      isDropdownOpen ? "rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                {/* DROPDOWN MENU */}
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white shadow-lg rounded-lg border z-50 overflow-hidden">
                    <Link
                      to="/profile"
                      className="block px-4 py-2 hover:bg-gray-50 transition"
                      onClick={() => setIsDropdownOpen(false)}
                    >
                      👤 Hồ sơ
                    </Link>
                    <Link
                      to="/my-borrows"
                      className="block px-4 py-2 hover:bg-gray-50 transition"
                      onClick={() => setIsDropdownOpen(false)}
                    >
                      📖 Sách mượn
                    </Link>
                    <Link
                      to="/my-purchases"
                      className="block px-4 py-2 hover:bg-gray-50 transition"
                      onClick={() => setIsDropdownOpen(false)}
                    >
                      💰 Lịch sử mua
                    </Link>
                    <Link
                      to="/my-seat-bookings"
                      className="block px-4 py-2 hover:bg-gray-50 transition"
                      onClick={() => setIsDropdownOpen(false)}
                    >
                      💺 Đặt chỗ
                    </Link>
                    <div className="border-t border-gray-100 my-1"></div>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 hover:bg-gray-50 text-red-500 transition"
                    >
                      🚪 Đăng xuất
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-red-500 text-white px-3 sm:px-5 py-1.5 sm:py-2 rounded-lg hover:bg-red-600 transition text-sm sm:text-base whitespace-nowrap"
              >
                Đăng nhập
              </Link>
            )}

            {/* MOBILE MENU BUTTON */}
            <button
              className="md:hidden text-2xl p-1 hover:bg-gray-100 rounded-lg transition w-10 h-10 flex items-center justify-center"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Menu"
            >
              {isMenuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE MENU - Full screen overlay */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/50 transition-opacity duration-300"
            onClick={() => setIsMenuOpen(false)}
          />
          
          {/* Menu panel - trượt từ phải sang */}
          <div 
            ref={mobileMenuRef}
            className="absolute right-0 top-0 bottom-0 w-80 bg-white shadow-xl transition-transform duration-300 transform translate-x-0 flex flex-col"
          >
            {/* Header menu mobile */}
            <div className="flex items-center justify-between p-4 border-b">
              <span className="text-lg font-semibold text-gray-800">Menu</span>
              <button
                onClick={() => setIsMenuOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                ✕
              </button>
            </div>

            {/* Menu items - có thể scroll */}
            <div className="flex-1 overflow-y-auto py-4">
              <div className="px-4 space-y-1">
                <Link
                  to="/"
                  className={`flex items-center gap-3 py-3 px-3 rounded-lg transition ${
                    location.pathname === "/"
                      ? "bg-red-50 text-red-500 font-semibold"
                      : "hover:bg-gray-50 text-gray-700"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  <span className="text-xl">🏠</span>
                  <span>Trang chủ</span>
                </Link>
                
                <Link
                  to="/seat-bookings"
                  className={`flex items-center gap-3 py-3 px-3 rounded-lg transition ${
                    location.pathname === "/seat-bookings"
                      ? "bg-red-50 text-red-500 font-semibold"
                      : "hover:bg-gray-50 text-gray-700"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  <span className="text-xl">💺</span>
                  <span>Đặt chỗ</span>
                </Link>
                
                <Link
                  to="/books"
                  className={`flex items-center gap-3 py-3 px-3 rounded-lg transition ${
                    location.pathname === "/books"
                      ? "bg-red-50 text-red-500 font-semibold"
                      : "hover:bg-gray-50 text-gray-700"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  <span className="text-xl">📚</span>
                  <span>Sách</span>
                </Link>

                {user ? (
                  <>
                    <div className="border-t border-gray-100 my-3"></div>
                    
                    <Link
                      to="/profile"
                      className="flex items-center gap-3 py-3 px-3 rounded-lg hover:bg-gray-50 text-gray-700 transition"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <span className="text-xl">👤</span>
                      <span>Hồ sơ</span>
                    </Link>
                    
                    <Link
                      to="/my-borrows"
                      className="flex items-center gap-3 py-3 px-3 rounded-lg hover:bg-gray-50 text-gray-700 transition"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <span className="text-xl">📖</span>
                      <span>Sách mượn</span>
                    </Link>
                    
                    <Link
                      to="/my-purchases"
                      className="flex items-center gap-3 py-3 px-3 rounded-lg hover:bg-gray-50 text-gray-700 transition"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <span className="text-xl">💰</span>
                      <span>Lịch sử mua</span>
                    </Link>
                    
                    <Link
                      to="/my-seat-bookings"
                      className="flex items-center gap-3 py-3 px-3 rounded-lg hover:bg-gray-50 text-gray-700 transition"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <span className="text-xl">💺</span>
                      <span>Đặt chỗ của tôi</span>
                    </Link>
                    
                    <div className="border-t border-gray-100 my-3"></div>
                    
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 w-full py-3 px-3 rounded-lg hover:bg-red-50 text-red-500 transition"
                    >
                      <span className="text-xl">🚪</span>
                      <span>Đăng xuất</span>
                    </button>
                  </>
                ) : (
                  <>
                    <div className="border-t border-gray-100 my-3"></div>
                    
                    <Link
                      to="/login"
                      className="flex items-center justify-center gap-2 py-3 px-3 rounded-lg bg-red-500 text-white transition"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <span>🔐</span>
                      <span>Đăng nhập</span>
                    </Link>
                    
                    <Link
                      to="/register"
                      className="flex items-center justify-center gap-2 py-3 px-3 rounded-lg border-2 border-red-500 text-red-500 transition"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <span>📝</span>
                      <span>Đăng ký</span>
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* Footer menu mobile - hiển thị thông tin user */}
            {user && (
              <div className="border-t p-4 bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-red-500 text-white flex items-center justify-center font-semibold text-lg">
                    {user.lastName?.[0] || user.firstName?.[0] || "U"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 truncate">
                      {user.lastName || user.firstName || "User"}
                    </p>
                    <p className="text-xs text-gray-500 truncate">{user.email}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}