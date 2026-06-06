import { Route, Routes, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import BookDetail from "./pages/BookDetail";
import Checkout from "./pages/Checkout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Books from "./pages/Books";
import Profile from "./pages/Profile";
import MySeatBookings from "./pages/MySeatBookings";
import SeatBooking from "./pages/SeatBooking";
import MyBorrows from "./pages/MyBorrows";
import MyPurchases from "./pages/MyPurchases";
import Cart from "./pages/Cart";
import OrderDetail from "./pages/OrderDetail";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Footer from "./components/Footer";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

function App() {
  const location = useLocation();

  // CHỈ redirect khi path BẮT ĐẦU bằng /admin
  useEffect(() => {
  if (location.pathname.startsWith("/admin")) {
    window.location.href = `https://book-haven-81qo.onrender.com/login`;
  }
}, [location.pathname]);

  // Nếu đang ở route /admin thì hiển thị loading (chờ redirect)
  if (location.pathname.startsWith("/admin")) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FBEFEF]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Đang chuyển hướng đến Admin...</p>
        </div>
      </div>
    );
  }

  // KHÔNG được redirect các route khác, để React Router xử lý bình thường
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/books" element={<Books />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />{" "}
        <Route path="/reset-password" element={<ResetPassword />} />{" "}
        <Route path="buy/:id" element={<Checkout />} />
        <Route path="borrow/:id" element={<Checkout />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/my-seat-bookings" element={<MySeatBookings />} />
        <Route path="/seat-bookings" element={<SeatBooking />} />
        <Route path="/my-borrows" element={<MyBorrows />} />
        <Route path="/my-purchases" element={<MyPurchases />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/my-purchases/:id" element={<OrderDetail />} />
      </Routes>
      <ToastContainer
        position="top-right"
        autoClose={2500}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="colored"
      />
      <Footer />
    </>
  );
}

export default App;