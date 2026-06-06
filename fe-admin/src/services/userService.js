import axios from 'axios';

// Đường dẫn gốc gọi thẳng xuống Spring Boot của em
const BASE_URL = 'http://localhost:8080';

export const UserService = {
    // Gọi API lấy danh sách user đang hoạt động
    getActiveUsers: () => axios.get(`${BASE_URL}/api/users/active`),
    
    // Gọi API Thêm/Sửa user
    saveUser: (userData) => axios.post(`${BASE_URL}/api/users/save`, userData),
    
    // Gọi API Xóa user
    deleteUser: (id) => axios.put(`${BASE_URL}/api/users/delete/${id}`),
};