import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// === IMPORT CÁC TRANG CỦA DỰ ÁN HTV AMS ===
import LoginPage from "./pages/LoginPage";
import AdminLayout from "./layouts/AdminLayout";
import UserManagement from "./pages/UserManagement"; 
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
import PriceManagement from "./pages/PriceManagement";
import BlockManagement from './pages/BlockManagement';
import PriorityPolicyManagement from './pages/PriorityPolicyManagement';
import ContractManagement from './pages/ContractManagement';
import BookManagement from './pages/BookManagement'; // Sửa lại đường dẫn nếu em để ở thư mục khác
import DailySchedule from './pages/DailySchedule';

function AppContent() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<Navigate to="/login" />} />
      
      <Route path="/admin" element={<AdminLayout />}>
        {/* Mặc định khi vào /admin sẽ bay thẳng vào trang Quản lý Hợp đồng (Vì em lỡ xóa trang Dashboard rồi) */}
        <Route index element={<Navigate to="contracts" />} />
        
        {/* --- CÁC ROUTE NGHIỆP VỤ --- */}
        <Route path="users" element={<UserManagement />} />
        <Route path="permissions" element={<PermissionManagement />} />
        <Route path="day-periods" element={<DayPeriodManagement />} />
        <Route path="channels" element={<ChannelManagement />} />
        <Route path="block-groups" element={<BlockGroupManagement />} />
        <Route path="customer-groups" element={<CustomerGroupManagement />} />
        <Route path="customers" element={<CustomerManagement />} />
        <Route path="product-groups" element={<ProductGroupManagement />} />
        <Route path="productions" element={<ProductionManagement />} />
        <Route path="products" element={<ProductPage />} />
        <Route path="contents" element={<ContentsPage />} />
        <Route path="ad-types" element={<AdTypeManagement />} />
        <Route path="ad-type-prices" element={<AdTypePriceManagement />} />
        <Route path="tapes" element={<TapeManagement />} />
        <Route path="price-tape-customers" element={<PriceTapeCustomerManagement />} />
        <Route path="tape-name-tns" element={<TapeNameTNSManagement />} />
        <Route path="prices" element={<PriceManagement />} />
        <Route path="blocks" element={<BlockManagement />} />
        <Route path="priority-policies" element={<PriorityPolicyManagement />} />
        <Route path="contracts" element={<ContractManagement />} />
        <Route path="books" element={<BookManagement />} />
        <Route path="daily-schedules" element={<DailySchedule />} />
      </Route>
      
      {/* Nếu gõ đường dẫn bậy bạ sẽ văng về login */}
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