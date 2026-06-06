// fe-admin/src/pages/Dashboard.jsx
import { useEffect, useState } from "react";
import { DashboardAPI } from "../services/api";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { 
  BookOpen, 
  Users, 
  ShoppingCart, 
  Library, 
  DollarSign, 
  TrendingUp, 
  Clock, 
  Truck,
  BookMarked,
  UserPlus,
  Package
} from "lucide-react";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await DashboardAPI.getDashboard();
        setData(res);
      } catch (error) {
        console.error("Failed to load dashboard:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return <div className="p-6 text-center text-red-500">Không thể tải dữ liệu dashboard</div>;
  }

  const { stats, charts, topSellingBooks, topBorrowedBooks, recentOrders, recentUsers } = data;

  // Format số tiền
  const formatCurrency = (value) => {
    return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-gray-800">Tổng quan</h1>

      {/* Stats Grid - 8 thẻ chính */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          icon={<BookOpen className="h-6 w-6 text-blue-600" />}
          title="Tổng sách"
          value={stats.totalBooks}
          color="bg-blue-50"
        />
        <StatCard
          icon={<Users className="h-6 w-6 text-green-600" />}
          title="Người dùng"
          value={stats.totalUsers}
          color="bg-green-50"
        />
        <StatCard
          icon={<ShoppingCart className="h-6 w-6 text-purple-600" />}
          title="Đơn hàng"
          value={stats.totalOrders}
          color="bg-purple-50"
        />
        <StatCard
          icon={<Library className="h-6 w-6 text-orange-600" />}
          title="Lượt mượn"
          value={stats.totalBorrows}
          color="bg-orange-50"
        />
        <StatCard
          icon={<DollarSign className="h-6 w-6 text-emerald-600" />}
          title="Doanh thu"
          value={formatCurrency(stats.totalRevenue)}
          color="bg-emerald-50"
        />
        <StatCard
          icon={<TrendingUp className="h-6 w-6 text-indigo-600" />}
          title="Sách đã bán"
          value={stats.totalSold}
          color="bg-indigo-50"
        />
        <StatCard
          icon={<BookMarked className="h-6 w-6 text-rose-600" />}
          title="Đang mượn"
          value={stats.totalBorrowed}
          color="bg-rose-50"
        />
        <StatCard
          icon={<Clock className="h-6 w-6 text-yellow-600" />}
          title="Chờ xử lý"
          value={stats.pendingOrders}
          subValue={`+${stats.shippingOrders} đang giao`}
          color="bg-yellow-50"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Doanh thu 7 ngày */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-green-600" />
            Doanh thu 7 ngày qua
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={charts.dailyRevenue}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Legend />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#10b981"
                strokeWidth={2}
                name="Doanh thu"
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Số đơn hàng 7 ngày */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Package className="h-5 w-5 text-blue-600" />
            Số đơn hàng 7 ngày qua
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={charts.dailyOrders}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#3b82f6" name="Số đơn" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Lists Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top sách bán chạy */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b bg-gray-50">
            <h2 className="font-semibold text-gray-800">📈 Top 5 sách bán chạy nhất</h2>
          </div>
          <div className="divide-y">
            {topSellingBooks.map((book, idx) => (
              <div key={book._id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-gray-400 w-6">#{idx + 1}</span>
                  <div>
                    <p className="font-medium text-gray-800">{book.title}</p>
                    <p className="text-sm text-gray-500">{book.author}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold text-green-600">{book.soldQuantity}</span>
                  <span className="text-sm text-gray-500 ml-1">cuốn</span>
                </div>
              </div>
            ))}
            {topSellingBooks.length === 0 && (
              <div className="p-8 text-center text-gray-400">Chưa có dữ liệu</div>
            )}
          </div>
        </div>

        {/* Top sách mượn nhiều */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b bg-gray-50">
            <h2 className="font-semibold text-gray-800">📖 Top 5 sách được mượn nhiều nhất</h2>
          </div>
          <div className="divide-y">
            {topBorrowedBooks.map((book, idx) => (
              <div key={book._id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-gray-400 w-6">#{idx + 1}</span>
                  <div>
                    <p className="font-medium text-gray-800">{book.title}</p>
                    <p className="text-sm text-gray-500">{book.author}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold text-blue-600">{book.borrowedQuantity}</span>
                  <span className="text-sm text-gray-500 ml-1">lượt</span>
                </div>
              </div>
            ))}
            {topBorrowedBooks.length === 0 && (
              <div className="p-8 text-center text-gray-400">Chưa có dữ liệu</div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Đơn hàng mới nhất */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b bg-gray-50">
            <h2 className="font-semibold text-gray-800">🛒 Đơn hàng mới nhất</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Khách hàng</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Tổng tiền</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Trạng thái</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Ngày</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50">
                    <td className="px-4 py-2 text-sm text-gray-700">
                      {order.user?.firstName} {order.user?.lastName}
                    </td>
                    <td className="px-4 py-2 text-sm font-medium text-green-600">
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td className="px-4 py-2 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium
                        ${order.status === "delivered" || order.status === "pickedup" ? "bg-green-100 text-green-700" : ""}
                        ${order.status === "shipping" ? "bg-blue-100 text-blue-700" : ""}
                        ${order.status === "ready" ? "bg-yellow-100 text-yellow-700" : ""}
                        ${order.status === "cancelled" || order.status === "expired" ? "bg-red-100 text-red-700" : ""}
                      `}>
                        {order.status === "ready" && "Chờ xử lý"}
                        {order.status === "shipping" && "Đang giao"}
                        {order.status === "delivered" && "Đã giao"}
                        {order.status === "pickedup" && "Đã lấy"}
                        {order.status === "cancelled" && "Đã hủy"}
                        {order.status === "expired" && "Quá hạn"}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString("vi-VN")}
                    </td>
                  </tr>
                ))}
                {recentOrders.length === 0 && (
                  <tr><td colSpan="4" className="p-8 text-center text-gray-400">Chưa có đơn hàng</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Người dùng mới nhất */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b bg-gray-50">
            <h2 className="font-semibold text-gray-800">👤 Người dùng mới nhất</h2>
          </div>
          <div className="divide-y">
            {recentUsers.map((user) => (
              <div key={user._id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                <div>
                  <p className="font-medium text-gray-800">
                    {user.firstName} {user.lastName}
                  </p>
                  <p className="text-sm text-gray-500">{user.email}</p>
                </div>
                <div className="text-right text-sm text-gray-400">
                  {new Date(user.createdAt).toLocaleDateString("vi-VN")}
                </div>
              </div>
            ))}
            {recentUsers.length === 0 && (
              <div className="p-8 text-center text-gray-400">Chưa có người dùng mới</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Component thẻ thống kê
function StatCard({ icon, title, value, subValue, color }) {
  return (
    <div className={`${color} rounded-xl p-4 transition-all hover:shadow-md`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-800">{value}</p>
          {subValue && <p className="text-xs text-gray-500 mt-1">{subValue}</p>}
        </div>
        <div className="bg-white p-3 rounded-full shadow-sm">{icon}</div>
      </div>
    </div>
  );
}