import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { BookAPI, BorrowsAPI, OrdersAPI } from "../services/api";
import { toast } from "react-toastify";
import { useAuth } from "../contexts/useAuth";
import { useCart } from "../contexts/useCart";
import { useNavigate } from "react-router-dom";

export default function BookDetail() {
  // ================= STATE =================
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [showBorrowPopup, setShowBorrowPopup] = useState(false);
  const navigate = useNavigate();
  
  // State để lưu pickupDate cho validation dueDate
  const [selectedPickupDate, setSelectedPickupDate] = useState('');

  const requireLoginToast = () => {
    toast.info(
      <div>
        <p>Bạn cần đăng nhập để sử dụng chức năng này</p>
        <button
          onClick={() => navigate("/login")}
          className="mt-2 px-3 py-1 bg-blue-500 text-white rounded"
        >
          Đi đến đăng nhập
        </button>
      </div>,
      { autoClose: 4000 }
    );
  };

  // Helper: ngày hôm sau
  const getNextDay = (dateStr) => {
    const date = new Date(dateStr);
    date.setDate(date.getDate() + 1);
    return date.toISOString().split('T')[0];
  };

  // Fetch book detail
  const fetchBook = useCallback(async () => {
    try {
      setLoading(true);
      const res = await BookAPI.getById(id);
      setBook(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Lỗi khi tải sách");
    } finally {
      setLoading(false);
    }
  }, [id]); 

  useEffect(() => {
    fetchBook();
  }, [fetchBook]);

  // ================= HANDLE BORROW =================
  const handleBorrowSubmit = async (e) => {
    e.preventDefault();

    const form = e.target;
    const pickupDate = form.pickupDate.value;
    const dueDate = form.dueDate.value;

    // Frontend validation bổ sung (phòng trường hợp min bị bypass)
    if (pickupDate && new Date(dueDate) <= new Date(pickupDate)) {
      toast.error("Hạn trả phải lớn hơn ngày đến lấy");
      return;
    }
    if (!pickupDate && new Date(dueDate) <= new Date()) {
      toast.error("Hạn trả phải lớn hơn ngày hiện tại");
      return;
    }

    try {
      await BorrowsAPI.createBorrow({
        bookId: book._id,
        quantity: Number(form.quantity.value),
        pickupDate: pickupDate,
        pickupSession: form.pickupSession.value,
        dueDate: dueDate,
      });

      toast.success(`Bạn đã mượn ${form.quantity.value} cuốn ${book.title}`);
      setShowBorrowPopup(false);
      fetchBook();
    } catch (err) {
      toast.error(err.response?.data?.message || "Mượn sách thất bại");
    }
  };

  // Hàm reset state khi đóng popup
  const closePopup = () => {
    setShowBorrowPopup(false);
    setSelectedPickupDate('');
  };

  if (loading) return (
    <div className="bg-[#FBEFEF] min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500 mx-auto"></div>
        <p className="mt-4 text-gray-600">Đang tải...</p>
      </div>
    </div>
  );
  
  if (!book) return (
    <div className="bg-[#FBEFEF] min-h-screen flex items-center justify-center">
      <p className="text-gray-500">Không tìm thấy sách</p>
    </div>
  );

  // ================= RENDER =================
  return (
    <div className="bg-[#FBEFEF] min-h-screen py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Nút quay lại - Responsive */}
        <button
          onClick={() => window.history.back()}
          className="mb-4 sm:mb-6 px-3 sm:px-4 py-1.5 sm:py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition text-sm sm:text-base flex items-center gap-2"
        >
          ← Quay lại
        </button>
        
        {/* BOOK DETAIL CARD */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          
          {/* Grid responsive: 1 cột trên mobile, 2 cột trên tablet/desktop */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 p-4 sm:p-6 md:p-8">
            
            {/* ẢNH BÌA - Responsive */}
            <div className="flex justify-center items-start">
              <div className="w-full max-w-sm md:max-w-full">
                {book.coverImage ? (
                  <img
                    src={book.coverImage}
                    alt={book.title}
                    className="w-full h-auto max-h-96 object-cover rounded-lg shadow-md"
                  />
                ) : (
                  <div className="w-full h-64 md:h-96 bg-gray-100 rounded-lg flex items-center justify-center">
                    <span className="text-gray-400">No Image</span>
                  </div>
                )}
                
                {/* Badges - HOT, Bán, Mượn */}
                <div className="flex flex-wrap gap-2 mt-4 justify-center md:justify-start">
                  {book.isHot && (
                    <span className="px-3 py-1 text-xs bg-red-100 text-red-600 rounded-full font-semibold">
                      🔥 HOT
                    </span>
                  )}
                  {book.isForSale && (
                    <span className="px-3 py-1 text-xs bg-green-100 text-green-600 rounded-full font-semibold">
                      📖 Có bán
                    </span>
                  )}
                  {book.isForBorrow && (
                    <span className="px-3 py-1 text-xs bg-blue-100 text-blue-600 rounded-full font-semibold">
                      📚 Có mượn
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* THÔNG TIN SÁCH */}
            <div className="flex flex-col">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-3">
                {book.title}
              </h1>
              
              <p className="text-gray-600 mb-2 flex flex-wrap gap-2">
                <strong className="min-w-17.5">Thể loại:</strong>
                <span>{book.category}</span>
              </p>
              
              <p className="text-gray-600 mb-2 flex flex-wrap gap-2">
                <strong className="min-w-17.5">Tác giả:</strong>
                <span>{book.author}</span>
              </p>
              
              <p className="text-gray-600 mb-4 flex flex-wrap gap-2">
                <strong className="min-w-17.5">Giá:</strong>
                <span className="text-red-500 font-bold text-xl">
                  {book.price?.toLocaleString("vi-VN")}đ
                </span>
              </p>
              
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="flex justify-between items-center border-b pb-2 mb-2">
                  <span className="text-gray-600">Tình trạng:</span>
                  {book.availableQuantity > 0 ? (
                    <span className="text-green-600 font-semibold">
                      ✅ Còn {book.availableQuantity} cuốn
                    </span>
                  ) : (
                    <span className="text-red-600 font-semibold">
                      ❌ Hết hàng
                    </span>
                  )}
                </div>
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Tổng kho: {book.quantity}</span>
                  <span>Đã mượn: {book.borrowedQuantity || 0}</span>
                  {book.soldQuantity > 0 && <span>Đã bán: {book.soldQuantity}</span>}
                </div>
              </div>
              
              {/* MÔ TẢ */}
              {book.description && (
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-700 mb-2">📖 Mô tả:</h3>
                  <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                    {book.description}
                  </p>
                </div>
              )}

              {/* BUTTON ACTIONS - Responsive */}
              <div className="flex flex-col sm:flex-row gap-3 mt-auto">
                <button
                  disabled={!book.isForBorrow || book.availableQuantity === 0}
                  onClick={() => {
                    if (!localStorage.getItem("userToken")) {
                      requireLoginToast();
                      return;
                    }
                    setShowBorrowPopup(true);
                  }}
                  className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
                    book.isForBorrow && book.availableQuantity > 0
                      ? "bg-blue-600 text-white hover:bg-blue-700 active:scale-95"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  📖 Mượn sách
                </button>

                <button
                  disabled={!book.isForSale || book.availableQuantity === 0}
                  onClick={async () => {
                    if (!localStorage.getItem("userToken")) {
                      requireLoginToast();
                      return;
                    }

                    try {
                      await addToCart(book, 1);
                      toast.success(`Đã thêm "${book.title}" vào giỏ hàng`);
                    } catch (err) {
                      console.error(err);
                      toast.error("Thêm vào giỏ thất bại");
                    }
                  }}
                  className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
                    book.isForSale && book.availableQuantity > 0
                      ? "bg-green-500 text-white hover:bg-green-600 active:scale-95"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  🛒 Thêm vào giỏ
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* POPUP MƯỢN - Responsive */}
      {showBorrowPopup && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) closePopup();
          }}
        >
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800">Mượn sách</h2>
              <button
                onClick={closePopup}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleBorrowSubmit} className="p-6 space-y-4">
              {/* TÊN */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Họ tên *
                </label>
                <input
                  type="text"
                  value={`${user?.firstName || ""} ${user?.lastName || ""}`}
                  disabled
                  className="w-full border border-gray-300 rounded-lg p-2.5 bg-gray-50 text-gray-600"
                />
              </div>

              {/* SĐT */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Số điện thoại *
                </label>
                <input
                  type="text"
                  value={user?.phoneNumber || "Chưa cập nhật"}
                  disabled
                  className="w-full border border-gray-300 rounded-lg p-2.5 bg-gray-50 text-gray-600"
                />
              </div>

              {/* NGÀY LẤY */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ngày đến lấy *
                </label>
                <input
                  type="date"
                  name="pickupDate"
                  min={new Date().toISOString().split("T")[0]}
                  required
                  className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onChange={(e) => setSelectedPickupDate(e.target.value)}
                />
              </div>

              {/* BUỔI */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Buổi lấy *
                </label>
                <select
                  name="pickupSession"
                  className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="morning">🌅 Sáng (8:00 - 12:00)</option>
                  <option value="afternoon">🌇 Chiều (13:00 - 18:00)</option>
                </select>
              </div>

              {/* NGÀY TRẢ */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ngày trả *
                </label>
                <input
                  type="date"
                  name="dueDate"
                  min={selectedPickupDate ? getNextDay(selectedPickupDate) : new Date().toISOString().split("T")[0]}
                  required
                  className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {selectedPickupDate ? "Hạn trả phải sau ngày đến lấy ít nhất 1 ngày" : "Hạn trả phải sau ngày hôm nay"}
                </p>
              </div>

              {/* SỐ LƯỢNG */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Số lượng *
                </label>
                <input
                  type="number"
                  name="quantity"
                  min="1"
                  max={book.availableQuantity}
                  defaultValue={1}
                  className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">Có thể mượn tối đa {book.availableQuantity} cuốn</p>
              </div>

              {/* BUTTONS */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={closePopup}
                  className="flex-1 px-4 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition active:scale-95"
                >
                  Xác nhận mượn
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}