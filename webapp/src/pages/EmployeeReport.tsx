import React, { useState, useMemo } from 'react';
import { Users, Plus, Award, Trash2, X, Edit2, Save } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import type { EmployeeStat } from '../context/AppContext';

export default function EmployeeReport() {
    const { employeeStats, employees, addEmployeeStat, updateEmployeeStat, deleteEmployeeStat } = useAppContext();
    const [showAddForm, setShowAddForm] = useState(false);

    // Derived unique months for filter
    const uniqueMonths = useMemo(() => Array.from(new Set(employeeStats.map(s => s.month))), [employeeStats]);
    const [selectedMonthFilter, setSelectedMonthFilter] = useState<string>('');

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState({
        month: '',
        employeeName: '',
        daysWorked: '' as number | '',
        otPay: '' as number | '',
        totalPay: '' as number | '',
        performance: ''
    });

    const [form, setForm] = useState({
        month: 'เดือนกันยายน 2026',
        employeeName: '',
        daysWorked: '' as number | '',
        otPay: '' as number | '',
        totalPay: '' as number | '',
        performance: ''
    });

    const PERFORMANCE_OPTIONS = [
        { value: 'เหรียญทอง', label: 'ดีเยี่ยม (เหรียญทอง)' },
        { value: 'เหรียญเงิน', label: 'ดีมาก (เหรียญเงิน)' },
        { value: 'เหรียญทองแดง', label: 'ดี (เหรียญทองแดง)' },
        { value: 'ทั่วไป', label: 'ทั่วไป' },
        { value: 'แย่ระดับ 1', label: 'ควรปรับปรุง (แย่ระดับ 1)' },
        { value: 'แย่ระดับ 2', label: 'ควรปรับปรุงมาก (แย่ระดับ 2)' },
        { value: 'แย่ระดับ 3', label: 'วิกฤต (แย่ระดับ 3)' }
    ];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const days = Number(form.daysWorked);
        if (!form.employeeName || isNaN(days)) return;

        addEmployeeStat({
            ...form,
            daysWorked: days,
            otPay: Number(form.otPay) || 0,
            totalPay: Number(form.totalPay) || 0,
            performance: form.performance
        });
        setShowAddForm(false);
        setForm({ ...form, employeeName: '', daysWorked: '' as number | '', otPay: '' as number | '', totalPay: '' as number | '', performance: '' });
    };

    const handleEditClick = (stat: EmployeeStat) => {
        setEditingId(stat.id);
        setEditForm({
            month: stat.month,
            employeeName: stat.employeeName,
            daysWorked: stat.daysWorked,
            otPay: stat.otPay,
            totalPay: stat.totalPay,
            performance: stat.performance || ''
        });
    };

    const handleSaveEdit = (id: string) => {
        const days = Number(editForm.daysWorked);
        if (!editForm.employeeName || isNaN(days)) return;
        updateEmployeeStat(id, {
            ...editForm,
            daysWorked: days,
            otPay: Number(editForm.otPay) || 0,
            totalPay: Number(editForm.totalPay) || 0,
            performance: editForm.performance || undefined
        });
        setEditingId(null);
    };

    const getEmpCode = (name: string) => {
        const emp = employees.find(e => e.name === name);
        return emp && emp.empCode ? emp.empCode : '-';
    };

    const filteredStats = selectedMonthFilter
        ? employeeStats.filter(s => s.month === selectedMonthFilter)
        : employeeStats;

    // สรุปตัวเลขสำหรับ Summary Cards
    const totalEmployees = employees.length;
    const uniqueActiveEmployees = new Set(filteredStats.filter(s => s.daysWorked > 0).map(s => s.employeeName)).size;
    const totalMonthlyPay = filteredStats.reduce((sum, s) => sum + (s.totalPay || 0), 0);
    const totalDays = filteredStats.reduce((sum, s) => sum + (s.daysWorked || 0), 0);
    const dailyPayEst = totalDays > 0 ? totalMonthlyPay / totalDays : 0;

    const getPerformanceBadge = (perf?: string, daysWorked?: number) => {
        if (!perf) return daysWorked && daysWorked >= 24 ? <span title="ดีเยี่ยม (อิงจากวันทำงาน)"><Award size={20} color="var(--warning)" style={{ filter: 'drop-shadow(0 0 5px rgba(245, 158, 11, 0.4))' }} /></span> : '-';
        switch (perf) {
            case 'เหรียญทอง': return <span title="ดีเยี่ยม (เหรียญทอง)"><Award size={20} color="#FFD700" style={{ filter: 'drop-shadow(0 0 5px rgba(255, 215, 0, 0.6))' }} /></span>;
            case 'เหรียญเงิน': return <span title="ดีมาก (เหรียญเงิน)"><Award size={20} color="#C0C0C0" style={{ filter: 'drop-shadow(0 0 5px rgba(192, 192, 192, 0.8))' }} /></span>;
            case 'เหรียญทองแดง': return <span title="ดี (เหรียญทองแดง)"><Award size={20} color="#CD7F32" style={{ filter: 'drop-shadow(0 0 5px rgba(205, 127, 50, 0.6))' }} /></span>;
            case 'ทั่วไป': return <span style={{ color: 'var(--text-muted)' }}>ทั่วไป</span>;
            case 'แย่ระดับ 1': return <span className="badge badge-warning" style={{ background: '#f59e0b', color: '#fff' }}>แย่ 1</span>;
            case 'แย่ระดับ 2': return <span className="badge badge-danger" style={{ background: '#ef4444', color: '#fff' }}>แย่ 2</span>;
            case 'แย่ระดับ 3': return <span className="badge badge-danger" style={{ background: '#b91c1c', color: '#fff' }}>แย่ 3</span>;
            default: return '-';
        }
    };

    const cardBase: React.CSSProperties = {
        backdropFilter: 'blur(12px)',
        border: '1.5px solid var(--glass-border)',
        borderRadius: '16px',
        padding: '1.25rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        background: 'var(--glass)',
        boxShadow: '0 2px 12px rgba(0,0,0,0.08)'
    };

    return (
        <div className="animate-slide-in">
            <header className="page-header">
                <div>
                    <h2><Users size={24} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }} />สถิติทำงานพนักงาน</h2>
                    <p>รายงานสถิติการทำงาน, OT และการจ่ายค่าจ้าง</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowAddForm(!showAddForm)}>
                    <Plus size={18} /> {showAddForm ? 'ปิดฟอร์ม' : 'เพิ่มสถิติบุคลากร'}
                </button>
            </header>

            {/* Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem', marginBottom: '1.75rem' }}>
                {/* Card 1 */}
                <div style={{ ...cardBase, background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)', border: 'none', boxShadow: '0 4px 20px rgba(99,102,241,0.35)' }}>
                    <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: '12px', padding: '0.75rem', display: 'flex' }}>
                        <Users size={26} color="#fff" />
                    </div>
                    <div>
                        <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.75)', marginBottom: '0.15rem' }}>จำนวนพนักงานทั้งหมด</div>
                        <div style={{ fontSize: '2.2rem', fontWeight: '800', color: '#fff', lineHeight: 1 }}>{totalEmployees}</div>
                        <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.65)', marginTop: '0.15rem' }}>คน</div>
                    </div>
                </div>
                {/* Card 2 */}
                <div style={cardBase}>
                    <div style={{ background: 'rgba(16,185,129,0.15)', borderRadius: '12px', padding: '0.75rem', display: 'flex' }}>
                        <Users size={26} color="var(--success)" />
                    </div>
                    <div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.15rem' }}>
                            พนักงานที่มาทำงาน{selectedMonthFilter ? '' : ' (รวมทุกเดือน)'}
                        </div>
                        <div style={{ fontSize: '2.2rem', fontWeight: '800', color: 'var(--success)', lineHeight: 1 }}>{uniqueActiveEmployees}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                            {selectedMonthFilter || 'ทุกเดือน'}
                        </div>
                    </div>
                </div>
                {/* Card 3 */}
                <div style={cardBase}>
                    <div style={{ background: 'rgba(245,158,11,0.15)', borderRadius: '12px', padding: '0.75rem', display: 'flex' }}>
                        <Award size={26} color="var(--warning)" />
                    </div>
                    <div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.15rem' }}>ค่าจ้างประจำวัน (เฉลี่ย)</div>
                        <div style={{ fontSize: '1.7rem', fontWeight: '800', color: 'var(--warning)', lineHeight: 1 }}>
                            ฿{dailyPayEst > 0 ? dailyPayEst.toLocaleString('th-TH', { maximumFractionDigits: 0 }) : '—'}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>บาท / วัน</div>
                    </div>
                </div>
                {/* Card 4 */}
                <div style={cardBase}>
                    <div style={{ background: 'rgba(99,102,241,0.15)', borderRadius: '12px', padding: '0.75rem', display: 'flex' }}>
                        <Users size={26} color="var(--primary)" />
                    </div>
                    <div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.15rem' }}>ค่าจ้างประจำเดือน</div>
                        <div style={{ fontSize: '1.7rem', fontWeight: '800', color: 'var(--primary)', lineHeight: 1 }}>
                            ฿{totalMonthlyPay.toLocaleString('th-TH', { maximumFractionDigits: 0 })}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                            บาท {selectedMonthFilter ? `(${selectedMonthFilter})` : '(ทั้งหมด)'}
                        </div>
                    </div>
                </div>
            </div>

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
                    <form style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'end' }} onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label className="input-label">ชื่อพนักงาน</label>
                            <select className="input-field" value={form.employeeName} onChange={e => setForm({ ...form, employeeName: e.target.value })} required>
                                <option value="" disabled>-- เลือกพนักงาน --</option>
                                {employees.map(emp => (
                                    <option key={emp.id} value={emp.name}>{emp.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="input-group">
                            <label className="input-label">เดือน/ปี</label>
                            <input type="text" className="input-field" placeholder="อ้างอิงจากยอดจ่ายประจำเดือน" value={form.month} onChange={e => setForm({ ...form, month: e.target.value })} required />
                        </div>
                        <div className="input-group">
                            <label className="input-label">จำนวนวันทำงาน</label>
                            <input type="number" className="input-field" max="31" min="0" value={form.daysWorked} onChange={e => setForm({ ...form, daysWorked: e.target.value as any })} required />
                        </div>
                        <div className="input-group">
                            <label className="input-label">ค่า OT (บาท)</label>
                            <input type="number" className="input-field" min="0" value={form.otPay} onChange={e => setForm({ ...form, otPay: e.target.value as any })} />
                        </div>
                        <div className="input-group">
                            <label className="input-label">ประสิทธิภาพ</label>
                            <select className="input-field" value={form.performance} onChange={e => setForm({ ...form, performance: e.target.value })}>
                                <option value="">-- ไม่ระบุ --</option>
                                {PERFORMANCE_OPTIONS.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                        </div>
                        <div className="input-group" style={{ gridColumn: 'span 2' }}>
                            <label className="input-label">รวมยอดรับ (บาท)</label>
                            <input type="number" className="input-field" min="0" value={form.totalPay} onChange={e => setForm({ ...form, totalPay: e.target.value as any })} required />
                        </div>
                        <div className="input-group">
                            <button type="submit" className="btn btn-primary" style={{ width: '100%', height: '42px' }}>บันทึกสถิติ</button>
                        </div>
                    </form>
                </div>
            )}

            <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <label className="input-label" style={{ marginBottom: 0 }}>เลือกเดือน/ปี:</label>
                <select
                    className="input-field"
                    style={{ width: 'auto', minWidth: '200px' }}
                    value={selectedMonthFilter}
                    onChange={e => setSelectedMonthFilter(e.target.value)}
                >
                    <option value="">-- ทั้งหมด --</option>
                    {uniqueMonths.map(m => (
                        <option key={m} value={m}>{m}</option>
                    ))}
                </select>
            </div>

            <div className="table-container">
                <div style={{ padding: '1rem', color: 'var(--text-muted)' }}><small>* แสดงข้อมูลล่าสุดสูงสุด 100 รายการ เพื่อความรวดเร็ว</small></div>
                <table>
                    <thead>
                        <tr>
                            <th>รหัสพนักงาน</th>
                            <th>ชื่อพนักงาน</th>
                            <th style={{ textAlign: 'center' }}>วันทำงานจริง</th>
                            <th style={{ textAlign: 'right' }}>ค่าล่วงเวลา (OT)</th>
                            <th style={{ textAlign: 'right' }}>รวมมูลค่าเงินเดือนจ่าย</th>
                            <th style={{ textAlign: 'center' }}>ประสิทธิภาพ</th>
                            <th style={{ width: '80px', textAlign: 'center' }}>จัดการ</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredStats.length === 0 ? (
                            <tr><td colSpan={7} style={{ textAlign: 'center' }}>ไม่มีข้อมูลพนักงาน</td></tr>
                        ) : filteredStats.slice(0, 100).map((stat) => (
                            <tr key={stat.id}>
                                <td style={{ color: 'var(--text-muted)' }}>{getEmpCode(stat.employeeName)}</td>
                                <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                                    {editingId === stat.id ? (
                                        <select className="input-field" style={{ padding: '0.4rem', width: '150px' }} value={editForm.employeeName} onChange={e => setEditForm({ ...editForm, employeeName: e.target.value })}>
                                            <option value="" disabled>เลือกพนักงาน</option>
                                            {employees.map(emp => (
                                                <option key={emp.id} value={emp.name}>{emp.name}</option>
                                            ))}
                                        </select>
                                    ) : (
                                        stat.employeeName
                                    )}
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    {editingId === stat.id ? (
                                        <input type="number" className="input-field" style={{ padding: '0.4rem', width: '70px', textAlign: 'center' }} max="31" min="0" value={editForm.daysWorked} onChange={e => setEditForm({ ...editForm, daysWorked: e.target.value as any })} />
                                    ) : (
                                        <span className={`badge ${stat.daysWorked >= 20 ? 'badge-success' : 'badge-warning'}`}>
                                            {stat.daysWorked} วัน
                                        </span>
                                    )}
                                </td>
                                <td style={{ textAlign: 'right', color: 'var(--text-muted)' }}>
                                    {editingId === stat.id ? (
                                        <input type="number" className="input-field" style={{ padding: '0.4rem', width: '100px', textAlign: 'right' }} min="0" value={editForm.otPay} onChange={e => setEditForm({ ...editForm, otPay: e.target.value as any })} />
                                    ) : (
                                        `฿${stat.otPay.toLocaleString()}`
                                    )}
                                </td>
                                <td style={{ textAlign: 'right', fontWeight: 'bold' }}>
                                    {editingId === stat.id ? (
                                        <input type="number" className="input-field" style={{ padding: '0.4rem', width: '100px', textAlign: 'right' }} min="0" value={editForm.totalPay} onChange={e => setEditForm({ ...editForm, totalPay: e.target.value as any })} />
                                    ) : (
                                        `฿${stat.totalPay.toLocaleString()}`
                                    )}
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    {editingId === stat.id ? (
                                        <select
                                            className="input-field"
                                            style={{ padding: '0.4rem', width: '130px', margin: '0 auto' }}
                                            value={editForm.performance}
                                            onChange={e => setEditForm({ ...editForm, performance: e.target.value })}
                                        >
                                            <option value="">-ไม่ระบุ-</option>
                                            {PERFORMANCE_OPTIONS.map(opt => (
                                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                                            ))}
                                        </select>
                                    ) : (
                                        getPerformanceBadge(stat.performance, stat.daysWorked)
                                    )}
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    {editingId === stat.id ? (
                                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                            <button className="btn btn-success" style={{ padding: '0.3rem' }} onClick={() => handleSaveEdit(stat.id)} title="บันทึก">
                                                <Save size={16} />
                                            </button>
                                            <button className="btn btn-secondary" style={{ padding: '0.3rem' }} onClick={() => setEditingId(null)} title="ยกเลิก">
                                                <X size={16} />
                                            </button>
                                        </div>
                                    ) : (
                                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                            <button className="btn btn-secondary" style={{ padding: '0.3rem', border: 'none', background: 'transparent' }} onClick={() => handleEditClick(stat)} title="แก้ไข">
                                                <Edit2 size={16} />
                                            </button>
                                            <button className="btn btn-danger" style={{ padding: '0.3rem', border: 'none', background: 'transparent' }} onClick={() => window.confirm('คุณต้องการลบข้อมูลนี้ใช่หรือไม่?') && deleteEmployeeStat(stat.id)} title="ลบข้อมูล">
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
