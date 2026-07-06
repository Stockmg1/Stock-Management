import { useState } from 'react';
import { Users, Plus, Trash2, Edit2, X, Save } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import type { Employee } from '../context/AppContext';

export default function MasterEmployees() {
    const { employees, addEmployee, updateEmployee, deleteEmployee } = useAppContext();
    const [showAddForm, setShowAddForm] = useState(false);

    const initialFormState: Omit<Employee, 'id'> = {
        empCode: '',
        name: '',
        nickname: '',
        startDate: '',
        position: '',
        phone: '',
        address: ''
    };

    const [form, setForm] = useState(initialFormState);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState(initialFormState);

    const handleAddSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name.trim()) return;
        addEmployee({ ...form, name: form.name.trim() });
        setForm(initialFormState);
        setShowAddForm(false);
    };

    const handleEditClick = (emp: Employee) => {
        setEditingId(emp.id);
        setEditForm({
            empCode: emp.empCode || '',
            name: emp.name,
            nickname: emp.nickname || '',
            startDate: emp.startDate || '',
            position: emp.position || '',
            phone: emp.phone || '',
            address: emp.address || ''
        });
    };

    const handleSaveEdit = (id: string) => {
        if (!editForm.name.trim()) return;
        updateEmployee(id, { ...editForm, name: editForm.name.trim() });
        setEditingId(null);
    };

    const handleCancelEdit = () => {
        setEditingId(null);
    };

    return (
        <div className="animate-slide-in">
            <header className="page-header">
                <div>
                    <h2><Users size={24} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }} />จัดการรายชื่อพนักงาน</h2>
                    <p>เพิ่ม แก้ไข หรือลบรายชื่อและข้อมูลของพนักงานในระบบ</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowAddForm(!showAddForm)}>
                    <Plus size={18} /> {showAddForm ? 'ปิดแบบฟอร์ม' : 'เพิ่มพนักงานใหม่'}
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
                    <form style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'end' }} onSubmit={handleAddSubmit}>
                        <div className="input-group">
                            <label className="input-label">ชื่อ - นามสกุล *</label>
                            <input type="text" className="input-field" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="เช่น นายสมชาย ใจดี" />
                        </div>
                        <div className="input-group">
                            <label className="input-label">รหัสพนักงาน</label>
                            <input type="text" className="input-field" value={form.empCode} onChange={e => setForm({ ...form, empCode: e.target.value })} placeholder="เช่น EMP-001" />
                        </div>
                        <div className="input-group">
                            <label className="input-label">ชื่อเล่น</label>
                            <input type="text" className="input-field" value={form.nickname} onChange={e => setForm({ ...form, nickname: e.target.value })} placeholder="เช่น ชาย" />
                        </div>
                        <div className="input-group">
                            <label className="input-label">ตำแหน่ง</label>
                            <input type="text" className="input-field" value={form.position} onChange={e => setForm({ ...form, position: e.target.value })} placeholder="เช่น ช่างทั่วไป" />
                        </div>
                        <div className="input-group">
                            <label className="input-label">เริ่มงานเมื่อ</label>
                            <input type="date" className="input-field" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} />
                        </div>
                        <div className="input-group">
                            <label className="input-label">เบอร์ติดต่อ</label>
                            <input type="text" className="input-field" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="08X-XXX-XXXX" />
                        </div>
                        <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                            <label className="input-label">ที่อยู่</label>
                            <input type="text" className="input-field" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="ที่อยู่ปัจจุบัน" />
                        </div>
                        <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                            <button type="submit" className="btn btn-success" style={{ background: 'var(--success)', border: 'none', color: '#fff', padding: '0.75rem 1.5rem', borderRadius: '8px', cursor: 'pointer', marginTop: '0.5rem' }}>
                                บันทึกพนักงาน
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="table-container shadow">
                <table>
                    <thead>
                        <tr>
                            <th style={{ width: '80px' }}>No.</th>
                            <th style={{ width: '100px' }}>รหัสพนักงาน</th>
                            <th>ชื่อ - นามสกุล</th>
                            <th>ชื่อเล่น</th>
                            <th>ตำแหน่ง</th>
                            <th>เริ่มงาน</th>
                            <th>เบอร์โทร</th>
                            <th style={{ width: '120px', textAlign: 'center' }}>จัดการ</th>
                        </tr>
                    </thead>
                    <tbody>
                        {employees.length === 0 ? (
                            <tr><td colSpan={8} style={{ textAlign: 'center' }}>ไม่มีข้อมูลพนักงาน</td></tr>
                        ) : employees.map(emp => (
                            <tr key={emp.id}>
                                <td>{emp.id.slice(-4)}</td>
                                {editingId === emp.id ? (
                                    <>
                                        <td><input className="input-field" style={{ padding: '0.4rem', width: '80px' }} value={editForm.empCode} onChange={e => setEditForm({ ...editForm, empCode: e.target.value })} placeholder="EMP-001" /></td>
                                        <td><input className="input-field" style={{ padding: '0.4rem' }} value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} /></td>
                                        <td><input className="input-field" style={{ padding: '0.4rem', width: '100px' }} value={editForm.nickname} onChange={e => setEditForm({ ...editForm, nickname: e.target.value })} /></td>
                                        <td><input className="input-field" style={{ padding: '0.4rem', width: '120px' }} value={editForm.position} onChange={e => setEditForm({ ...editForm, position: e.target.value })} /></td>
                                        <td><input type="date" className="input-field" style={{ padding: '0.4rem' }} value={editForm.startDate} onChange={e => setEditForm({ ...editForm, startDate: e.target.value })} /></td>
                                        <td><input className="input-field" style={{ padding: '0.4rem', width: '120px' }} value={editForm.phone} onChange={e => setEditForm({ ...editForm, phone: e.target.value })} /></td>
                                        <td style={{ textAlign: 'center' }}>
                                            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                                <button className="btn btn-success" style={{ padding: '0.4rem' }} onClick={() => handleSaveEdit(emp.id)} title="บันทึก">
                                                    <Save size={16} />
                                                </button>
                                                <button className="btn btn-secondary" style={{ padding: '0.4rem' }} onClick={handleCancelEdit} title="ยกเลิก">
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </>
                                ) : (
                                    <>
                                        <td>{emp.empCode || '-'}</td>
                                        <td style={{ fontWeight: 500 }}>
                                            {emp.name}
                                            {emp.address && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 400, marginTop: '4px' }}>📍 {emp.address}</div>}
                                        </td>
                                        <td>{emp.nickname || '-'}</td>
                                        <td>{emp.position || '-'}</td>
                                        <td>{emp.startDate || '-'}</td>
                                        <td>{emp.phone || '-'}</td>
                                        <td style={{ textAlign: 'center' }}>
                                            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                                <button className="btn btn-secondary" style={{ padding: '0.4rem', background: 'transparent' }} onClick={() => handleEditClick(emp)} title="แก้ไขข้อมูล">
                                                    <Edit2 size={16} />
                                                </button>
                                                <button className="btn btn-danger" style={{ padding: '0.4rem', border: 'none', background: 'transparent' }} onClick={() => window.confirm('คุณต้องการลบข้อมูลพนักงานนี้ใช่หรือไม่?') && deleteEmployee(emp.id)} title="ลบข้อมูลพนักงาน">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
