import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Đường dẫn gốc gọi xuống Spring Boot
const BASE_URL = 'http://localhost:8080/api';

const PermissionManagement = () => {
    // Các State lưu trữ dữ liệu
    const [users, setUsers] = useState([]);
    const [channels, setChannels] = useState([]);
    
    // State quản lý việc đang click vào User nào, và Kênh nào đang được tích
    const [selectedUserId, setSelectedUserId] = useState(null);
    const [checkedChannels, setCheckedChannels] = useState([]);

    // 1. Chạy ngay khi vừa mở trang: Tải danh sách User và danh sách Kênh
    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            // Lấy danh sách nhân viên (Dùng lại API cũ em đã viết)
            const resUsers = await axios.get(`${BASE_URL}/users/active`);
            setUsers(resUsers.data);

            // Lấy danh sách tất cả các kênh (API mới)
            const resChannels = await axios.get(`${BASE_URL}/permissions/channels`);
            setChannels(resChannels.data);
        } catch (error) {
            console.error("Lỗi tải dữ liệu ban đầu:", error);
        }
    };

    // 2. Xử lý khi click vào tên 1 nhân viên ở cột bên trái
    const handleUserClick = async (userId) => {
        setSelectedUserId(userId); // Bôi đậm dòng đang chọn
        
        try {
            // Gọi API hỏi Backend xem User này đang có quyền ở những Kênh nào
            const res = await axios.get(`${BASE_URL}/permissions/user/${userId}`);
            
            // Backend trả về mảng ID các kênh (VD: [1, 2, 5]), ta đưa vào State để tích Checkbox
            setCheckedChannels(res.data);
        } catch (error) {
            console.error("Lỗi lấy quyền user:", error);
            setCheckedChannels([]); // Lỗi thì bỏ tích hết
        }
    };

    // 3. Xử lý khi người dùng tích/bỏ tích 1 ô Checkbox ở cột bên phải
    const handleCheckboxChange = (channelId) => {
        if (checkedChannels.includes(channelId)) {
            // Nếu đã tích rồi -> Bỏ tích (Xóa ID khỏi mảng)
            setCheckedChannels(checkedChannels.filter(id => id !== channelId));
        } else {
            // Nếu chưa tích -> Tích vào (Thêm ID vào mảng)
            setCheckedChannels([...checkedChannels, channelId]);
        }
    };

    // 4. Xử lý khi bấm nút "Lưu phân quyền"
    const handleSave = async () => {
        if (!selectedUserId) {
            alert("Vui lòng chọn 1 nhân viên ở cột bên trái trước!");
            return;
        }

        try {
            // Gửi ID nhân viên và mảng ID các kênh được tích xuống Backend
            await axios.post(`${BASE_URL}/permissions/save`, {
                userId: selectedUserId,
                channelIds: checkedChannels
            });
            alert("Đã lưu phân quyền thành công!");
        } catch (error) {
            console.error("Lỗi khi lưu phân quyền:", error);
            alert("Có lỗi xảy ra, không thể lưu!");
        }
    };

    return (
        <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
            <h2 style={{ marginBottom: '20px' }}>Phân Quyền Người Dùng Theo Kênh</h2>
            
            {/* Vùng chia 2 cột */}
            <div style={{ display: 'flex', gap: '20px', height: '70vh' }}>
                
                {/* --- CỘT TRÁI: DANH SÁCH USER --- */}
                <div style={{ flex: 4, border: '1px solid #ccc', borderRadius: '5px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ backgroundColor: '#007bff', color: 'white', padding: '10px', fontWeight: 'bold' }}>
                        Danh sách người dùng
                    </div>
                    <div style={{ overflowY: 'auto', flex: 1 }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <tbody>
                                {users.map(user => (
                                    <tr 
                                        key={user.userId} 
                                        onClick={() => handleUserClick(user.userId)}
                                        style={{ 
                                            borderBottom: '1px solid #eee', 
                                            cursor: 'pointer',
                                            // Đổi màu nền nếu dòng này đang được click
                                            backgroundColor: selectedUserId === user.userId ? '#d1ecf1' : 'transparent'
                                        }}
                                    >
                                        <td style={{ padding: '12px 10px' }}>
                                            <strong>{user.name}</strong> <br/>
                                            <small style={{ color: '#666' }}>({user.code})</small>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* --- CỘT PHẢI: DANH SÁCH KÊNH --- */}
                <div style={{ flex: 6, border: '1px solid #ccc', borderRadius: '5px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ backgroundColor: '#f8f9fa', borderBottom: '1px solid #ccc', padding: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ color: '#333' }}>Danh sách Kênh được thao tác</strong>
                        <button 
                            onClick={handleSave}
                            style={{ padding: '8px 15px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                        >
                            Lưu phân quyền
                        </button>
                    </div>
                    
                    <div style={{ overflowY: 'auto', flex: 1, padding: '10px' }}>
                        {/* Nhắc nhở nếu chưa chọn User */}
                        {!selectedUserId && (
                            <div style={{ textAlign: 'center', color: '#999', marginTop: '20px' }}>
                                👈 Vui lòng chọn một người dùng bên trái để bắt đầu phân quyền
                            </div>
                        )}

                        {/* Hiển thị Checkbox khi đã chọn User */}
                        {selectedUserId && (
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#e9ecef', textAlign: 'left' }}>
                                        <th style={{ padding: '10px', width: '50px', border: '1px solid #ddd' }}>Chọn</th>
                                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>Mã kênh</th>
                                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>Tên kênh</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {channels.map(channel => (
                                        <tr key={channel.channelId} style={{ borderBottom: '1px solid #eee' }}>
                                            <td style={{ padding: '10px', textAlign: 'center', border: '1px solid #ddd' }}>
                                                <input 
                                                    type="checkbox" 
                                                    style={{ transform: 'scale(1.2)', cursor: 'pointer' }}
                                                    checked={checkedChannels.includes(channel.channelId)}
                                                    onChange={() => handleCheckboxChange(channel.channelId)}
                                                />
                                            </td>
                                            <td style={{ padding: '10px', border: '1px solid #ddd' }}>{channel.code}</td>
                                            <td style={{ padding: '10px', border: '1px solid #ddd' }}>{channel.name}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default PermissionManagement;