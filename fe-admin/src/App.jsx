import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useEffect } from "react";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";

// 1. Thêm Import trang UserManagement mới của em vào đây
import UserManagement from "./pages/UserManagement"; 

// 2. Thầy đã ẩn các trang User cũ đi để không bị lỗi
// import Users from "./pages/Users"; 
// import EditUser from "./pages/EditUser";
// import CreateUser from "./pages/CreateUser";

import Books from "./pages/Books";
import Borrows from "./pages/Borrows";
import Orders from "./pages/Orders";
import AdminLayout from "./layouts/AdminLayout";
import CreateBook from "./pages/CreateBook";
import EditBook from "./pages/EditBook";
import CreateBorrow from "./pages/CreateBorrow";
import BorrowDetail from "./pages/BorrowDetail";
import OrderDetail from "./pages/OrderDetail";
import BookDetail from "./pages/BookDetail";
import SeatBookingManagement from "./pages/SeatBookingManagement";
import AdminSeatBooking from "./pages/AdminSeatBooking";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import PermissionManagement from "./pages/PermissionManagement";
import DayPeriodManagement from "./pages/DayPeriodManagement";
import ChannelManagement from "./pages/ChannelManagement";
import BlockGroupManagement from "./pages/BlockGroupManagement";
import CustomerGroupManagement from "./pages/CustomerGroupManagement";
import CustomerManagement from "./pages/CustomerManagement";
import ProductGroupManagement from "./pages/ProductGroupManagement";
import ProductionManagement from "./pages/ProductionManagement";
import ProductPage from "./pages/ProductPage";
import ContentsPage from "./pages/ContentsPage";
import AdTypeManagement from "./pages/AdTypeManagement";
import AdTypePriceManagement from "./pages/AdTypePriceManagement";
import TapeManagement from "./pages/TapeManagement";
import PriceTapeCustomerManagement from "./pages/PriceTapeCustomerManagement";
import TapeNameTNSManagement from "./pages/TapeNameTNSManagement";
function AppContent() {
  const location = useLocation();

  // Redirect từ /user sang user app
  useEffect(() => {
    if (location.pathname.startsWith("/user")) {
      let userPath = location.pathname.replace("/user", "");
      if (!userPath || userPath === "/") userPath = "";
      window.location.href = `https://book-haven-g8p0.onrender.com${userPath}`;
    }
  }, [location.pathname]);

  if (location.pathname.startsWith("/user")) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FBEFEF]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Đang chuyển hướng...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
    
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/admin" element={<AdminLayout />}>
      <Route path="tapes" element={<TapeManagement />} />
      <Route path="price-tape-customers" element={<PriceTapeCustomerManagement />} />
        <Route index element={<Navigate to="dashboard" />} />
        <Route path="ad-types" element={<AdTypeManagement />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="ad-type-prices" element={<AdTypePriceManagement />} />
        <Route path="block-groups" element={<BlockGroupManagement />} />
        <Route path="channels" element={<ChannelManagement />} />
        <Route path="customers" element={<CustomerManagement />} />
        <Route path="productions" element={<ProductionManagement />} />
        <Route path="products" element={<ProductPage />} />
        <Route path="tape-name-tns" element={<TapeNameTNSManagement />} />
        {/* === GẮN TRANG MỚI VÀO ĐÂY === */}
        <Route path="contents" element={<ContentsPage />} />
        <Route path="customer-groups" element={<CustomerGroupManagement />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="permissions" element={<PermissionManagement />} />
        <Route path="day-periods" element={<DayPeriodManagement />} />
        <Route path="product-groups" element={<ProductGroupManagement />} />
        <Route path="books" element={<Books />} />
        <Route path="books/create" element={<CreateBook />} />
        <Route path="books/:bookId" element={<BookDetail />} />
        <Route path="books/:bookId/edit" element={<EditBook />} />
        <Route path="borrows" element={<Borrows />} />
        <Route path="borrows/create" element={<CreateBorrow />} />
        <Route path="borrows/:id" element={<BorrowDetail />} />
        <Route path="orders" element={<Orders />} />
        <Route path="orders/:id" element={<OrderDetail />} />
        <Route path="bookings" element={<SeatBookingManagement />} />
        <Route path="admin-seat-booking" element={<AdminSeatBooking />} />
      </Route>
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
      <ToastContainer
        position="top-right"
        autoClose={2500}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="colored"
      />
    </BrowserRouter>
  );
}

export default App;