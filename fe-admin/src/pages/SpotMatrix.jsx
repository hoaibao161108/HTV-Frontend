import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Save, X, Calendar, LayoutGrid, AlertCircle } from 'lucide-react';

const SpotMatrix = ({ bookInfo, onClose }) => {
    const [days, setDays] = useState([]);
    const [matrix, setMatrix] = useState({}); 
    const [isLoading, setIsLoading] = useState(false);
    const [matrixRows, setMatrixRows] = useState([]);
    
    // --- LẤY NGÀY HIỆN TẠI (Chuẩn múi giờ local) ---
    const getLocalTodayString = () => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };
    const todayStr = getLocalTodayString();

    // 1. Dựng danh sách cột ngày tháng
    useEffect(() => {
        if (bookInfo?.startDate && bookInfo?.endDate) {
            const dateList = [];
            let curr = new Date(bookInfo.startDate);
            const end = new Date(bookInfo.endDate);
            
            while (curr <= end) {
                // Lấy chuỗi YYYY-MM-DD chuẩn múi giờ local cho từng cột
                const yyyy = curr.getFullYear();
                const mm = String(curr.getMonth() + 1).padStart(2, '0');
                const dd = String(curr.getDate()).padStart(2, '0');

                dateList.push({
                    fullDate: `${yyyy}-${mm}-${dd}`,
                    dateNum: curr.getDate(),
                    dayOfWeek: curr.getDay(), 
                });
                curr.setDate(curr.getDate() + 1);
            }
            setDays(dateList);
        }
    }, [bookInfo]);

    // 2. LOAD ĐỒNG THỜI DỮ LIỆU SPOT CŨ VÀ DANH SÁCH SUB-BLOCK THẬT
    useEffect(() => {
        const fetchMatrixData = async () => {
            if (!bookInfo?.bookId) return;
            setIsLoading(true);
            
            // --- GỌI API LẤY DANH SÁCH HÀNG DỌC (SUB BLOCKS) ---
            try {
                const resSubBlocks = await axios.get('http://localhost:8080/api/sub-blocks');
                
                // Hàm cắt chuỗi giờ phút
                const formatTime = (timeStr) => {
                    if (!timeStr) return '';
                    if (timeStr.includes('T')) return timeStr.split('T')[1].substring(0, 5);
                    if (timeStr.includes(' ')) return timeStr.split(' ')[1].substring(0, 5);
                    return timeStr;
                };

                const realRows = resSubBlocks.data.map(sb => ({
                    id: sb.subBlockID || sb.subBlockId || sb.id, 
                    period: `${formatTime(sb.startRange)} - ${formatTime(sb.endRange)}`, 
                    name: sb.displayName || 'Chưa đặt tên',
                    subBlock: sb.printedName || '---'
                }));
                setMatrixRows(realRows);
            } catch (error) {
                console.error("Lỗi API lấy SubBlocks:", error);
            }

            // --- GỌI API LẤY DỮ LIỆU SPOT CŨ ---
            try {
                const resSpots = await axios.get(`http://localhost:8080/api/spots/book/${bookInfo.bookId}`);
                const loadedMatrix = {};
                resSpots.data.forEach(spot => {
                    if(spot.date) {
                        const dateStr = spot.date.split('T')[0]; 
                        const key = `${spot.slotID || spot.slotId || spot.id}_${dateStr}`;
                        loadedMatrix[key] = spot.position;
                    }
                });
                setMatrix(loadedMatrix);
            } catch (error) {
                console.error("Lỗi API lấy Spots cũ:", error);
            }

            setIsLoading(false);
        };

        fetchMatrixData();
    }, [bookInfo]);

    // Handle khi người dùng gõ vào ô (Cell)
    const handleCellChange = (subBlockId, dateStr, value) => {
        const key = `${subBlockId}_${dateStr}`;
        const upperValue = value.toUpperCase(); 
        
        setMatrix(prev => {
            const newMatrix = { ...prev };
            if (!upperValue) {
                delete newMatrix[key];
            } else {
                newMatrix[key] = upperValue;
            }
            return newMatrix;
        });
    };

    // Tính tổng số Spot trên 1 hàng (Row)
    const getRowTotal = (subBlockId) => {
        let count = 0;
        days.forEach(d => {
            if (matrix[`${subBlockId}_${d.fullDate}`]) count++;
        });
        return count;
    };

    // 3. GỌI API LƯU TOÀN BỘ MA TRẬN XUỐNG DB
    const handleSaveMatrix = async () => {
        const spotsToSave = [];
        
        Object.keys(matrix).forEach(key => {
            const [subBlockId, dateStr] = key.split('_');
            const position = matrix[key];
            
            spotsToSave.push({
                bookId: bookInfo.bookId,
                slotId: parseInt(subBlockId), 
                date: `${dateStr}T12:00:00`, // CHỐNG LỆCH MÚI GIỜ
                position: position,
                isStatus: 1 
            });
        });

        try {
            setIsLoading(true);
            // Sửa lại endpoint khớp với Backend nếu cần thiết (để ý tên mapping API của em)
            await axios.post(`http://localhost:8080/api/spots/matrix-save?bookId=${bookInfo.bookId}`, spotsToSave);
            alert("Đã lưu thành công Ma Trận Phát Sóng!");
            onClose(); 
        } catch (error) {
            console.error(error);
            // BẮT LỖI TỪ BACKEND
            let errorMsg = "Có lỗi xảy ra khi lưu ma trận!";
            if (error.response && error.response.data) {
                errorMsg = typeof error.response.data === 'string' 
                    ? error.response.data 
                    : (error.response.data.message || errorMsg);
            }
            alert(`⚠️ KHÔNG THỂ LƯU LỊCH CHẠY:\n${errorMsg}`);
        } finally {
            setIsLoading(false);
        }
    };

    const weekDayLabels = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

    return (
        <div className="fixed inset-0 bg-slate-900/80 flex items-center justify-center z-[100] backdrop-blur-sm">
            <div className="bg-white w-full h-full max-w-[100vw] max-h-[100vh] flex flex-col">
                
                {/* --- HEADER --- */}
                <div className="bg-blue-800 p-4 text-white flex justify-between items-center shrink-0 shadow-md">
                    <div className="flex items-center gap-4">
                        <div className="bg-blue-600/50 p-2 rounded-lg"><LayoutGrid size={24}/></div>
                        <div>
                            <h3 className="font-extrabold text-xl">MA TRẬN BOOKING SPOT (CHI TIẾT)</h3>
                            <p className="text-blue-200 text-sm font-medium mt-0.5 flex items-center gap-2">
                                <Calendar size={14}/> Lịch áp dụng: {bookInfo?.startDate?.substring(0,10)} đến {bookInfo?.endDate?.substring(0,10)}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button onClick={onClose} className="px-5 py-2.5 bg-blue-700 hover:bg-blue-600 rounded-lg font-bold text-sm transition-colors flex items-center gap-2">
                            <X size={18}/> Đóng
                        </button>
                        <button onClick={handleSaveMatrix} disabled={isLoading} className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-white rounded-lg font-bold text-sm shadow-lg transition-colors flex items-center gap-2 disabled:opacity-50">
                            <Save size={18}/> {isLoading ? 'Đang tải...' : 'Lưu Lịch Chạy'}
                        </button>
                    </div>
                </div>

                {/* --- BẢNG MATRIX (SCROLL TỰ DO) --- */}
                <div className="flex-1 overflow-auto bg-slate-100 p-4 relative">
                    {isLoading && (
                        <div className="absolute inset-0 bg-white/50 flex items-center justify-center z-50">
                            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
                        </div>
                    )}
                    <div className="bg-white shadow-md border border-slate-300 rounded-xl overflow-hidden max-w-max min-w-full">
                        <table className="border-collapse text-xs whitespace-nowrap w-full">
                            <thead className="sticky top-0 z-20 bg-slate-50 shadow-sm">
                                
                                {/* Dòng Tiêu đề Header */}
                                <tr>
                                    <th className="sticky left-0 z-30 bg-slate-100 border border-slate-300 p-2 w-32 border-t-4 border-t-green-500 font-bold text-slate-700 text-center">Khung giờ</th>
                                    <th className="sticky left-32 z-30 bg-slate-100 border border-slate-300 p-2 w-48 border-t-4 border-t-green-500 font-bold text-slate-700 text-center">Tên hiển thị QC</th>
                                    <th className="sticky left-[320px] z-30 bg-slate-100 border border-slate-300 p-2 w-64 border-t-4 border-t-green-500 font-bold text-slate-700 text-center">Block phụ (Printed Name)</th>
                                    <th className="sticky left-[576px] z-30 bg-amber-100 border border-amber-300 p-2 w-16 border-t-4 border-t-amber-500 font-black text-amber-800 text-center shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">Số Spot</th>
                                    
                                    {days.map((d, i) => {
                                        const isPastDate = d.fullDate < todayStr;
                                        return (
                                        <th key={i} className={`border border-slate-300 p-1 w-10 text-center border-t-4 border-t-rose-500 ${isPastDate ? 'bg-slate-200 text-slate-400' : (d.dayOfWeek === 0 || d.dayOfWeek === 6 ? 'bg-rose-50 text-rose-700' : 'bg-slate-50')}`}>
                                            <div className="font-black text-sm">{d.dateNum}</div>
                                            <div className="text-[10px] font-medium opacity-70">{weekDayLabels[d.dayOfWeek]}</div>
                                        </th>
                                    )})}
                                </tr>
                            </thead>
                            
                            <tbody>
                                {matrixRows.map((row) => (
                                    <tr key={row.id} className="hover:bg-blue-50/50 group">
                                        
                                        <td className="sticky left-0 z-10 bg-white border border-slate-200 p-2 text-slate-600 font-semibold group-hover:bg-blue-50 text-center">
                                            {row.period}
                                        </td>
                                        <td className="sticky left-32 z-10 bg-white border border-slate-200 p-2 font-bold text-slate-800 group-hover:bg-blue-50 truncate max-w-[12rem]">
                                            {row.name}
                                        </td>
                                        <td className="sticky left-[320px] z-10 bg-white border border-slate-200 p-2 text-slate-700 group-hover:bg-blue-50 truncate max-w-[16rem]">
                                            {row.subBlock}
                                        </td>
                                        
                                        <td className="sticky left-[576px] z-10 bg-amber-50 border border-amber-200 p-2 text-center font-black text-amber-700 text-sm group-hover:bg-amber-100 transition-colors shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                                            {getRowTotal(row.id) > 0 ? getRowTotal(row.id) : ''}
                                        </td>
                                        
                                        {/* Ô Nhập liệu (Cell - Matrix Input) */}
                                        {days.map((d, i) => {
                                            const cellKey = `${row.id}_${d.fullDate}`;
                                            const isWeekend = d.dayOfWeek === 0 || d.dayOfWeek === 6;
                                            
                                            // --- ĐÂY CHÍNH LÀ NƠI KIỂM TRA QUÁ KHỨ ---
                                            const isPastDate = d.fullDate < todayStr;
                                            
                                            return (
                                                <td key={i} className={`border border-slate-200 p-0 ${isPastDate ? 'bg-slate-100' : (isWeekend ? 'bg-slate-50' : 'bg-white')}`}>
                                                    <input 
                                                        type="text" 
                                                        maxLength={2}
                                                        value={matrix[cellKey] || ''}
                                                        onChange={(e) => handleCellChange(row.id, d.fullDate, e.target.value)}
                                                        disabled={isPastDate} // KHÓA Ô NẾU LÀ NGÀY QUÁ KHỨ
                                                        title={isPastDate ? "Ngày trong quá khứ không thể thêm Spot" : ""}
                                                        placeholder={isPastDate ? "-" : ""}
                                                        className={`w-full h-10 text-center font-bold text-sm outline-none uppercase transition-all min-w-[40px]
                                                            ${isPastDate 
                                                                ? 'bg-slate-200 text-slate-400 cursor-not-allowed border-none shadow-inner' 
                                                                : 'bg-transparent text-slate-800 focus:ring-2 focus:ring-inset focus:ring-blue-500 focus:bg-blue-100'
                                                            }
                                                        `}
                                                    />
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                                {matrixRows.length === 0 && !isLoading && (
                                    <tr>
                                        <td colSpan={days.length + 4} className="p-10 text-center text-slate-500 font-medium bg-white">
                                            Chưa có dữ liệu SubBlock (Khung quảng cáo) nào trong hệ thống.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    
                    <div className="mt-4 flex items-center gap-2 text-slate-500 font-medium text-sm">
                        <AlertCircle size={16} className="text-blue-500 shrink-0"/>
                        <span>Ghi chú: Nhập vị trí ưu tiên (VD: A, B, 1, 2, D...) vào các ô. Các ô trống sẽ tự động bị bỏ qua. <strong>Cột màu xám là ngày quá khứ bị khóa.</strong></span>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default SpotMatrix;