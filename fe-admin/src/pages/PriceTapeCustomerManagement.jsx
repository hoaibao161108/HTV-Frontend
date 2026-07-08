import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FileText, Save, Trash2, Plus } from 'lucide-react';

const PriceTapeCustomerManagement = () => {
    const [data, setData] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [tapes, setTapes] = useState([]);
    const [formData, setFormData] = useState({ priceTapeCustomerId: null, customerId: '', tapeId: '', priceAmount: 0 });

    useEffect(() => {
        loadAll();
    }, []);

    const loadAll = async () => {
        const [resData, resCust, resTape] = await Promise.all([
            axios.get('http://localhost:8080/api/price-tape-customers'),
            axios.get('http://localhost:8080/api/customers'),
            axios.get('http://localhost:8080/api/tapes')
        ]);
        setData(resData.data);
        setCustomers(resCust.data);
        setTapes(resTape.data);
    };

    const handleSave = async () => {
        await axios.post('http://localhost:8080/api/price-tape-customers/save', formData);
        alert("Đã lưu!");
        loadAll();
    };

    return (
        <div className="p-6 bg-slate-50">
            <h2 className="text-2xl font-bold mb-6">Quản lý Giá theo Mã Băng</h2>
            
            {/* Form nhập liệu */}
            <div className="grid grid-cols-4 gap-4 bg-white p-4 rounded-lg shadow mb-6">
                <select onChange={e => setFormData({...formData, customerId: e.target.value})} className="border p-2 rounded">
                    <option value="">Chọn khách hàng</option>
                    {customers.map(c => <option key={c.customerId} value={c.customerId}>{c.fullName}</option>)}
                </select>
                
                <select onChange={e => setFormData({...formData, tapeId: e.target.value})} className="border p-2 rounded">
                    <option value="">Chọn cuốn băng</option>
                    {tapes.map(t => <option key={t.tapeId} value={t.tapeId}>{t.tapeName}</option>)}
                </select>

                <input type="number" placeholder="Số tiền" onChange={e => setFormData({...formData, priceAmount: e.target.value})} className="border p-2 rounded" />
                
                <button onClick={handleSave} className="bg-blue-600 text-white p-2 rounded flex items-center justify-center gap-2 font-bold">
                    <Save size={18}/> Lưu
                </button>
            </div>

            {/* Bảng hiển thị */}
            <table className="w-full bg-white rounded-lg shadow">
                <thead>
                    <tr className="bg-slate-200 text-left">
                        <th className="p-3">Khách hàng</th>
                        <th className="p-3">Tên băng</th>
                        <th className="p-3">Giá tiền</th>
                        <th className="p-3">Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    {data.map(item => (
                        <tr key={item.priceTapeCustomerId} className="border-b">
                            <td className="p-3">{item.customerName}</td>
                            <td className="p-3">{item.tapeName}</td>
                            <td className="p-3 font-bold text-emerald-600">{item.priceAmount.toLocaleString()} đ</td>
                            <td className="p-3"><Trash2 className="text-red-500 cursor-pointer" size={18}/></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default PriceTapeCustomerManagement;