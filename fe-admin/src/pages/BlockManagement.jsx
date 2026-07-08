import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Layers, CalendarDays, AlertOctagon, MonitorPlay, LayoutGrid, Edit, Trash2, X, Plus, Search, CheckCircle2, ListPlus } from 'lucide-react';

const API_BLOCK = 'http://localhost:8080/api/blocks';
const API_CHANNEL_BLOCK = 'http://localhost:8080/api/channel-blocks';
const API_BLOCK_NAMES = 'http://localhost:8080/api/block-names';
const API_EPISODE_NOT_AIRS = 'http://localhost:8080/api/episode-not-airs';
const API_SUB_BLOCKS = 'http://localhost:8080/api/sub-blocks';
const API_SLOTS = 'http://localhost:8080/api/slots';

const BlockManagement = () => {
    // ==== STATE: BẢNG CHÍNH ====
    const [blocks, setBlocks] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('detail'); 
    const [searchTerm, setSearchTerm] = useState(''); 
    
    // ==== STATE: TỪ ĐIỂN DỮ LIỆU ====
    const [channels, setChannels] = useState([]);
    const [periods, setPeriods] = useState([]);
    const [blockGroups, setBlockGroups] = useState([]);
    const [prices, setPrices] = useState([]);
    const [priorities, setPriorities] = useState([]);
    const [contents, setContents] = useState([]);
    const [productions, setProductions] = useState([]);

    // ==== STATE: DỮ LIỆU FORM TAB 1 (BLOCK) ====
    const [selectedChannels, setSelectedChannels] = useState([]);
    const [formData, setFormData] = useState({
        blockId: null, periodId: '', blockGroupId: '', priceId: '', priorityId: '',
        code: '', displayName: '', printedName: '', startDate: '', endDate: '',
        startRange: '', endRange: '', ord: 0, maxDur: 0, status: 1, description: ''
    });

    // ==== STATE: DỮ LIỆU FORM TAB 2 (BLOCK NAMES) ====
    const [subBlockNames, setSubBlockNames] = useState([]);
    const [isNameFormOpen, setIsNameFormOpen] = useState(false);
    const [nameFormData, setNameFormData] = useState({
        blockNameId: null, contentId: '', printName: '', description: '', startDate: '', endDate: '',
        mon: 0, tue: 0, web: 0, thu: 0, fri: 0, sat: 0, sun: 0, isRepeat: 0, isRerun: 0, orderAir: 0
    });

    // ==== STATE: DỮ LIỆU FORM TAB 3 (EPISODE NOT AIRS) ====
    const [allEpisodes, setAllEpisodes] = useState([]);
    const [isEpisodeFormOpen, setIsEpisodeFormOpen] = useState(false);
    const [episodeFormData, setEpisodeFormData] = useState({
        episodeId: null, blockNameId: '', contentId: '', dateNoteAir: '', episode: '', typesAir: 0
    });

    // ==== STATE: DỮ LIỆU FORM TAB 4 (SUB BLOCKS) ====
    const [subBlocks, setSubBlocks] = useState([]);
    const [isSubBlockFormOpen, setIsSubBlockFormOpen] = useState(false);
    const [subBlockFormData, setSubBlockFormData] = useState({
        subBlockId: null, priceId: '', priorityId: '', productionId: '', displayName: '', printedName: '',
        startDate: '', endDate: '', startRange: '', endRange: '', ord: 0, maxDur: 0, status: 1, useCaculatorGrp: 0
    });

    // ==== STATE: DỮ LIỆU FORM TAB 5 (SLOTS) ====
    const [allSlots, setAllSlots] = useState([]);
    const [isSlotFormOpen, setIsSlotFormOpen] = useState(false);
    const [slotFormData, setSlotFormData] = useState({
        slotId: null, subBlockId: '', priceId: '', priorityId: '', weekDay: 1, 
        startDate: '', endDate: '', issueDate: '', production: 0
    });

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        try {
            const res = await axios.get(API_BLOCK);
            setBlocks(res.data);
            try { setChannels((await axios.get('http://localhost:8080/api/channels')).data); } catch(e){}
            try { setPeriods((await axios.get('http://localhost:8080/api/day-periods')).data); } catch(e){}
            try { setBlockGroups((await axios.get('http://localhost:8080/api/block-groups')).data); } catch(e){}
            try { setPrices((await axios.get('http://localhost:8080/api/prices')).data); } catch(e){}
            try { setPriorities((await axios.get('http://localhost:8080/api/priority-policies')).data); } catch(e){}
            try { setContents((await axios.get('http://localhost:8080/api/contents')).data); } catch(e){}
            try { setProductions((await axios.get('http://localhost:8080/api/productions')).data); } catch(e){}
            try { setAllEpisodes((await axios.get(API_EPISODE_NOT_AIRS)).data); } catch(e){}
            try { setAllSlots((await axios.get(API_SLOTS)).data); } catch(e){}
        } catch (error) { console.error("Lỗi tải dữ liệu:", error); }
    };

    const fetchRelatedData = async (blockId) => {
        try {
            const resCb = await axios.get(`${API_CHANNEL_BLOCK}/block/${blockId}`);
            setSelectedChannels(resCb.data.map(cb => cb.channelId));
            
            const resNames = await axios.get(`${API_BLOCK_NAMES}/block/${blockId}`);
            setSubBlockNames(resNames.data);
            
            const resSubBlocks = await axios.get(`${API_SUB_BLOCKS}/block/${blockId}`);
            setSubBlocks(resSubBlocks.data);

            try { setAllEpisodes((await axios.get(API_EPISODE_NOT_AIRS)).data); } catch(e){}
            try { setAllSlots((await axios.get(API_SLOTS)).data); } catch(e){}
        } catch (error) {
            setSelectedChannels([]); setSubBlockNames([]); setSubBlocks([]);
        }
    };

    // ================= HANDLERS CƠ BẢN =================
    const resetAllForms = () => { setIsNameFormOpen(false); setIsEpisodeFormOpen(false); setIsSubBlockFormOpen(false); setIsSlotFormOpen(false); };

    const handleAdd = () => {
        setFormData({ blockId: null, periodId: '', blockGroupId: '', priceId: '', priorityId: '', code: '', displayName: '', printedName: '', startDate: '', endDate: '', startRange: '', endRange: '', ord: 0, maxDur: 0, status: 1, description: '' });
        setSelectedChannels([]); setActiveTab('detail'); setIsModalOpen(true); resetAllForms();
    };

    const handleEdit = async (item) => {
        setFormData({ ...item, startDate: item.startDate ? item.startDate.split('T')[0] : '', endDate: item.endDate ? item.endDate.split('T')[0] : '', periodId: item.periodId || '', blockGroupId: item.blockGroupId || '', priceId: item.priceId || '', priorityId: item.priorityId || '' });
        await fetchRelatedData(item.blockId);
        setActiveTab('detail'); setIsModalOpen(true); resetAllForms();
    };

    const handleDelete = async (id) => { if(window.confirm("Xóa Block này sẽ xóa cả lịch chiếu và quảng cáo liên quan?")) { await axios.delete(`${API_BLOCK}/${id}`); loadData(); } };

    // ================= HANDLERS TAB 1 (BLOCK) =================
    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const handleChannelToggle = (id) => setSelectedChannels(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);

    const handleSave = async () => {
        if (!formData.code || !formData.displayName) return alert("Nhập Mã và Tên hiển thị!");
        if (selectedChannels.length === 0) return alert("Tick chọn ít nhất 1 Kênh!");
        try {
            const payload = { 
                ...formData, 
                startDate: formData.startDate ? `${formData.startDate}T00:00:00` : null, 
                endDate: formData.endDate ? `${formData.endDate}T00:00:00` : null, 
                ord: parseInt(formData.ord) || 0, 
                maxDur: parseInt(formData.maxDur) || 0, 
                status: parseInt(formData.status) 
            };
            const resBlock = await axios.post(`${API_BLOCK}/save`, payload);
            await axios.post(`${API_CHANNEL_BLOCK}/save-batch?blockId=${resBlock.data.blockId}`, selectedChannels);
            alert("Lưu Block thành công!"); setIsModalOpen(false); loadData();
        } catch (error) { alert("Lỗi khi lưu dữ liệu!"); }
    };

    // ================= HANDLERS TAB 2 (BLOCK NAMES) =================
    const handleNameChange = (e) => setNameFormData({ ...nameFormData, [e.target.name]: e.target.value });
    const toggleDay = (dayKey) => setNameFormData({ ...nameFormData, [dayKey]: nameFormData[dayKey] === 1 ? 0 : 1 });
    const handleAddName = () => { setNameFormData({ blockNameId: null, contentId: '', printName: '', description: '', startDate: '', endDate: '', mon: 0, tue: 0, web: 0, thu: 0, fri: 0, sat: 0, sun: 0, isRepeat: 0, isRerun: 0, orderAir: 0 }); setIsNameFormOpen(true); };
    const handleEditName = (item) => { setNameFormData({ ...item, startDate: item.startDate ? item.startDate.split('T')[0] : '', endDate: item.endDate ? item.endDate.split('T')[0] : '' }); setIsNameFormOpen(true); };
    const handleSaveName = async () => {
        if (!nameFormData.contentId || !nameFormData.printName) return alert("Vui lòng chọn Chương trình và nhập Tên khi in!");
        try {
            const payload = { 
                ...nameFormData, 
                blockId: formData.blockId, 
                contentId: parseInt(nameFormData.contentId) || null,
                isRepeat: parseInt(nameFormData.isRepeat) || 0,
                isRerun: parseInt(nameFormData.isRerun) || 0,
                orderAir: parseInt(nameFormData.orderAir) || 0, 
                startDate: nameFormData.startDate ? `${nameFormData.startDate}T00:00:00` : null, 
                endDate: nameFormData.endDate ? `${nameFormData.endDate}T00:00:00` : null 
            };
            await axios.post(`${API_BLOCK_NAMES}/save`, payload);
            alert("Lưu Lịch phát sóng thành công!"); 
            setIsNameFormOpen(false); 
            fetchRelatedData(formData.blockId);
        } catch (e) { alert("Lỗi lưu lịch phát sóng!"); }
    };
    const handleDeleteName = async (id) => { if(window.confirm("Xóa lịch phát sóng này?")) { await axios.delete(`${API_BLOCK_NAMES}/${id}`); fetchRelatedData(formData.blockId); } };

    // ================= HANDLERS TAB 3 (EPISODE NOT AIR) =================
    const handleEpisodeChange = (e) => {
        const { name, value } = e.target;
        if (name === 'blockNameId') {
            const bn = subBlockNames.find(x => (x.blockNameId || x.id) == value);
            setEpisodeFormData({ ...episodeFormData, blockNameId: value, contentId: bn ? bn.contentId : '' });
        } else { 
            setEpisodeFormData({ ...episodeFormData, [name]: value }); 
        }
    };
    const handleAddEpisode = () => { setEpisodeFormData({ episodeId: null, blockNameId: '', contentId: '', dateNoteAir: '', episode: '', typesAir: 0 }); setIsEpisodeFormOpen(true); };
    const handleEditEpisode = (item) => { setEpisodeFormData({ ...item, episodeId: item.episodeId || item.id, dateNoteAir: item.dateNoteAir ? item.dateNoteAir.split('T')[0] : '' }); setIsEpisodeFormOpen(true); };
    
    const handleSaveEpisode = async () => {
        if (!episodeFormData.blockNameId || !episodeFormData.dateNoteAir) {
            return alert("Vui lòng chọn Lịch chiếu và Ngày áp dụng!");
        }

        const validContentId = parseInt(episodeFormData.contentId);

        if (!validContentId) {
            return alert("Lịch chiếu này bị thiếu Chương trình liên kết. Vui lòng kiểm tra lại Tab 2!");
        }

        try {
            const payload = { 
                blockNameId: parseInt(episodeFormData.blockNameId),
                contentId: validContentId,
                episode: episodeFormData.episode.toString(), 
                dateNoteAir: `${episodeFormData.dateNoteAir}T00:00:00`,
                typesAir: parseInt(episodeFormData.typesAir) || 0
            };
            await axios.post(`${API_EPISODE_NOT_AIRS}/save`, payload);
            alert("Lưu Ngoại lệ tập thành công!"); 
            setIsEpisodeFormOpen(false); 
            fetchRelatedData(formData.blockId);
        } catch (e) { 
            console.error(e);
            alert("Lỗi lưu dữ liệu ngoại lệ!"); 
        }
    };
    const handleDeleteEpisode = async (id) => { if(window.confirm("Xóa ngoại lệ này?")) { await axios.delete(`${API_EPISODE_NOT_AIRS}/${id}`); fetchRelatedData(formData.blockId); } };

    // ================= HANDLERS TAB 4 (SUB BLOCKS) =================
    const handleSubBlockChange = (e) => setSubBlockFormData({ ...subBlockFormData, [e.target.name]: e.target.value });
    const handleAddSubBlock = () => {
        setSubBlockFormData({
            subBlockId: null, priceId: formData.priceId || '', priorityId: formData.priorityId || '', productionId: '',
            displayName: '', printedName: '', startDate: formData.startDate || '', endDate: formData.endDate || '',
            startRange: '', endRange: '', ord: 0, maxDur: 0, status: 1, useCaculatorGrp: 0
        });
        setIsSubBlockFormOpen(true);
    };
    const handleEditSubBlock = (item) => {
        setSubBlockFormData({ ...item, subBlockId: item.subBlockId || item.id, startDate: item.startDate ? item.startDate.split('T')[0] : '', endDate: item.endDate ? item.endDate.split('T')[0] : '', priceId: item.priceId || '', priorityId: item.priorityId || '', productionId: item.productionId || '' });
        setIsSubBlockFormOpen(true);
    };
    const handleSaveSubBlock = async () => {
        if (!subBlockFormData.displayName) return alert("Vui lòng nhập Tên hiển thị quảng cáo!");
        try {
            const payload = {
                ...subBlockFormData, 
                blockId: formData.blockId,
                priceId: parseInt(subBlockFormData.priceId) || null,
                priorityId: parseInt(subBlockFormData.priorityId) || null,
                productionId: parseInt(subBlockFormData.productionId) || null,
                startDate: subBlockFormData.startDate ? `${subBlockFormData.startDate}T00:00:00` : null, 
                endDate: subBlockFormData.endDate ? `${subBlockFormData.endDate}T00:00:00` : null,
                ord: parseInt(subBlockFormData.ord) || 0, 
                maxDur: parseInt(subBlockFormData.maxDur) || 0, 
                status: parseInt(subBlockFormData.status), 
                useCaculatorGrp: parseInt(subBlockFormData.useCaculatorGrp)
            };
            await axios.post(`${API_SUB_BLOCKS}/save`, payload);
            alert("Lưu Khung Quảng Cáo thành công!"); 
            setIsSubBlockFormOpen(false); 
            fetchRelatedData(formData.blockId);
        } catch (error) { 
            console.error("Lỗi 400 SubBlock:", error);
            alert("Lỗi lưu dữ liệu SubBlock! Em kiểm tra xem đã điền đúng các ô chưa nhé."); 
        }
    };
    const handleDeleteSubBlock = async (id) => { if(window.confirm("Xóa khung quảng cáo này?")) { await axios.delete(`${API_SUB_BLOCKS}/${id}`); fetchRelatedData(formData.blockId); } };

    // ================= HANDLERS TAB 5 (SLOTS) =================
    const handleSlotChange = (e) => {
        const { name, value } = e.target;
        if (name === 'subBlockId') {
            const selectedSubBlock = subBlocks.find(sb => (sb.subBlockId || sb.id) == value);
            if (selectedSubBlock) {
                setSlotFormData({ ...slotFormData, subBlockId: value, priceId: selectedSubBlock.priceId || '', priorityId: selectedSubBlock.priorityId || '' });
                return;
            }
        }
        setSlotFormData({ ...slotFormData, [name]: value });
    };
    const handleAddSlot = () => { setSlotFormData({ slotId: null, subBlockId: '', priceId: '', priorityId: '', weekDay: 1, startDate: '', endDate: '', issueDate: '', production: 0 }); setIsSlotFormOpen(true); };
    const handleEditSlot = (item) => { setSlotFormData({ ...item, slotId: item.slotId || item.id, startDate: item.startDate ? item.startDate.split('T')[0] : '', endDate: item.endDate ? item.endDate.split('T')[0] : '', issueDate: item.issueDate ? item.issueDate.split('T')[0] : '' }); setIsSlotFormOpen(true); };
    
    const handleSaveSlot = async () => {
        if (!slotFormData.subBlockId || !slotFormData.startDate) return alert("Vui lòng chọn SubBlock và Ngày bắt đầu!");
        try {
            const payload = {
                ...slotFormData, weekDay: parseInt(slotFormData.weekDay), production: parseInt(slotFormData.production) || 0,
                startDate: slotFormData.startDate ? `${slotFormData.startDate}T00:00:00` : null, endDate: slotFormData.endDate ? `${slotFormData.endDate}T00:00:00` : null, issueDate: slotFormData.issueDate ? `${slotFormData.issueDate}T00:00:00` : null
            };
            await axios.post(`${API_SLOTS}/save`, payload);
            alert("Lưu Slot thành công!"); setIsSlotFormOpen(false); fetchRelatedData(formData.blockId);
        } catch (e) { alert("Lỗi lưu Slot!"); }
    };
    const handleDeleteSlot = async (id) => { if(window.confirm("Xóa Slot này?")) { await axios.delete(`${API_SLOTS}/${id}`); fetchRelatedData(formData.blockId); } };

    // ==== CHUẨN BỊ HIỂN THỊ ====
    const currentBlockNameIds = subBlockNames.map(bn => bn.blockNameId || bn.id);
    const subEpisodes = allEpisodes.filter(e => currentBlockNameIds.includes(e.blockNameId));
    
    const currentSubBlockIds = subBlocks.map(sb => sb.subBlockId || sb.id);
    const filteredSlots = allSlots.filter(s => currentSubBlockIds.includes(s.subBlockId));
    
    const weekDays = [ { key: 'mon', label: 'T2' }, { key: 'tue', label: 'T3' }, { key: 'web', label: 'T4' }, { key: 'thu', label: 'T5' }, { key: 'fri', label: 'T6' }, { key: 'sat', label: 'T7' }, { key: 'sun', label: 'CN' } ];
    const weekDayNames = { 0: 'Chủ nhật', 1: 'Thứ 2', 2: 'Thứ 3', 3: 'Thứ 4', 4: 'Thứ 5', 5: 'Thứ 6', 6: 'Thứ 7' };

    // Lọc tìm kiếm
    const filteredBlocks = blocks.filter(b => 
        (b.code && b.code.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (b.displayName && b.displayName.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="p-6 bg-slate-50 min-h-screen font-sans">
            {/* --- HEADER KHU VỰC --- */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-indigo-600 p-2.5 rounded-xl text-white shadow-md">
                        <Layers size={24} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Quản lý Block Phát Sóng</h2>
                        <p className="text-sm text-slate-600 font-medium mt-0.5">Hệ thống tổng hợp các Block, Lịch chiếu và Khung Quảng Cáo</p>
                    </div>
                </div>
                <button 
                    onClick={handleAdd}
                    className="bg-indigo-600 hover:bg-indigo-700 transition-all duration-200 text-white px-5 py-2.5 rounded-xl shadow-md font-bold flex items-center gap-2 max-w-max"
                >
                    <Plus size={20} strokeWidth={2.5} /> Thêm Block Mới
                </button>
            </div>

            {/* --- THANH CÔNG CỤ (TÌM KIẾM) --- */}
            <div className="bg-white p-4 rounded-t-xl border-x border-t border-slate-300 flex items-center gap-3 shadow-sm">
                <div className="relative w-full md:w-96">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="text-slate-500" size={18} />
                    </div>
                    <input 
                        type="text" 
                        placeholder="Tìm kiếm theo mã, tên hiển thị Block..." 
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-medium text-sm shadow-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* --- BẢNG HIỂN THỊ DANH SÁCH --- */}
            <div className="bg-white rounded-b-xl shadow-md border border-slate-300 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left whitespace-nowrap">
                        <thead className="bg-slate-100 border-b border-slate-300 text-slate-800 text-xs uppercase tracking-wider font-extrabold">
                            <tr>
                                <th className="px-6 py-4">Mã Block</th>
                                <th className="px-6 py-4">Tên hiển thị</th>
                                <th className="px-6 py-4">Khung giờ phát</th>
                                <th className="px-6 py-4 text-center w-40">Hành động</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-sm">
                            {filteredBlocks.map(b => (
                                <tr key={b.blockId} className="hover:bg-indigo-50/60 transition-colors group">
                                    <td className="px-6 py-4">
                                        <span className="font-bold text-slate-900 bg-slate-100 px-3 py-1.5 rounded-md border border-slate-300">
                                            {b.code}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-bold text-indigo-700">{b.displayName}</td>
                                    <td className="px-6 py-4 text-emerald-600 font-bold">{b.startRange} - {b.endRange}</td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex items-center justify-center gap-2 opacity-90 group-hover:opacity-100 transition-opacity">
                                            <button 
                                                onClick={()=>handleEdit(b)} 
                                                className="bg-white border-2 border-indigo-200 text-indigo-700 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 px-4 py-2 rounded-lg text-xs font-bold transition-all shadow-sm flex items-center gap-2"
                                            >
                                                CẤU HÌNH CHI TIẾT
                                            </button>
                                            <button 
                                                onClick={()=>handleDelete(b.blockId)} 
                                                className="p-2 text-rose-500 hover:bg-rose-100 rounded-lg transition-colors border border-transparent hover:border-rose-200" 
                                                title="Xóa Block"
                                            >
                                                <Trash2 size={18} strokeWidth={2.5}/>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredBlocks.length === 0 && (
                                <tr>
                                    <td colSpan="4" className="px-6 py-12 text-center text-slate-500">
                                        <Layers size={48} className="mx-auto mb-3 opacity-30" />
                                        <p className="font-semibold text-base">Không tìm thấy Block nào.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* --- MODAL ĐA NHIỆM (5 TABS) CHUẨN PREMIUM --- */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col border border-slate-200 animate-in zoom-in-95 duration-200">
                        
                        {/* Modal Header */}
                        <div className="bg-slate-800 p-5 text-white flex justify-between items-center shrink-0 border-b border-slate-700">
                            <h3 className="font-bold text-lg flex items-center gap-2">
                                <Layers size={20} className="text-indigo-400"/> 
                                Hồ Sơ Block: <span className="text-indigo-300 font-extrabold">{formData.code || 'Thêm mới'}</span>
                            </h3>
                            <button onClick={()=>setIsModalOpen(false)} className="hover:bg-slate-700 hover:text-rose-400 p-1.5 rounded-lg transition-colors">
                                <X size={24} strokeWidth={2.5}/>
                            </button>
                        </div>

                        {/* THANH TABS CHIẾN LƯỢC */}
                        <div className="flex bg-slate-50 border-b border-slate-200 px-6 pt-2 shrink-0 overflow-x-auto hide-scrollbar">
                            <button 
                                onClick={()=>{setActiveTab('detail'); resetAllForms();}} 
                                className={`flex items-center gap-2 px-5 py-3 text-sm font-bold transition-all whitespace-nowrap border-b-2 ${
                                    activeTab === 'detail' 
                                    ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-lg' 
                                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-t-lg'
                                }`}
                            >
                                <Layers size={16}/> 1. Kênh & Trọng số
                            </button>
                            
                            {formData.blockId && (
                                <>
                                    <button 
                                        onClick={()=>{setActiveTab('schedule'); resetAllForms();}} 
                                        className={`flex items-center gap-2 px-5 py-3 text-sm font-bold transition-all whitespace-nowrap border-b-2 ${
                                            activeTab === 'schedule' 
                                            ? 'border-emerald-600 text-emerald-700 bg-white rounded-t-lg' 
                                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-t-lg'
                                        }`}
                                    >
                                        <CalendarDays size={16}/> 2. Lịch (Tên In)
                                    </button>
                                    <button 
                                        onClick={()=>{setActiveTab('exceptions'); resetAllForms();}} 
                                        className={`flex items-center gap-2 px-5 py-3 text-sm font-bold transition-all whitespace-nowrap border-b-2 ${
                                            activeTab === 'exceptions' 
                                            ? 'border-rose-600 text-rose-700 bg-white rounded-t-lg' 
                                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-t-lg'
                                        }`}
                                    >
                                        <AlertOctagon size={16}/> 3. Ngoại lệ phát sóng
                                    </button>
                                    <button 
                                        onClick={()=>{setActiveTab('subblocks'); resetAllForms();}} 
                                        className={`flex items-center gap-2 px-5 py-3 text-sm font-bold transition-all whitespace-nowrap border-b-2 ${
                                            activeTab === 'subblocks' 
                                            ? 'border-orange-500 text-orange-600 bg-white rounded-t-lg' 
                                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-t-lg'
                                        }`}
                                    >
                                        <MonitorPlay size={16}/> 4. SubBlock (Quảng Cáo)
                                    </button>
                                    <button 
                                        onClick={()=>{setActiveTab('slots'); resetAllForms();}} 
                                        className={`flex items-center gap-2 px-5 py-3 text-sm font-bold transition-all whitespace-nowrap border-b-2 ${
                                            activeTab === 'slots' 
                                            ? 'border-fuchsia-600 text-fuchsia-700 bg-white rounded-t-lg' 
                                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-t-lg'
                                        }`}
                                    >
                                        <LayoutGrid size={16}/> 5. Slot Quảng Cáo
                                    </button>
                                </>
                            )}
                        </div>

                        {/* NỘI DUNG TABS */}
                        <div className="p-8 overflow-y-auto flex-1 bg-white min-h-[450px]">
                            
                            {/* ================= TAB 1: THÔNG TIN BLOCK ================= */}
                            {activeTab === 'detail' && (
                                <div className="space-y-6 animate-in fade-in duration-300">
                                    
                                    {/* Khối chọn Kênh - FIX LỖI CLICK Ở ĐÂY */}
                                    <div className="bg-slate-50 border border-slate-200 p-5 rounded-xl shadow-sm">
                                        <label className="block text-sm font-bold text-indigo-800 mb-3 uppercase tracking-wide">Phát sóng trên các kênh <span className="text-rose-600">*</span></label>
                                        <div className="flex flex-wrap gap-3">
                                            {channels.map(c => (
                                                <button 
                                                    key={c.channelId || c.id} 
                                                    type="button" 
                                                    onClick={() => handleChannelToggle(c.channelId || c.id)}
                                                    className={`px-4 py-2 rounded-full shadow-sm font-bold text-sm transition-all border-2 select-none ${selectedChannels.includes(c.channelId || c.id) ? 'bg-indigo-600 text-white border-indigo-600 scale-105' : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600'}`}
                                                >
                                                    {c.name}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div>
                                            <label className="block text-sm font-bold text-slate-800 mb-1.5">Mã Block <span className="text-rose-600">*</span></label>
                                            <input type="text" name="code" value={formData.code} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-900 text-sm shadow-sm uppercase" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-800 mb-1.5">Tên hiển thị <span className="text-rose-600">*</span></label>
                                            <input type="text" name="displayName" value={formData.displayName} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-900 text-sm shadow-sm" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-800 mb-1.5">Tên khi in</label>
                                            <input type="text" name="printedName" value={formData.printedName} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-slate-900 text-sm shadow-sm" />
                                        </div>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-5 border border-slate-200 rounded-xl bg-slate-50 shadow-sm">
                                        <div>
                                            <label className="block text-sm font-bold text-indigo-700 mb-1.5">Buổi phát sóng (Day Period)</label>
                                            <select name="periodId" value={formData.periodId} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-900 text-sm shadow-sm">
                                                <option value="">-- Chọn Buổi phát sóng --</option>
                                                {periods.map(p=><option key={p.periodId || p.id} value={p.periodId || p.id}>{p.name}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-indigo-700 mb-1.5">Nhóm Block (Block Group)</label>
                                            <select name="blockGroupId" value={formData.blockGroupId} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-900 text-sm shadow-sm">
                                                <option value="">-- Chọn Nhóm Block --</option>
                                                {blockGroups.map(bg=><option key={bg.blockGroupId || bg.id} value={bg.blockGroupId || bg.id}>{bg.name}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 p-5 border border-slate-200 rounded-xl bg-white shadow-sm">
                                        <div>
                                            <label className="block text-sm font-bold text-emerald-600 mb-1.5">Bảng giá tham chiếu</label>
                                            <select name="priceId" value={formData.priceId} onChange={handleChange} className="w-full px-4 py-2.5 bg-emerald-50 border border-emerald-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-emerald-900 text-sm shadow-sm">
                                                <option value="">-- Chọn Bảng Giá --</option>
                                                {prices.map(p=><option key={p.priceId || p.id} value={p.priceId || p.id}>{p.name}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-amber-600 mb-1.5">Chính sách ưu tiên</label>
                                            <select name="priorityId" value={formData.priorityId} onChange={handleChange} className="w-full px-4 py-2.5 bg-amber-50 border border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none font-bold text-amber-900 text-sm shadow-sm">
                                                <option value="">-- Chọn CS Ưu Tiên --</option>
                                                {priorities.map(p=><option key={p.priorityId || p.id} value={p.priorityId || p.id}>{p.name}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-800 mb-1.5">Thứ tự ưu tiên (Ord)</label>
                                            <input type="number" name="ord" value={formData.ord} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-900 text-sm shadow-sm text-center" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-800 mb-1.5">Thời lượng Max (giây)</label>
                                            <input type="number" name="maxDur" value={formData.maxDur} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-rose-600 text-sm shadow-sm text-center" />
                                        </div>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                        <div>
                                            <label className="block text-sm font-bold text-slate-800 mb-1.5">Ngày bắt đầu</label>
                                            <input type="date" name="startDate" value={formData.startDate} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-slate-900 text-sm shadow-sm" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-800 mb-1.5">Ngày kết thúc</label>
                                            <input type="date" name="endDate" value={formData.endDate} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-slate-900 text-sm shadow-sm" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-800 mb-1.5">Khung Giờ bắt đầu</label>
                                            {/* FIX LỖI THỜI GIAN HIỂN THỊ */}
                                            <input type="time" name="startRange" value={formData.startRange?.includes(' ') ? formData.startRange.split(' ')[1].substring(0,5) : formData.startRange || ''} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-emerald-600 text-sm shadow-sm text-center" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-800 mb-1.5">Khung Giờ kết thúc</label>
                                            {/* FIX LỖI THỜI GIAN HIỂN THỊ */}
                                            <input type="time" name="endRange" value={formData.endRange?.includes(' ') ? formData.endRange.split(' ')[1].substring(0,5) : formData.endRange || ''} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-amber-600 text-sm shadow-sm text-center" />
                                        </div>
                                    </div>
                                    
                                    <div className="flex justify-end gap-3 mt-8 pt-5 border-t border-slate-100">
                                        <button onClick={()=>setIsModalOpen(false)} className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold rounded-lg shadow-sm transition-colors text-sm">
                                            Hủy bỏ
                                        </button>
                                        <button onClick={handleSave} className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-md transition-colors text-sm flex items-center gap-2">
                                            <Edit size={16}/> Lưu Thông Tin Block
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* ================= TAB 2: LỊCH PHÁT SÓNG & TÊN IN ================= */}
                            {activeTab === 'schedule' && (
                                <div className="animate-in fade-in duration-300 h-full">
                                    {!isNameFormOpen ? (
                                        <div className="flex flex-col h-full">
                                            <div className="flex justify-between items-center mb-4">
                                                <h4 className="font-bold text-emerald-800 flex items-center gap-2"><ListPlus size={20}/> Danh sách Lịch phát sóng</h4>
                                                <button onClick={handleAddName} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-md flex items-center gap-2 transition-colors">
                                                    <Plus size={16}/> Thêm Lịch Mới
                                                </button>
                                            </div>
                                            <div className="bg-white border border-emerald-100 rounded-xl shadow-sm overflow-hidden flex-1">
                                                <table className="w-full text-sm text-left whitespace-nowrap">
                                                    <thead className="bg-emerald-50 border-b border-emerald-100 text-emerald-800 uppercase font-extrabold text-xs">
                                                        <tr>
                                                            <th className="p-4">Tên hiển thị (In)</th>
                                                            <th className="p-4">Chương trình liên kết</th>
                                                            <th className="p-4">Lịch chiếu (Thứ)</th>
                                                            <th className="p-4 text-center w-32">Thao tác</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-emerald-50">
                                                        {subBlockNames.map((n, i) => (
                                                            <tr key={i} className="hover:bg-emerald-50/30 transition-colors group">
                                                                <td className="p-4 font-bold text-slate-800">{n.printName}</td>
                                                                <td className="p-4 font-bold text-emerald-700">{contents.find(c => c.contentId == n.contentId)?.originalTitle || n.contentId}</td>
                                                                <td className="p-4">
                                                                    <div className="flex gap-1.5">
                                                                        {weekDays.map(d => n[d.key] === 1 ? <span key={d.key} className="px-2.5 py-1 bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-md text-xs font-black">{d.label}</span> : null)}
                                                                    </div>
                                                                </td>
                                                                <td className="p-4 text-center">
                                                                    <div className="flex items-center justify-center gap-2 opacity-90 group-hover:opacity-100 transition-opacity">
                                                                        <button onClick={()=>handleEditName(n)} className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-md transition-colors" title="Sửa"><Edit size={16} strokeWidth={2.5}/></button>
                                                                        <button onClick={()=>handleDeleteName(n.blockNameId || n.id)} className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-md transition-colors" title="Xóa"><Trash2 size={16} strokeWidth={2.5}/></button>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                        {subBlockNames.length === 0 && (
                                                            <tr><td colSpan="4" className="p-12 text-center text-slate-400 font-medium">Chưa có lịch phát sóng nào được thiết lập.</td></tr>
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="bg-white border-2 border-emerald-100 rounded-2xl p-8 shadow-sm relative max-w-4xl mx-auto">
                                            <h4 className="font-extrabold text-emerald-800 mb-6 border-b border-emerald-100 pb-3 flex items-center gap-2">
                                                <CalendarDays size={20} className="text-emerald-600"/> Cập nhật Lịch Phát Sóng
                                            </h4>
                                            
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Thuộc Block Cha:</label>
                                                    <input disabled value={formData.displayName} className="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 font-bold shadow-sm cursor-not-allowed"/>
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-emerald-700 mb-1.5">Chọn Chương Trình Nội Dung <span className="text-rose-600">*</span></label>
                                                    <select name="contentId" value={nameFormData.contentId} onChange={handleNameChange} className="w-full px-4 py-2.5 bg-emerald-50 border border-emerald-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-emerald-900 text-sm shadow-sm cursor-pointer">
                                                        <option value="">-- Danh sách Content --</option>
                                                        {contents.map(c => <option key={c.contentId || c.id} value={c.contentId || c.id}>{c.originalTitle || c.vietNamTitle || c.code || 'Chương trình không tên'}</option>)}
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="mb-6">
                                                <label className="block text-sm font-bold text-slate-800 mb-1.5">Tên hiển thị khi In (Report) <span className="text-rose-600">*</span></label>
                                                <input type="text" name="printName" value={nameFormData.printName} onChange={handleNameChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-slate-900 text-sm shadow-sm" placeholder="VD: Phim Truyện VN..." />
                                            </div>
                                            
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Áp dụng Từ ngày</label>
                                                    <input type="date" name="startDate" value={nameFormData.startDate} onChange={handleNameChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none font-medium text-slate-900 text-sm shadow-sm" />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Đến ngày</label>
                                                    <input type="date" name="endDate" value={nameFormData.endDate} onChange={handleNameChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none font-medium text-slate-900 text-sm shadow-sm" />
                                                </div>
                                            </div>

                                            <div className="bg-slate-50 border border-slate-200 p-5 rounded-xl shadow-sm mb-6">
                                                <label className="block text-sm font-bold text-indigo-800 mb-3 uppercase tracking-wide">Lịch chiếu trong tuần (Click để Chọn/Bỏ chọn)</label>
                                                <div className="flex flex-wrap justify-between gap-3">
                                                    {weekDays.map(day => (
                                                        <button 
                                                            key={day.key} 
                                                            type="button"
                                                            onClick={() => toggleDay(day.key)} 
                                                            className={`flex-1 min-w-[60px] py-3 rounded-xl font-black text-sm transition-all shadow-sm border-2 ${nameFormData[day.key] === 1 ? 'bg-emerald-500 text-white border-emerald-600 scale-105' : 'bg-white text-slate-400 border-slate-200 hover:border-emerald-300 hover:text-emerald-500'}`}
                                                        >
                                                            {day.label}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Phát lại (Repeat)?</label>
                                                    <select name="isRepeat" value={nameFormData.isRepeat} onChange={handleNameChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-slate-900 text-sm shadow-sm">
                                                        <option value={1}>Có phát lại</option>
                                                        <option value={0}>Không</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Chiếu Rerun?</label>
                                                    <select name="isRerun" value={nameFormData.isRerun} onChange={handleNameChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-slate-900 text-sm shadow-sm">
                                                        <option value={1}>Có Rerun</option>
                                                        <option value={0}>Không</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Thứ tự Air (Order)</label>
                                                    <input type="number" name="orderAir" value={nameFormData.orderAir} onChange={handleNameChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-slate-900 text-sm shadow-sm text-center" />
                                                </div>
                                            </div>

                                            <div>
                                                <label className="block text-sm font-bold text-slate-800 mb-1.5">Ghi chú điều kiện áp dụng</label>
                                                <textarea name="description" value={nameFormData.description} onChange={handleNameChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none font-medium text-slate-700 text-sm shadow-sm resize-none" rows="2"></textarea>
                                            </div>
                                            
                                            <div className="flex justify-end gap-3 mt-8 pt-5 border-t border-slate-100">
                                                <button onClick={()=>setIsNameFormOpen(false)} className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg font-bold text-sm shadow-sm transition-colors">Trở lại</button>
                                                <button onClick={handleSaveName} className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-sm shadow-md transition-colors flex items-center gap-2">
                                                    <Edit size={16}/> Lưu Lịch Phát
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                            {/* ================= TAB 3: NGOẠI LỆ TẬP (EPISODE NOT AIR) ================= */}
                            {activeTab === 'exceptions' && (
                                <div className="animate-in fade-in duration-300 h-full">
                                    {subBlockNames.length === 0 ? (
                                        <div className="p-10 text-center bg-rose-50 border-2 border-dashed border-rose-200 rounded-2xl shadow-sm">
                                            <AlertOctagon className="mx-auto text-rose-400 mb-3" size={56} strokeWidth={1.5} />
                                            <h4 className="font-bold text-rose-700 text-lg">Chưa có Lịch phát sóng nào được thiết lập!</h4>
                                            <p className="text-rose-600/80 mt-2 font-medium">Vui lòng chuyển sang Tab "2. Lịch (Tên In)" để tạo Lịch phát sóng trước khi khai báo ngoại lệ.</p>
                                        </div>
                                    ) : !isEpisodeFormOpen ? (
                                        <div className="flex flex-col h-full">
                                            <div className="flex justify-between items-center mb-4">
                                                <h4 className="font-bold text-rose-800 flex items-center gap-2"><AlertOctagon size={20}/> Danh sách các tập hoãn / dời / phát lại</h4>
                                                <button onClick={handleAddEpisode} className="bg-rose-500 hover:bg-rose-600 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-md flex items-center gap-2 transition-colors">
                                                    <Plus size={16}/> Thêm Ngoại Lệ
                                                </button>
                                            </div>
                                            <div className="bg-white border border-rose-100 rounded-xl shadow-sm overflow-hidden flex-1">
                                                <table className="w-full text-sm text-left whitespace-nowrap">
                                                    <thead className="bg-rose-50 border-b border-rose-100 text-rose-800 uppercase font-extrabold text-xs">
                                                        <tr>
                                                            <th className="p-4">Lịch chiếu áp dụng</th>
                                                            <th className="p-4 text-center">Tập số</th>
                                                            <th className="p-4 text-center">Ngày xảy ra</th>
                                                            <th className="p-4 text-center">Phân loại xử lý</th>
                                                            <th className="p-4 text-center w-32">Thao tác</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-rose-50">
                                                        {subEpisodes.map((e, i) => (
                                                            <tr key={i} className="hover:bg-rose-50/40 transition-colors group">
                                                                <td className="p-4 font-bold text-slate-800">{subBlockNames.find(bn => bn.blockNameId == e.blockNameId)?.printName || e.blockNameId}</td>
                                                                <td className="p-4 text-center font-black text-rose-600 text-lg">{e.episode}</td>
                                                                <td className="p-4 text-center font-bold text-indigo-600">{e.dateNoteAir?.substring(0,10)}</td>
                                                                <td className="p-4 text-center">
                                                                    <span className={`px-3 py-1.5 rounded-md text-xs font-bold border ${e.typesAir === 1 ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-rose-100 text-rose-700 border-rose-200'}`}>
                                                                        {e.typesAir === 1 ? 'Phát lại (Rerun)' : 'Không phát sóng (Hoãn)'}
                                                                    </span>
                                                                </td>
                                                                <td className="p-4 text-center">
                                                                    <div className="flex items-center justify-center gap-2 opacity-90 group-hover:opacity-100 transition-opacity">
                                                                        <button onClick={()=>handleEditEpisode(e)} className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-md transition-colors" title="Sửa"><Edit size={16} strokeWidth={2.5}/></button>
                                                                        <button onClick={()=>handleDeleteEpisode(e.episodeId || e.id)} className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-md transition-colors" title="Xóa"><Trash2 size={16} strokeWidth={2.5}/></button>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                        {subEpisodes.length === 0 && (
                                                            <tr><td colSpan="5" className="p-12 text-center text-slate-400 font-medium italic">Block này đang phát sóng bình thường, không có ngoại lệ.</td></tr>
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="bg-white border-2 border-rose-200 rounded-2xl p-8 shadow-sm relative max-w-3xl mx-auto">
                                            <h4 className="font-extrabold text-rose-800 mb-6 border-b border-rose-100 pb-3 flex items-center gap-2">
                                                <AlertOctagon size={20} className="text-rose-600"/> Khai báo Ngoại Lệ Phát Sóng
                                            </h4>
                                            
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Lịch chiếu bị ảnh hưởng <span className="text-rose-600">*</span></label>
                                                    <select name="blockNameId" value={episodeFormData.blockNameId} onChange={handleEpisodeChange} className="w-full px-4 py-2.5 bg-rose-50 border border-rose-200 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none font-bold text-rose-900 text-sm shadow-sm cursor-pointer">
                                                        <option value="">-- Chọn lịch chiếu --</option>
                                                        {subBlockNames.map(bn => <option key={bn.blockNameId} value={bn.blockNameId}>{bn.printName}</option>)}
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-500 mb-1.5">Chương trình liên kết (Tự động)</label>
                                                    <input disabled value={contents.find(c => c.contentId == episodeFormData.contentId)?.originalTitle || 'Chưa xác định'} className="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 font-semibold shadow-sm cursor-not-allowed"/>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Ngày xảy ra ngoại lệ <span className="text-rose-600">*</span></label>
                                                    <input type="date" name="dateNoteAir" value={episodeFormData.dateNoteAir} onChange={handleEpisodeChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none font-medium text-slate-900 text-sm shadow-sm" />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Tập số bị ảnh hưởng</label>
                                                    <input type="text" name="episode" value={episodeFormData.episode} onChange={handleEpisodeChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none font-bold text-slate-900 text-sm shadow-sm" placeholder="VD: 5, 6..." />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Phân loại xử lý</label>
                                                    <select name="typesAir" value={episodeFormData.typesAir} onChange={handleEpisodeChange} className="w-full px-4 py-2.5 bg-rose-50 border border-rose-200 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none font-bold text-rose-800 text-sm shadow-sm cursor-pointer">
                                                        <option value={0}>0 - Không phát sóng (Hoãn)</option>
                                                        <option value={1}>1 - Phát lại (Rerun)</option>
                                                    </select>
                                                </div>
                                            </div>
                                            
                                            <div className="flex justify-end gap-3 pt-5 border-t border-slate-100">
                                                <button onClick={()=>setIsEpisodeFormOpen(false)} className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg font-bold text-sm shadow-sm transition-colors">Hủy</button>
                                                <button onClick={handleSaveEpisode} className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold text-sm shadow-md transition-colors flex items-center gap-2">
                                                    <Edit size={16}/> Lưu Ngoại Lệ
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* ================= TAB 4: SUB BLOCKS (KHUNG QUẢNG CÁO) ================= */}
                            {activeTab === 'subblocks' && (
                                <div className="animate-in fade-in duration-300 h-full">
                                    {!isSubBlockFormOpen ? (
                                        <div className="flex flex-col h-full">
                                            <div className="flex justify-between items-center mb-4">
                                                <h4 className="font-bold text-orange-800 flex items-center gap-2"><MonitorPlay size={20}/> Danh sách Khung Quảng Cáo (SubBlock)</h4>
                                                <button onClick={handleAddSubBlock} className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-md flex items-center gap-2 transition-colors">
                                                    <Plus size={16}/> Thêm Khung Mới
                                                </button>
                                            </div>
                                            <div className="bg-white border border-orange-200 rounded-xl shadow-sm overflow-hidden flex-1">
                                                <table className="w-full text-sm text-left whitespace-nowrap">
                                                    <thead className="bg-orange-50 border-b border-orange-100 text-orange-800 uppercase font-extrabold text-xs">
                                                        <tr>
                                                            <th className="p-4">Tên hiển thị (Quảng Cáo)</th>
                                                            <th className="p-4 text-center">Khung giờ cắt</th>
                                                            <th className="p-4 text-center">Thứ tự</th>
                                                            <th className="p-4 text-center">Max Dur (s)</th>
                                                            <th className="p-4 text-center w-32">Thao tác</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-orange-50">
                                                        {subBlocks.map((sb, i) => (
                                                            <tr key={i} className="hover:bg-orange-50/40 transition-colors group">
                                                                <td className="p-4 font-black text-orange-700">{sb.displayName}</td>
                                                                <td className="p-4 text-center font-bold text-slate-700 bg-slate-50/50">{sb.startRange} - {sb.endRange}</td>
                                                                <td className="p-4 text-center font-bold text-indigo-600">{sb.ord}</td>
                                                                <td className="p-4 text-center font-bold text-rose-600">{sb.maxDur}s</td>
                                                                <td className="p-4 text-center">
                                                                    <div className="flex items-center justify-center gap-2 opacity-90 group-hover:opacity-100 transition-opacity">
                                                                        <button onClick={()=>handleEditSubBlock(sb)} className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-md transition-colors" title="Sửa Khung"><Edit size={16} strokeWidth={2.5}/></button>
                                                                        <button onClick={()=>handleDeleteSubBlock(sb.subBlockId || sb.id)} className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-md transition-colors" title="Xóa Khung"><Trash2 size={16} strokeWidth={2.5}/></button>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                        {subBlocks.length === 0 && (
                                                            <tr><td colSpan="5" className="p-12 text-center text-slate-400 font-medium">Block này chưa được cắt khung quảng cáo nào.</td></tr>
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="bg-white border-2 border-orange-200 rounded-2xl p-8 shadow-sm relative mx-auto">
                                            <h4 className="font-extrabold text-orange-800 mb-6 border-b border-orange-100 pb-3 flex items-center gap-2">
                                                <MonitorPlay size={20} className="text-orange-600"/> Cấu hình chi tiết Khung Quảng Cáo
                                            </h4>
                                            
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Tên hiển thị Khung QC <span className="text-rose-600">*</span></label>
                                                    <input type="text" name="displayName" value={subBlockFormData.displayName} onChange={handleSubBlockChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none font-bold text-slate-900 text-sm shadow-sm" placeholder="VD: QC Giữa Hiệp 1" />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Tên khi in (Report)</label>
                                                    <input type="text" name="printedName" value={subBlockFormData.printedName} onChange={handleSubBlockChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none font-bold text-slate-900 text-sm shadow-sm" placeholder="Tên dùng để in báo cáo..." />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 p-5 bg-slate-50 border border-slate-200 rounded-xl shadow-sm">
                                                <div>
                                                    <label className="block text-sm font-bold text-emerald-700 mb-1.5">Bảng giá kế thừa</label>
                                                    <select name="priceId" value={subBlockFormData.priceId} onChange={handleSubBlockChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-slate-900 text-sm shadow-sm cursor-pointer">
                                                        <option value="">-- Mặc định theo Block Cha --</option>
                                                        {prices.map(p=><option key={p.priceId || p.id} value={p.priceId || p.id}>{p.name}</option>)}
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-amber-700 mb-1.5">Chính sách ưu tiên kế thừa</label>
                                                    <select name="priorityId" value={subBlockFormData.priorityId} onChange={handleSubBlockChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none font-bold text-slate-900 text-sm shadow-sm cursor-pointer">
                                                        <option value="">-- Mặc định theo Block Cha --</option>
                                                        {priorities.map(p=><option key={p.priorityId || p.id} value={p.priorityId || p.id}>{p.name}</option>)}
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-indigo-700 mb-1.5">Nhà sản xuất (Production)</label>
                                                    <select name="productionId" value={subBlockFormData.productionId} onChange={handleSubBlockChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-900 text-sm shadow-sm cursor-pointer">
                                                        <option value="">-- Chọn Nhà Sản Xuất --</option>
                                                        {productions.map(p=><option key={p.productionID || p.id} value={p.productionID || p.id}>{p.productionName || p.name}</option>)}
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Thứ tự (Ord)</label>
                                                    <input type="number" name="ord" value={subBlockFormData.ord} onChange={handleSubBlockChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none font-bold text-slate-900 text-sm shadow-sm text-center" />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Max Duration (giây)</label>
                                                    <input type="number" name="maxDur" value={subBlockFormData.maxDur} onChange={handleSubBlockChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none font-bold text-rose-600 text-sm shadow-sm text-center" />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Trạng thái</label>
                                                    <select name="status" value={subBlockFormData.status} onChange={handleSubBlockChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none font-bold text-slate-900 text-sm shadow-sm">
                                                        <option value={1}>1 - Đang dùng</option>
                                                        <option value={0}>0 - Tạm ngưng</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-indigo-700 mb-1.5">Tính GRP?</label>
                                                    <select name="useCaculatorGrp" value={subBlockFormData.useCaculatorGrp} onChange={handleSubBlockChange} className="w-full px-4 py-2.5 bg-indigo-50 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-indigo-900 text-sm shadow-sm">
                                                        <option value={1}>1 - Có tính GRP</option>
                                                        <option value={0}>0 - Không tính</option>
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6 p-5 border border-orange-200 rounded-xl bg-orange-50/30">
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Ngày bắt đầu</label>
                                                    <input type="date" name="startDate" value={subBlockFormData.startDate} onChange={handleSubBlockChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none font-medium text-slate-900 text-sm shadow-sm" />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Ngày kết thúc</label>
                                                    <input type="date" name="endDate" value={subBlockFormData.endDate} onChange={handleSubBlockChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none font-medium text-slate-900 text-sm shadow-sm" />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Giờ cắt bắt đầu</label>
                                                    {/* FIX LỖI THỜI GIAN HIỂN THỊ */}
                                                    <input type="time" name="startRange" value={subBlockFormData.startRange?.includes(' ') ? subBlockFormData.startRange.split(' ')[1].substring(0,5) : subBlockFormData.startRange || ''} onChange={handleSubBlockChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none font-bold text-emerald-600 text-sm shadow-sm text-center" />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Giờ cắt kết thúc</label>
                                                    {/* FIX LỖI THỜI GIAN HIỂN THỊ */}
                                                    <input type="time" name="endRange" value={subBlockFormData.endRange?.includes(' ') ? subBlockFormData.endRange.split(' ')[1].substring(0,5) : subBlockFormData.endRange || ''} onChange={handleSubBlockChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none font-bold text-amber-600 text-sm shadow-sm text-center" />
                                                </div>
                                            </div>
                                            
                                            <div className="flex justify-end gap-3 pt-5 border-t border-slate-100">
                                                <button onClick={()=>setIsSubBlockFormOpen(false)} className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg font-bold text-sm shadow-sm transition-colors">Hủy</button>
                                                <button onClick={handleSaveSubBlock} className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold text-sm shadow-md transition-colors flex items-center gap-2">
                                                    <Edit size={16}/> Lưu Khung Quảng Cáo
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* ================= TAB 5: SLOTS (VỊ TRÍ PHÁT SÓNG CHI TIẾT) ================= */}
                            {activeTab === 'slots' && (
                                <div className="animate-in fade-in duration-300 h-full">
                                    {subBlocks.length === 0 ? (
                                        <div className="p-10 text-center bg-fuchsia-50 border-2 border-dashed border-fuchsia-200 rounded-2xl shadow-sm">
                                            <LayoutGrid className="mx-auto text-fuchsia-400 mb-3" size={56} strokeWidth={1.5}/>
                                            <h4 className="font-bold text-fuchsia-700 text-lg">Chưa có SubBlock (Khung quảng cáo)!</h4>
                                            <p className="text-fuchsia-600/80 mt-2 font-medium">Vui lòng quay lại Tab 4 tạo SubBlock (Khung cắt) trước khi cấu hình Slot.</p>
                                        </div>
                                    ) : !isSlotFormOpen ? (
                                        <div className="flex flex-col h-full">
                                            <div className="flex justify-between items-center mb-4">
                                                <h4 className="font-bold text-fuchsia-800 flex items-center gap-2"><LayoutGrid size={20}/> Danh sách Slot (Vị trí đặt quảng cáo)</h4>
                                                <button onClick={handleAddSlot} className="bg-fuchsia-600 hover:bg-fuchsia-700 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-md flex items-center gap-2 transition-colors">
                                                    <Plus size={16}/> Thêm Slot
                                                </button>
                                            </div>
                                            <div className="bg-white border border-fuchsia-200 rounded-xl shadow-sm overflow-hidden flex-1">
                                                <table className="w-full text-sm text-left whitespace-nowrap">
                                                    <thead className="bg-fuchsia-50 border-b border-fuchsia-100 text-fuchsia-800 uppercase font-extrabold text-xs">
                                                        <tr>
                                                            <th className="p-4">Thuộc SubBlock</th>
                                                            <th className="p-4 text-center">Thứ phát sóng</th>
                                                            <th className="p-4 text-center">Ngày bắt đầu hiệu lực</th>
                                                            <th className="p-4 text-center w-32">Thao tác</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-fuchsia-50">
                                                        {filteredSlots.map((s, i) => (
                                                            <tr key={i} className="hover:bg-fuchsia-50/40 transition-colors group">
                                                                <td className="p-4 font-bold text-slate-800">
                                                                    {subBlocks.find(sb => sb.subBlockId == s.subBlockId)?.displayName || s.subBlockId}
                                                                </td>
                                                                <td className="p-4 text-center">
                                                                    <span className="px-3 py-1.5 bg-fuchsia-100 text-fuchsia-700 border border-fuchsia-200 rounded-md font-black text-xs">
                                                                        {weekDayNames[s.weekDay]}
                                                                    </span>
                                                                </td>
                                                                <td className="p-4 text-center font-bold text-indigo-600">{s.startDate?.substring(0,10)}</td>
                                                                <td className="p-4 text-center">
                                                                    <div className="flex items-center justify-center gap-2 opacity-90 group-hover:opacity-100 transition-opacity">
                                                                        <button onClick={()=>handleEditSlot(s)} className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-md transition-colors" title="Sửa Slot"><Edit size={16} strokeWidth={2.5}/></button>
                                                                        <button onClick={()=>handleDeleteSlot(s.slotId || s.id)} className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-md transition-colors" title="Xóa Slot"><Trash2 size={16} strokeWidth={2.5}/></button>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                        {filteredSlots.length === 0 && (
                                                            <tr><td colSpan="4" className="p-12 text-center text-slate-400 font-medium">Chưa có Slot nào được thiết lập.</td></tr>
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="bg-white border-2 border-fuchsia-200 rounded-2xl p-8 shadow-sm relative max-w-3xl mx-auto">
                                            <h4 className="font-extrabold text-fuchsia-800 mb-6 border-b border-fuchsia-100 pb-3 flex items-center gap-2">
                                                <LayoutGrid size={20} className="text-fuchsia-600"/> Cấu hình Slot Quảng Cáo
                                            </h4>
                                            
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Chọn SubBlock (Cha) <span className="text-rose-600">*</span></label>
                                                    <select name="subBlockId" value={slotFormData.subBlockId} onChange={handleSlotChange} className="w-full px-4 py-2.5 bg-fuchsia-50 border border-fuchsia-200 rounded-lg focus:ring-2 focus:ring-fuchsia-500 outline-none font-bold text-fuchsia-900 text-sm shadow-sm cursor-pointer">
                                                        <option value="">-- Chọn Khung Quảng Cáo --</option>
                                                        {subBlocks.map(sb => <option key={sb.subBlockId} value={sb.subBlockId}>{sb.displayName}</option>)}
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Thứ phát sóng <span className="text-rose-600">*</span></label>
                                                    <select name="weekDay" value={slotFormData.weekDay} onChange={handleSlotChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-fuchsia-500 outline-none font-bold text-slate-900 text-sm shadow-sm cursor-pointer">
                                                        {Object.entries(weekDayNames).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 p-5 border border-slate-200 rounded-xl bg-slate-50 shadow-sm">
                                                <div>
                                                    <label className="block text-sm font-bold text-emerald-700 mb-1.5">Bảng giá kế thừa (Tự động từ SubBlock)</label>
                                                    <select disabled value={slotFormData.priceId} className="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 font-semibold shadow-sm cursor-not-allowed text-sm">
                                                        <option value="">-- Mặc định --</option>
                                                        {prices.map(p=><option key={p.priceId || p.id} value={p.priceId || p.id}>{p.name}</option>)}
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-amber-700 mb-1.5">CS Ưu tiên kế thừa (Tự động từ SubBlock)</label>
                                                    <select disabled value={slotFormData.priorityId} className="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 font-semibold shadow-sm cursor-not-allowed text-sm">
                                                        <option value="">-- Mặc định --</option>
                                                        {priorities.map(p=><option key={p.priorityId || p.id} value={p.priorityId || p.id}>{p.name}</option>)}
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Ngày bắt đầu hiệu lực <span className="text-rose-600">*</span></label>
                                                    <input type="date" name="startDate" value={slotFormData.startDate} onChange={handleSlotChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-fuchsia-500 outline-none font-medium text-slate-900 text-sm shadow-sm" />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Ngày kết thúc hiệu lực</label>
                                                    <input type="date" name="endDate" value={slotFormData.endDate} onChange={handleSlotChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-fuchsia-500 outline-none font-medium text-slate-900 text-sm shadow-sm" />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-indigo-700 mb-1.5">Ngày Phát hành (Issue Date)</label>
                                                    <input type="date" name="issueDate" value={slotFormData.issueDate} onChange={handleSlotChange} className="w-full px-4 py-2.5 bg-indigo-50 border border-indigo-200 rounded-lg focus:ring-2 focus:ring-fuchsia-500 outline-none font-medium text-indigo-900 text-sm shadow-sm" />
                                                </div>
                                            </div>
                                            
                                            <div className="w-1/2">
                                                <label className="block text-sm font-bold text-slate-800 mb-1.5">Production Code (Tùy chọn)</label>
                                                <input type="number" name="production" value={slotFormData.production} onChange={handleSlotChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-fuchsia-500 outline-none font-bold text-slate-900 text-sm shadow-sm" placeholder="Mặc định: 0"/>
                                            </div>
                                            
                                            <div className="flex justify-end gap-3 mt-8 pt-5 border-t border-slate-100">
                                                <button onClick={()=>setIsSlotFormOpen(false)} className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg font-bold text-sm shadow-sm transition-colors">Hủy</button>
                                                <button onClick={handleSaveSlot} className="px-6 py-2.5 bg-fuchsia-600 hover:bg-fuchsia-700 text-white rounded-lg font-bold text-sm shadow-md transition-colors flex items-center gap-2">
                                                    <Edit size={16}/> Lưu Slot
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BlockManagement;