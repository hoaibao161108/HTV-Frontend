import React, { useState } from 'react';
import axios from 'axios';

const ChangePasswordModal = ({ isOpen, onClose, userId }) => {
    const [formData, setFormData] = useState({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    if (!isOpen) return null;

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async () => {
        if (!formData.oldPassword || !formData.newPassword || !formData.confirmPassword) {
            alert("Vui lòng điền đầy đủ các ô!");
            return;
        }

        if (formData.newPassword !== formData.confirmPassword) {
            alert("Mật khẩu xác nhận không khớp với mật khẩu mới!");
            return;
        }

        try {
            const res = await axios.post('http://localhost:8080/api/users/change-password', {
                userId: userId,
                oldPassword: formData.oldPassword,
                newPassword: formData.newPassword
            });

            if (res.data.success) {
                alert("Đổi mật khẩu thành công!");
                setFormData({ oldPassword: '', newPassword: '', confirmPassword: '' });
                onClose();
            } else {
                alert(res.data.message);
            }
        } catch (error) {
            console.error(error);
            alert("Có lỗi xảy ra khi kết nối với máy chủ!");
        }
    };

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '5px', width: '350px' }}>
                <h3 style={{ marginTop: 0, borderBottom: '1px solid #ccc', paddingBottom: '10px' }}>Đổi Mật Khẩu</h3>
                
                <div style={{ marginBottom: '10px' }}>
                    <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Mật khẩu cũ:</label>
                    <input type="password" name="oldPassword" value={formData.oldPassword} onChange={handleChange} style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} />
                </div>

                <div style={{ marginBottom: '10px' }}>
                    <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Mật khẩu mới:</label>
                    <input type="password" name="newPassword" value={formData.newPassword} onChange={handleChange} style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} />
                </div>

                <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Xác nhận mật khẩu mới:</label>
                    <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={onClose} style={{ padding: '8px 15px', cursor: 'pointer' }}>Hủy</button>
                    <button onClick={handleSubmit} style={{ padding: '8px 15px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Lưu thay đổi</button>
                </div>
            </div>
        </div>
    );
};

export default ChangePasswordModal;