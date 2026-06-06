// server/controllers/dashboardController.js
const Book = require("../models/Book");
const User = require("../models/User");
const Order = require("../models/Order");
const Borrow = require("../models/Borrow");

// Helper: Lấy dữ liệu cho 7 ngày gần nhất
const getLast7DaysData = async () => {
  const today = new Date();
  const last7Days = [];

  // Tạo mảng 7 ngày (từ 6 ngày trước đến hôm nay)
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    date.setHours(0, 0, 0, 0);
    last7Days.push(date);
  }

  // Dữ liệu cho doanh thu và số lượng đơn
  const dailyRevenue = [];
  const dailyOrders = [];

  for (let i = 0; i < last7Days.length; i++) {
    const startOfDay = last7Days[i];
    const endOfDay = new Date(startOfDay);
    endOfDay.setHours(23, 59, 59, 999);

    // Lọc các đơn hàng đã hoàn thành (delivered hoặc pickedup) trong ngày
    const completedOrders = await Order.find({
      createdAt: { $gte: startOfDay, $lte: endOfDay },
      status: { $in: ["delivered", "pickedup"] },
    });

    const revenue = completedOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    dailyRevenue.push({
      date: startOfDay.toISOString().split('T')[0], // Định dạng YYYY-MM-DD
      revenue: revenue,
    });

    // Tổng số đơn hàng được tạo trong ngày (không phân biệt trạng thái)
    const totalOrders = await Order.countDocuments({
      createdAt: { $gte: startOfDay, $lte: endOfDay },
    });
    dailyOrders.push({
      date: startOfDay.toISOString().split('T')[0],
      count: totalOrders,
    });
  }

  return { dailyRevenue, dailyOrders };
};

exports.getAdminDashboard = async (req, res) => {
  try {
    // 1. Thống kê cơ bản
    const totalBooks = await Book.countDocuments();
    const totalUsers = await User.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalBorrows = await Borrow.countDocuments();

    // 2. Thống kê doanh thu & bán hàng
    // Tổng doanh thu từ các đơn hàng đã hoàn thành (delivered hoặc pickedup)
    const completedOrders = await Order.find({ status: { $in: ["delivered", "pickedup"] } });
    const totalRevenue = completedOrders.reduce((sum, order) => sum + order.totalAmount, 0);

    // Tổng số sách đã bán
    const totalSold = await Book.aggregate([
      { $group: { _id: null, totalSold: { $sum: "$soldQuantity" } } }
    ]);

    // 3. Thống kê mượn sách
    const totalBorrowed = await Book.aggregate([
      { $group: { _id: null, totalBorrowed: { $sum: "$borrowedQuantity" } } }
    ]);

    // 4. Thống kê trạng thái đơn hàng
    const pendingOrders = await Order.countDocuments({ status: "ready" });
    const shippingOrders = await Order.countDocuments({ status: "shipping" });

    // 5. Dữ liệu cho biểu đồ (7 ngày gần nhất)
    const { dailyRevenue, dailyOrders } = await getLast7DaysData();

    // 6. Top 5 sách bán chạy nhất
    const topSellingBooks = await Book.find({ soldQuantity: { $gt: 0 } })
      .sort({ soldQuantity: -1 })
      .limit(5)
      .select("title author soldQuantity coverImage");

    // 7. Top 5 sách được mượn nhiều nhất
    const topBorrowedBooks = await Book.find({ borrowedQuantity: { $gt: 0 } })
      .sort({ borrowedQuantity: -1 })
      .limit(5)
      .select("title author borrowedQuantity coverImage");

    // 8. 5 Đơn hàng mới nhất
    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("user", "firstName lastName email")
      .select("totalAmount status createdAt");

    // 9. 5 Người dùng mới nhất
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select("firstName lastName email createdAt");

    // Trả về tất cả dữ liệu
    res.json({
      stats: {
        totalBooks,
        totalUsers,
        totalOrders,
        totalBorrows,
        totalRevenue,
        totalSold: totalSold[0]?.totalSold || 0,
        totalBorrowed: totalBorrowed[0]?.totalBorrowed || 0,
        pendingOrders,
        shippingOrders,
      },
      charts: {
        dailyRevenue,
        dailyOrders,
      },
      topSellingBooks,
      topBorrowedBooks,
      recentOrders,
      recentUsers,
    });

  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({ message: "Lỗi khi lấy dữ liệu dashboard", error: error.message });
  }
};