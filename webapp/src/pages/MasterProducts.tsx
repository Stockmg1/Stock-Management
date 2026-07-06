import { useState } from 'react';
import { Package, Plus, Trash2, X, Save, Edit2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export default function MasterProducts() {
    const { stocks, addStockItem, deleteStockItem, updateStockItemDetails } = useAppContext();
    const [showAddForm, setShowAddForm] = useState(false);
    const [newItem, setNewItem] = useState(() => ({ id: `item-${Math.floor(1000 + Math.random() * 9000)}`, name: '', quantity: '' as number | '', unit: 'ชิ้น' }));

    const toggleAddForm = () => {
        if (!showAddForm) {
            setNewItem({ ...newItem, id: `item-${Math.floor(1000 + Math.random() * 9000)}` });
        }
        setShowAddForm(!showAddForm);
    };

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState({ id: '', name: '', quantity: '' as number | '', unit: '' });

    // Default product options combining expected master list and any existing to avoid missing options
    const productOptions = Array.from(new Set([
        "ไม้เบญจพรรณ", "ไม้สับเชื้อเพลิง", "ขี้เลื่อย,ขี้กบ", "ไม้ยางพารา",
        "ไม้ยูคาลิปตัส", "ไม้ยาว 3 เมตร", "ไม้มะพร้าว", "ไม้ท่อนใหญ่ (เกินขนาด)",
        "ปีกไม้", "ไม้มะขาม", "เปลือกยูคาหยาบ", "ไม้ยูคาลิปตัส (เกินขนาด)", "ไม้ยูคาสับ",
        ...stocks.map(s => s.name)
    ]));
    const handleAddSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const qty = Number(newItem.quantity);
        if (!newItem.name.trim() || !newItem.id.trim() || isNaN(qty)) return;
        
        const isDuplicateName = stocks.some(s => s.name.trim().toLowerCase() === newItem.name.trim().toLowerCase());
        const isDuplicateId = stocks.some(s => s.id.trim().toLowerCase() === newItem.id.trim().toLowerCase());
        if (isDuplicateName) {
            alert('มีชื่อสินค้านี้ในระบบแล้ว กรุณาใช้ชื่ออื่น หรือค้นหาสินค้าเดิม');
            return;
        }
        if (isDuplicateId) {
            alert('มีรหัสสินค้านี้ในระบบแล้ว กรุณาใช้รหัสอื่น');
            return;
        }

        addStockItem({ ...newItem, id: newItem.id.trim(), name: newItem.name.trim(), quantity: qty });
        setNewItem({ id: `item-${Math.floor(1000 + Math.random() * 9000)}`, name: '', quantity: '' as number | '', unit: 'ชิ้น' });
        setShowAddForm(false);
    };


    const handleSaveEdit = (id: string) => {
        const qty = Number(editForm.quantity);
        if (!editForm.name.trim() || !editForm.id.trim() || isNaN(qty)) return;

        const isDuplicateName = stocks.some(s => s.id !== id && s.name.trim().toLowerCase() === editForm.name.trim().toLowerCase());
        const isDuplicateId = stocks.some(s => s.id !== id && s.id.trim().toLowerCase() === editForm.id.trim().toLowerCase());
        if (isDuplicateName) {
            alert('มีชื่อสินค้านี้ในระบบแล้ว กรุณาใช้ชื่ออื่น');
            return;
        }
        if (isDuplicateId) {
            alert('มีรหัสสินค้านี้ในระบบแล้ว กรุณาใช้รหัสอื่น');
            return;
        }

        updateStockItemDetails(id, { id: editForm.id.trim(), name: editForm.name.trim(), quantity: qty, unit: editForm.unit });
        setEditingId(null);
    };

    return (
        <div className="animate-slide-in">
            <header className="page-header">
                <div>
                    <h2><Package size={24} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }} />จัดการรายการสินค้า</h2>
                    <p>เพิ่ม แก้ไข หรือลบรายการสินค้าในระบบ</p>
                </div>
                <button className="btn btn-primary" onClick={toggleAddForm}>
                    <Plus size={18} /> {showAddForm ? 'ปิดแบบฟอร์ม' : 'เพิ่มสินค้าใหม่'}
                </button>
            </header>

            {showAddForm && (
                <div className="glass glass-panel" style={{ padding: '2rem', marginBottom: '2rem', position: 'relative' }}>
                    <button
                        type="button"
                        onClick={() => setShowAddForm(false)}
                        style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.2rem' }}
                        title="ปิดหน้าต่าง"
                    >
                        <X size={20} />
                    </button>
                    <form style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr auto', gap: '1rem', alignItems: 'end' }} onSubmit={handleAddSubmit}>
                        <div className="input-group">
                            <label className="input-label">รหัสสินค้า</label>
                            <input type="text" className="input-field" value={newItem.id} onChange={e => setNewItem({ ...newItem, id: e.target.value })} required />
                        </div>
                        <div className="input-group">
                            <label className="input-label">ชื่อสินค้า/วัตถุดิบ</label>
                            <input type="text" className="input-field" list="product-suggestions" value={newItem.name} onChange={e => setNewItem({ ...newItem, name: e.target.value })} required />
                            <datalist id="product-suggestions">
                                {productOptions.map(opt => <option key={opt} value={opt} />)}
                            </datalist>
                        </div>
                        <div className="input-group">
                            <label className="input-label">จำนวนตั้งต้น</label>
                            <input type="number" className="input-field" value={newItem.quantity} onChange={e => setNewItem({ ...newItem, quantity: e.target.value as any })} required />
                        </div>
                        <div className="input-group">
                            <label className="input-label">หน่วย</label>
                            <input type="text" className="input-field" value={newItem.unit} onChange={e => setNewItem({ ...newItem, unit: e.target.value })} required />
                        </div>
                        <button type="submit" className="btn btn-success" style={{ background: 'var(--success)', border: 'none', color: '#fff', padding: '0.75rem 1.5rem', borderRadius: '8px', cursor: 'pointer', marginBottom: '1rem' }}>
                            บันทึกสินค้า
                        </button>
                    </form>
                </div>
            )}

            <div className="table-container shadow">
                <table>
                    <thead>
                        <tr>
                            <th>รหัสสินค้า</th>
                            <th>ชื่อสินค้า</th>
                            <th>จำนวนตั้งต้นเริ่มระบบ</th>
                            <th>หน่วย</th>
                            <th>อัพเดทล่าสุด</th>
                            <th style={{ width: '80px', textAlign: 'center' }}>จัดการ</th>
                        </tr>
                    </thead>
                    <tbody>
                        {stocks.length === 0 ? (
                            <tr><td colSpan={6} style={{ textAlign: 'center' }}>ไม่มีข้อมูลสินค้า</td></tr>
                        ) : stocks.map(item => (
                            <tr key={item.id}>
                                <td>
                                    {editingId === item.id ? (
                                        <input type="text" className="input-field" style={{ padding: '0.4rem', width: '100px' }} value={editForm.id} onChange={e => setEditForm({ ...editForm, id: e.target.value })} />
                                    ) : (
                                        item.id
                                    )}
                                </td>
                                <td style={{ fontWeight: 500 }}>
                                    {editingId === item.id ? (
                                        <select
                                            className="input-field"
                                            style={{ padding: '0.4rem', width: '100%', minWidth: '150px' }}
                                            value={editForm.name}
                                            onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                                        >
                                            {productOptions.map(opt => (
                                                <option key={opt} value={opt}>{opt}</option>
                                            ))}
                                        </select>
                                    ) : (
                                        item.name
                                    )}
                                </td>
                                <td>
                                    {item.quantity.toLocaleString()}
                                </td>
                                <td>
                                    {editingId === item.id ? (
                                        <input type="text" className="input-field" style={{ padding: '0.4rem', width: '80px' }} value={editForm.unit} onChange={e => setEditForm({ ...editForm, unit: e.target.value })} />
                                    ) : (
                                        item.unit
                                    )}
                                </td>
                                <td style={{ color: 'var(--text-muted)' }}>{item.lastUpdated}</td>
                                <td style={{ textAlign: 'center' }}>
                                    {editingId === item.id ? (
                                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                            <button className="btn btn-success" style={{ padding: '0.4rem' }} onClick={() => handleSaveEdit(item.id)} title="บันทึกจำนวนใหม่">
                                                <Save size={16} />
                                            </button>
                                            <button className="btn btn-secondary" style={{ padding: '0.4rem' }} onClick={() => setEditingId(null)} title="ยกเลิก">
                                                <X size={16} />
                                            </button>
                                        </div>
                                    ) : (
                                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                            <button 
                                                className="btn btn-secondary" 
                                                style={{ padding: '0.4rem', border: 'none', background: 'transparent', cursor: 'pointer' }} 
                                                onClick={() => {
                                                    setEditingId(item.id);
                                                    setEditForm({ id: item.id, name: item.name, quantity: item.quantity, unit: item.unit });
                                                }} 
                                                title="แก้ไขรายการ"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button 
                                                className="btn btn-danger" 
                                                style={{ 
                                                    padding: '0.4rem', 
                                                    border: 'none', 
                                                    background: 'transparent',
                                                    opacity: item.quantity > 0 ? 0.3 : 1,
                                                    cursor: item.quantity > 0 ? 'not-allowed' : 'pointer'
                                                }} 
                                                onClick={() => item.quantity <= 0 && window.confirm('คุณต้องการลบสินค้านี้ใช่หรือไม่?') && deleteStockItem(item.id)} 
                                                disabled={item.quantity > 0}
                                                title={item.quantity > 0 ? "ต้องเบิกสินค้าให้หมดก่อนจึงจะลบได้" : "ลบสินค้า"}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
