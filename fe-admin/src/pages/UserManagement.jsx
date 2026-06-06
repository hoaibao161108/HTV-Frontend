import React, { useState, useEffect } from 'react';
import { UserService } from '../services/userService';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);

    // State lưu trữ dữ liệu người dùng đang nhập trên Form
    const [formData, setFormData] = useState({
        userId: null,
        name: '',
        code: '', // Tên đăng nhập
        pass: '',
        departmentId: 1,
        phoneNumber: ''
    });

    // Danh sách phòng ban mô phỏng theo hình ảnh sếp gửi
    const departments = [
        { id: 1, name: 'Quảng cáo' },
        { id: 2, name: 'Kế toán' },
        { id: 3, name: 'KT-SXCT' },
        { id: 4, name: 'Phát hành' },
        { id: 5, name: 'Ban giám đốc' }
    ];

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await UserService.getActiveUsers();
            setUsers(response.data);
        } catch (error) {
            console.error("Lỗi khi tải danh sách người dùng:", error);
        }
    };

    // Mở form Thêm mới (Xóa trắng các ô nhập liệu)
    const handleAdd = () => {
        setCurrentUser(null); 
        setFormData({ userId: null, name: '', code: '', pass: '', departmentId: 1, phoneNumber: '' });
        setIsModalOpen(true);
    };

    // Mở form Chỉnh sửa (Đổ dữ liệu cũ vào các ô nhập liệu)
    const handleEdit = (user) => {
        setCurrentUser(user);
        setFormData({
            userId: user.userId,
            name: user.name || '',
            code: user.code || '',
            pass: user.pass || '',
            departmentId: user.departmentId || 1,
            phoneNumber: user.phoneNumber || ''
        });
        setIsModalOpen(true);
    };

    // Ghi nhận mỗi khi người dùng gõ phím vào ô input
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Xử lý khi bấm nút Cập nhật / Lưu
    const handleSave = async () => {
        if (!formData.code || !formData.name) {
            alert("Vui lòng nhập đủ Tên đăng nhập và Tên người dùng!");
            return;
        }

        try {
            const res = await UserService.saveUser(formData);
            if(res.data.success) {
                alert("Đã lưu thành công!");
                setIsModalOpen(false); // Đóng popup
                fetchUsers(); // Tải lại bảng
            } else {
                alert(res.data.message); // Báo lỗi nếu trùng mã Code
            }
        } catch (error) {
            alert("Lỗi kết nối khi lưu người dùng!");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa người dùng này không?")) {
            try {
                const res = await UserService.deleteUser(id);
                if(res.data.success) {
                    alert("Đã xóa thành công!");
                    fetchUsers();
                }
            } catch (error) {
                alert("Lỗi khi xóa người dùng!");
            }
        }
    };

    return (
        <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                <h2 style={{ margin: 0 }}>Quản lý Người Dùng</h2>
                <button 
                    onClick={handleAdd}
                    style={{ padding: '8px 15px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                >
                    + Thêm mới User
                </button>
            </div>

            {/* BẢNG DANH SÁCH USER (GRID) */}
            <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #ddd' }}>
                <thead>
                    <tr style={{ backgroundColor: '#e9ecef', textAlign: 'left' }}>
                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>ID</th>
                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>Tên đăng nhập (Code)</th>
                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>Tên người dùng</th>
                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>Phòng ban</th>
                        <th style={{ padding: '10px', border: '1px solid #ddd' }}>Hành động</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map((user, index) => {
                        // Tìm tên phòng ban dựa vào ID
                        const deptName = departments.find(d => d.id === user.departmentId)?.name || 'Chưa xếp phòng';
                        
                        return (
                            <tr key={user.userId} style={{ borderBottom: '1px solid #ddd' }}>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{index + 1}</td>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{user.code}</td>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{user.name}</td>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{deptName}</td>
                                <td style={{ padding: '10px', border: '1px solid #ddd', width: '150px' }}>
                                    <button 
                                        onClick={() => handleEdit(user)}
                                        style={{ padding: '5px 10px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer', marginRight: '5px' }}
                                    >
                                        Edit
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(user.userId)}
                                        style={{ padding: '5px 10px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                    {users.length === 0 && (
                        <tr>
                            <td colSpan="5" style={{ padding: '20px', textAlign: 'center' }}>Không có dữ liệu</td>
                        </tr>
                    )}
                </tbody>
            </table>

            {/* POPUP FORM NHẬP LIỆU */}
            {isModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '5px', width: '500px', boxShadow: '0 4px 8px rgba(0,0,0,0.2)' }}>
                        <h3 style={{ marginTop: 0, borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
                            {currentUser ? 'Cập nhật người dùng' : 'Thêm mới người dùng'}
                        </h3>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '15px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Mã người dùng (Hệ thống tự sinh):</label>
                                <input type="text" value={formData.userId || ''} readOnly placeholder="Tự động tạo" style={{ width: '100%', padding: '8px', backgroundColor: '#e9ecef', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }} />
                            </div>
                            
                            <div>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Tên người dùng:</label>
                                <input type="text" name="name" value={formData.name} onChange={handleChange} style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }} />
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Tên đăng nhập:</label>
                                <input type="text" name="code" value={formData.code} onChange={handleChange} style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }} />
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Mật khẩu:</label>
                                <input type="password" name="pass" value={formData.pass} onChange={handleChange} style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }} />
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Phòng ban:</label>
                                <select name="departmentId" value={formData.departmentId} onChange={handleChange} style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }}>
                                    {departments.map(d => (
                                        <option key={d.id} value={d.id}>{d.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Số điện thoại:</label>
                                <input type="text" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }} />
                            </div>
                        </div>

                        <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                            <button onClick={() => setIsModalOpen(false)} style={{ padding: '8px 15px', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer', backgroundColor: '#f8f9fa' }}>Hủy</button>
                            <button onClick={handleSave} style={{ padding: '8px 15px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cập nhật</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserManagement;