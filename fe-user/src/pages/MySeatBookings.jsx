import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import seatService from "../services/seatService";
import "./MySeatBookings.css";

const MySeatBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [filter, setFilter] = useState("active");

  // ================= FETCH =================
  const fetchMyBookings = async () => {
    try {
      const res = await seatService.getMyBookings();
      setBookings(res.data.data || []);
    } catch (error) {
      toast.error("Không thể tải danh sách", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyBookings();
  }, []);

  // ================= ACTION =================
  const handleCancel = async (bookingId) => {
    if (cancellingId === bookingId) return;
    if (!window.confirm("Bạn có chắc muốn hủy?")) return;

    setCancellingId(bookingId);
    try {
      await seatService.cancelUserBooking(bookingId);
      toast.success("Hủy thành công!");
      await fetchMyBookings();
    } catch (error) {
      toast.error("Hủy thất bại", error);
    } finally {
      setCancellingId(null);
    }
  };

  // ================= FORMAT =================
  const formatDate = (date) =>
    new Date(date).toLocaleDateString("vi-VN");

  const formatPrice = (price) =>
    price?.toLocaleString() + "đ";

  // ================= FILTER =================
  const FILTERS = [
    { key: "active", label: "Đang đặt" },
    { key: "cancelled", label: "Đã hủy" },
    { key: "all", label: "Tất cả" },
  ];

  const filteredBookings = bookings.filter((b) => {
    if (filter === "all") return true;
    if (filter === "cancelled") return b.status === "cancelled";
    return b.status === "confirmed";
  });

  // ================= STATS =================
  const stats = {
    active: bookings.filter(b => b.status === "confirmed").length,
    cancelled: bookings.filter(b => b.status === "cancelled").length,
    total: bookings.length,
  };

  // ================= LOADING =================
  if (loading) {
    return (
      <div className="my-seat-bookings">
        <div className="container">
          <div className="loading">Đang tải...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="my-seat-bookings">
      <div className="container">

        {/* HEADER */}
        <div className="page-header">
          <h1 className="page-title">🪑 Đặt chỗ của tôi</h1>
        </div>

        {/* STATS */}
        <div className="seat-stats">
          <div className="stat-card">
            <div className="stat-value">{stats.active}</div>
            <div className="stat-label">Đang đặt</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.cancelled}</div>
            <div className="stat-label">Đã hủy</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Tổng</div>
          </div>
        </div>

        {/* FILTER */}
        <div className="filters">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              className={filter === f.key ? "active" : ""}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* EMPTY */}
        {filteredBookings.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🪑</div>
            <p>Không có dữ liệu</p>
          </div>
        ) : (
          <div className="bookings-list">
            {filteredBookings.map((booking) => (
              <div
                key={booking._id}
                className={`booking-card ${
                  booking.status === "confirmed" ? "active" : ""
                }`}
              >

                {/* HEADER */}
                <div className="booking-header">
                  <div className="booking-id-wrapper">
                    <span className="booking-id">
                      #{booking._id.slice(-6)}
                    </span>

                    {booking.status === "confirmed" && (
                      <span className="active-badge">Đã xác nhận</span>
                    )}

                    {booking.status === "cancelled" && (
                      <span className="status-badge status-cancelled">
                        Đã hủy
                      </span>
                    )}
                  </div>

                  <div className="booking-date">
                    {formatDate(booking.bookingDate)}
                  </div>
                </div>

                {/* INFO */}
                <div className="booking-info">

                  <div className="info-row">
                    <span className="label">Ghế:</span>
                    <span className="value">
                      {booking.seat?.seatNumber}
                    </span>
                  </div>

                  <div className="info-row">
                    <span className="label">Giờ:</span>
                    <span className="value">
                      {booking.startTime} - {booking.endTime}
                    </span>
                  </div>

                  <div className="info-row">
                    <span className="label">Thành tiền:</span>
                    <span className="value price">
                      {formatPrice(booking.totalAmount)}
                    </span>
                  </div>

                </div>

                {/* ACTION */}
                {booking.status === "confirmed" && (
                  <div className="booking-actions">
                    <button
                      className="btn-cancel"
                      disabled={cancellingId === booking._id}
                      onClick={() => handleCancel(booking._id)}
                    >
                      {cancellingId === booking._id
                        ? "Đang xử lý..."
                        : "Hủy"}
                    </button>
                  </div>
                )}

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default MySeatBookings;