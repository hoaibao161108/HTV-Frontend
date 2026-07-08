import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import axios from 'axios';
import { Calendar, Search,Download, MousePointerClick, CalendarDays, Lock, Unlock, Printer, X, Save, ListVideo, Tv } from 'lucide-react';

const API_SCHEDULE = 'http://localhost:8080/api/daily-schedules'; 
// API cho bảng chi tiết (Sếp sẽ làm SP cho cái này sau)
const API_SCHEDULE_DETAIL = 'http://localhost:8080/api/daily-schedule-details'; 

const DailySchedule = () => {
    // ==== STATE: DANH SÁCH TỔNG ====
    const [schedules, setSchedules] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    
    // ==== STATE: BỘ LỌC ====
    const [filter, setFilter] = useState({
        fromDate: '',
        toDate: ''
    });

    // ==== STATE: MODAL CHI TIẾT LỊCH PHÁT SÓNG ====
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [selectedSchedule, setSelectedSchedule] = useState(null); // Lưu thông tin Kênh + Ngày được click
    const [scheduleDetails, setScheduleDetails] = useState([]); // Lưu dữ liệu mảng chi tiết
    const [isDetailLoading, setIsDetailLoading] = useState(false);

    // Mặc định load ngày đầu tháng -> cuối tháng
    useEffect(() => {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const firstDay = `${yyyy}-${mm}-01`;
        const lastDay = new Date(yyyy, today.getMonth() + 1, 0).toISOString().split('T')[0];
        setFilter({ fromDate: firstDay, toDate: lastDay });
    }, []);

    // ==== HANDLERS DANH SÁCH TỔNG ====
    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilter(prev => ({ ...prev, [name]: value }));
    };

   const handleSearch = async () => {
        if (!filter.fromDate || !filter.toDate) return alert("Vui lòng chọn đầy đủ Từ ngày và Đến ngày!");
        if (filter.fromDate > filter.toDate) return alert("Từ ngày không được lớn hơn Đến ngày!");

        setIsLoading(true);
        try {
            // GỌI THẲNG XUỐNG API SPRING BOOT
            const response = await axios.get(`${API_SCHEDULE}?fromDate=${filter.fromDate}&toDate=${filter.toDate}`);
            setSchedules(response.data || []);
            setIsLoading(false);
        } catch (error) {
            console.error("Lỗi:", error);
            alert("Không thể kết nối đến máy chủ. Vui lòng kiểm tra lại Backend!");
            setIsLoading(false);
            setSchedules([]);
        }
    };

    // === ĐÃ SỬA: xuất Excel thật thay vì chỉ alert() ===
    const handlePrintSchedule = (row) => {
        const exportData = [{
            "ChannelID": row.channelId || row.channelID,
            "Kênh": row.code,
            "Ngày": row.date,
            "Tình trạng": row.isClock === 1 ? (row.stastus || 'Đã khóa') : (row.stastus || 'Chưa khóa'),
            "TL (Giây)": row.tl
        }];

        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "LichPhatSong");
        XLSX.writeFile(workbook, `LichPhatSong_${row.code}_${row.date}.xlsx`);
    };

    // ==== HANDLERS: XỬ LÝ MỞ CHI TIẾT (ĐÚNG YÊU CẦU CỦA SẾP) ====
   const handleSelectRow = async (row) => {
        setSelectedSchedule(row);
        setIsDetailModalOpen(true);
        setIsDetailLoading(true);

        try {
            // GỌI THẲNG XUỐNG API SPRING BOOT
            const res = await axios.get(`${API_SCHEDULE_DETAIL}?channelId=${row.channelId}&date=${row.date}`);
            
            // Xử lý dữ liệu trả về để tô màu dòng (VD: chứa chữ "Quảng Cáo" thì highlight xanh)
            const formattedData = (res.data || []).map(item => ({
                ...item,
                isHighlight: item.tapeName?.toLowerCase().includes("quảng cáo") || item.tapeName?.toLowerCase().includes("cuối cut")
            }));

            setScheduleDetails(formattedData);
            setIsDetailLoading(false);
        } catch (error) {
            console.error("Lỗi tải chi tiết:", error);
            alert("Không thể tải chi tiết lịch phát sóng từ máy chủ!");
            setIsDetailLoading(false);
            setScheduleDetails([]);
        }
    };

    return (
        <div className="p-6 bg-slate-50 min-h-screen font-sans">
            {/* --- HEADER TỔNG --- */}
            <div className="bg-blue-800 rounded-t-xl p-5 text-white shadow-md flex items-center gap-3">
                <div className="bg-blue-700 p-2 rounded-lg"><CalendarDays size={24}/></div>
                <h2 className="text-xl font-extrabold tracking-wide uppercase">Lịch phát sóng hàng ngày</h2>
            </div>

            {/* --- THANH TÌM KIẾM --- */}
            <div className="bg-white p-5 border-x border-b border-slate-200 rounded-b-xl shadow-sm flex flex-wrap items-end gap-6 mb-6">
                <div><label className="block text-sm font-bold text-slate-700 mb-2">Từ ngày:</label><input type="date" name="fromDate" value={filter.fromDate} onChange={handleFilterChange} className="px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-medium text-slate-800"/></div>
                <div><label className="block text-sm font-bold text-slate-700 mb-2">Đến ngày:</label><input type="date" name="toDate" value={filter.toDate} onChange={handleFilterChange} className="px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-medium text-slate-800"/></div>
                <button onClick={handleSearch} disabled={isLoading} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg shadow-md font-bold flex items-center gap-2 transition-colors disabled:opacity-50">
                    {isLoading ? <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div> : <Search size={18} strokeWidth={2.5} />} {isLoading ? 'Đang tìm...' : 'Tìm kiếm'}
                </button>
            </div>

            {/* --- BẢNG DANH SÁCH TỔNG --- */}
            <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
                <div className="bg-slate-50 border-b border-slate-200 px-5 py-3 text-sm text-slate-600 font-medium flex items-center gap-2">
                    <MousePointerClick size={16} className="text-blue-500" />
                    <i>Mẹo: Nhấn nút <strong>CHỌN</strong> hoặc <strong>Click đúp</strong> vào một dòng để hiển thị bảng CHI TIẾT.</i>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left whitespace-nowrap">
                        <thead className="bg-slate-100 border-b border-slate-200 text-slate-800 text-sm font-extrabold uppercase">
                            <tr>
                                <th className="px-6 py-4 w-24">ChannelID</th><th className="px-6 py-4 w-32">Kênh</th><th className="px-6 py-4 w-40 text-center">Ngày</th>
                                <th className="px-6 py-4">Tình trạng</th><th className="px-6 py-4 w-24 text-right">TL (Giây)</th><th className="px-6 py-4 w-32 text-center">In Lịch</th>
                                <th className="px-6 py-4 w-32 text-center border-l border-slate-200 bg-blue-50/50">Hành động</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm font-medium">
                            {schedules.map((row, index) => (
                                <tr key={index} onDoubleClick={() => handleSelectRow(row)} className="hover:bg-blue-50/60 transition-colors cursor-pointer group">
                                    <td className="px-6 py-4 text-slate-500">{row.channelId || row.channelID}</td>
                                    <td className="px-6 py-4"><span className="font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded border border-slate-200">{row.code}</span></td>
                                    <td className="px-6 py-4 text-center font-bold text-indigo-700"><div className="flex items-center justify-center gap-1.5"><Calendar size={14}/> {row.date}</div></td>
                                    <td className="px-6 py-4">{row.isClock === 1 ? <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-full font-bold text-xs"><Lock size={12}/> {row.stastus || 'Đã khóa'}</span> : <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full font-bold text-xs"><Unlock size={12}/> {row.stastus || 'Chưa khóa'}</span>}</td>
                                    <td className="px-6 py-4 text-right font-black text-slate-700">{row.tl}</td>
                                    <td className="px-6 py-4 text-center">
                                        <button onClick={(e)=>{e.stopPropagation(); handlePrintSchedule(row);}} className="px-4 py-1.5 bg-emerald-50 border border-emerald-300 text-emerald-700 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center mx-auto gap-1.5"><Printer size={14}/> IN LỊCH</button>
                                    </td>
                                    <td className="px-6 py-4 text-center border-l border-slate-50">
                                        <button onClick={(e)=>{e.stopPropagation(); handleSelectRow(row);}} className="px-4 py-1.5 bg-white border-2 border-blue-200 text-blue-700 hover:bg-blue-600 hover:text-white hover:border-blue-600 rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center mx-auto gap-1.5 opacity-90 group-hover:opacity-100"><MousePointerClick size={14}/> CHỌN</button>
                                    </td>
                                </tr>
                            ))}
                            {schedules.length === 0 && !isLoading && <tr><td colSpan="7" className="px-6 py-12 text-center text-slate-500"><Search size={40} className="mx-auto mb-3 opacity-20" /><p className="font-semibold">Vui lòng chọn ngày và bấm Tìm kiếm để xem Lịch phát sóng.</p></td></tr>}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ========================================================= */}
            {/* === MODAL CHI TIẾT LỊCH PHÁT SÓNG (BẢNG RỘNG FULL MÀN) === */}
            {/* ========================================================= */}
            {isDetailModalOpen && (
                <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-50 p-2 lg:p-6">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-[100vw] h-full max-h-[100vh] flex flex-col border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        
                        {/* Header Modal */}
                        <div className="bg-blue-800 p-4 text-white flex justify-between items-center shrink-0 border-b border-blue-900">
                            <div className="flex items-center gap-4">
                                <div className="bg-blue-700 p-2.5 rounded-lg"><ListVideo size={24} className="text-blue-100"/></div>
                                <div>
                                    <h3 className="font-extrabold text-lg uppercase tracking-wide">CHI TIẾT LỊCH PHÁT SÓNG HÀNG NGÀY</h3>
                                    {selectedSchedule && (
                                        <div className="flex items-center gap-6 mt-1 text-sm font-medium text-blue-200">
                                            <span className="flex items-center gap-1.5"><Tv size={14}/> Kênh: <b className="text-white bg-blue-600 px-2 rounded">{selectedSchedule.code}</b></span>
                                            <span className="flex items-center gap-1.5"><CalendarDays size={14}/> Ngày phát sóng: <b className="text-white bg-blue-600 px-2 rounded">{selectedSchedule.date}</b></span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
    {/* NÚT XUẤT EXCEL MỚI THÊM */}
    <button 
        onClick={() => {
            if (scheduleDetails.length === 0) return alert("Không có dữ liệu để xuất!");
            // Đổi tên các cột tiếng Anh sang tiếng Việt cho đẹp file Excel
            const exportData = scheduleDetails.map(item => ({
                "Buổi": item.period,
                "Thời gian PS": item.timeRange,
                "Symbol": item.symbol,
                "Băng hình": item.tapeName,
                "Hợp đồng": item.contract,
                "Điều khoản": item.section,
                "Block con": item.subBlock,
                "Mã Book": item.bookCode,
                "Mã băng": item.tapeCode,
                "TL (Giây)": item.tl,
                "Vị trí": item.position,
                "Mô tả": item.description,
                "Tình trạng": item.status,
                "isCPP": item.isCPP
            }));
            const worksheet = XLSX.utils.json_to_sheet(exportData);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "ChiTietLich");
            XLSX.writeFile(workbook, `LichPhatSong_${selectedSchedule.code}_${selectedSchedule.date}.xlsx`);
        }}
        className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-md transition-colors"
    >
        <Download size={16}/> Xuất Excel
    </button>

    <button onClick={()=>setIsDetailModalOpen(false)} className="bg-blue-700 hover:bg-rose-500 hover:text-white p-2 rounded-lg transition-colors">
        <X size={20} strokeWidth={2.5}/>
    </button>
</div>
                        </div>

                        {/* Content Bảng siêu rộng */}
                        <div className="flex-1 overflow-auto bg-slate-100 p-4 relative">
                            {isDetailLoading ? (
                                <div className="absolute inset-0 bg-white/60 flex items-center justify-center z-10">
                                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
                                </div>
                            ) : (
                                <div className="bg-white border border-slate-300 shadow-sm min-w-max">
                                    <table className="w-full text-xs text-left whitespace-nowrap">
                                        <thead className="bg-slate-100 border-b border-slate-300 text-slate-800 font-bold sticky top-0 z-20 shadow-sm">
                                            <tr>
                                                <th className="p-2 border-r border-slate-200 text-center">Buổi</th>
                                                <th className="p-2 border-r border-slate-200 text-center">Thời gian PS</th>
                                                <th className="p-2 border-r border-slate-200 text-center">Symbol</th>
                                                <th className="p-2 border-r border-slate-200">Băng hình</th>
                                                <th className="p-2 border-r border-slate-200">Hợp đồng</th>
                                                <th className="p-2 border-r border-slate-200">Điều khoản</th>
                                                <th className="p-2 border-r border-slate-200">Block con</th>
                                                <th className="p-2 border-r border-slate-200">Mã Book</th>
                                                <th className="p-2 border-r border-slate-200">Mã băng</th>
                                                <th className="p-2 border-r border-slate-200 text-right">TL</th>
                                                <th className="p-2 border-r border-slate-200 text-center">Vị trí</th>
                                                <th className="p-2 border-r border-slate-200">Mô tả</th>
                                                <th className="p-2 border-r border-slate-200 text-center">Tình trạng</th>
                                                <th className="p-2 text-center">isCPP</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {scheduleDetails.map((item, idx) => (
                                                <tr key={idx} className={`hover:brightness-95 transition-all ${item.isHighlight ? 'bg-green-100/60 font-semibold' : 'bg-white'}`}>
                                                    <td className="p-2 border-r border-slate-200 text-center text-slate-600 font-bold">{item.period}</td>
                                                    <td className="p-2 border-r border-slate-200 text-center font-bold text-slate-800">{item.timeRange}</td>
                                                    <td className="p-2 border-r border-slate-200 text-center font-black text-rose-600">{item.symbol}</td>
                                                    <td className={`p-2 border-r border-slate-200 truncate max-w-[200px] ${item.isHighlight ? 'text-green-800' : 'text-slate-800'}`}>{item.tapeName}</td>
                                                    <td className="p-2 border-r border-slate-200 truncate max-w-[120px] text-slate-600">{item.contract}</td>
                                                    <td className="p-2 border-r border-slate-200 truncate max-w-[120px] text-slate-600">{item.section}</td>
                                                    <td className="p-2 border-r border-slate-200 font-bold text-indigo-700 truncate max-w-[150px]">{item.subBlock}</td>
                                                    <td className="p-2 border-r border-slate-200 text-slate-500 font-mono truncate max-w-[200px]">{item.bookCode}</td>
                                                    <td className="p-2 border-r border-slate-200 text-slate-600 font-mono">{item.tapeCode}</td>
                                                    <td className="p-2 border-r border-slate-200 text-right font-black text-slate-700 bg-slate-50">{item.tl}</td>
                                                    <td className="p-2 border-r border-slate-200 text-center font-bold text-blue-700">{item.position}</td>
                                                    <td className="p-2 border-r border-slate-200 truncate max-w-[150px]">{item.description}</td>
                                                    <td className="p-2 border-r border-slate-200 text-center text-emerald-600">{item.status}</td>
                                                    <td className="p-2 text-center text-slate-400">{item.isCPP}</td>
                                                </tr>
                                            ))}
                                            {scheduleDetails.length === 0 && (
                                                <tr><td colSpan="14" className="p-8 text-center text-slate-400 font-medium">Chưa có chi tiết nào cho Lịch phát sóng này.</td></tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default DailySchedule;