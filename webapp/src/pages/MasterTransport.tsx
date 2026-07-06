import { useState } from 'react';
import { Truck, Plus, Trash2, Edit2, Save, X } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export default function MasterTransport() {
    const {
        transportCompanies, addTransportCompany, updateTransportCompany, deleteTransportCompany,
        licensePlates, addLicensePlate, updateLicensePlate, deleteLicensePlate,
        quotas, addQuota, updateQuota, deleteQuota,
        qualityCutReasons, addQualityCutReason, updateQualityCutReason, deleteQualityCutReason
    } = useAppContext();

    const [activeTab, setActiveTab] = useState<'transport' | 'license' | 'quota' | 'qualityCut'>('transport');
    const [newItem, setNewItem] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editValue, setEditValue] = useState('');

    const handleAdd = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newItem.trim()) return;

        if (activeTab === 'transport') addTransportCompany(newItem);
        else if (activeTab === 'license') addLicensePlate(newItem);
        else if (activeTab === 'quota') addQuota(newItem);
        else if (activeTab === 'qualityCut') addQualityCutReason(newItem);

        setNewItem('');
    };

    const renderList = (
        list: { id: string; name: string }[],
        deleteFn: (id: string) => void,
        updateFn: (id: string, name: string) => void,
        placeholder: string
    ) => (
        <div className="glass glass-panel" style={{ padding: '1rem' }}>
            <form onSubmit={handleAdd} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                <input
                    type="text"
                    className="input-field"
                    style={{ flex: 1 }}
                    placeholder={placeholder}
                    value={newItem}
                    onChange={(e) => setNewItem(e.target.value)}
                />
                <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
                    <Plus size={18} /> เพิ่ม
                </button>
            </form>

            <ul style={{ listStyle: 'none', padding: 0, margin: 0, border: '1px solid var(--glass-border)', borderRadius: '8px' }}>
                {list.length === 0 ? (
                    <li style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>ไม่มีข้อมูล</li>
                ) : list.map(item => (
                    <li key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 1rem', borderBottom: '1px solid var(--glass-border)', alignItems: 'center' }}>
                        {editingId === item.id ? (
                            <input type="text" className="input-field" style={{ flex: 1, padding: '0.4rem', marginRight: '1rem' }} value={editValue} onChange={e => setEditValue(e.target.value)} />
                        ) : (
                            <span>{item.name}</span>
                        )}
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            {editingId === item.id ? (
                                <>
                                    <button className="btn btn-success" style={{ padding: '0.3rem' }} onClick={() => {
                                        if (editValue.trim()) updateFn(item.id, editValue);
                                        setEditingId(null);
                                    }} title="บันทึก">
                                        <Save size={16} />
                                    </button>
                                    <button className="btn btn-secondary" style={{ padding: '0.3rem' }} onClick={() => setEditingId(null)} title="ยกเลิก">
                                        <X size={16} />
                                    </button>
                                </>
                            ) : (
                                <>
                                    <button className="btn btn-secondary" style={{ padding: '0.3rem', border: 'none', background: 'transparent' }} onClick={() => {
                                        setEditingId(item.id);
                                        setEditValue(item.name);
                                    }} title="แก้ไข">
                                        <Edit2 size={16} />
                                    </button>
                                    <button className="btn btn-danger" style={{ padding: '0.3rem', border: 'none', background: 'transparent' }} onClick={() => window.confirm('คุณต้องการลบรายการนี้ใช่หรือไม่?') && deleteFn(item.id)} title="ลบรายการ">
                                        <Trash2 size={16} />
                                    </button>
                                </>
                            )}
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );

    return (
        <div className="animate-slide-in">
            <header className="page-header">
                <div>
                    <h2><Truck size={24} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }} />จัดการข้อมูลขนส่งและโควต้า</h2>
                    <p>เพิ่ม แก้ไข ลบ ข้อมูลบริษัทขนส่ง ทะเบียนรถ โควต้า และสาเหตุการตัดคุณภาพ</p>
                </div>
            </header>

            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', borderBottom: '2px solid var(--border)' }}>
                <button
                    className={`btn ${activeTab === 'transport' ? 'btn-primary' : 'btn-secondary'}`}
                    style={activeTab === 'transport' ? {} : { background: 'transparent', border: 'none', color: 'var(--text)' }}
                    onClick={() => setActiveTab('transport')}
                >
                    บริษัทขนส่ง
                </button>
                <button
                    className={`btn ${activeTab === 'license' ? 'btn-primary' : 'btn-secondary'}`}
                    style={activeTab === 'license' ? {} : { background: 'transparent', border: 'none', color: 'var(--text)' }}
                    onClick={() => setActiveTab('license')}
                >
                    ทะเบียนรถ
                </button>
                <button
                    className={`btn ${activeTab === 'quota' ? 'btn-primary' : 'btn-secondary'}`}
                    style={activeTab === 'quota' ? {} : { background: 'transparent', border: 'none', color: 'var(--text)' }}
                    onClick={() => setActiveTab('quota')}
                >
                    โควต้า
                </button>
                <button
                    className={`btn ${activeTab === 'qualityCut' ? 'btn-primary' : 'btn-secondary'}`}
                    style={activeTab === 'qualityCut' ? {} : { background: 'transparent', border: 'none', color: 'var(--text)' }}
                    onClick={() => setActiveTab('qualityCut')}
                >
                    สาเหตุการตัดคุณภาพ
                </button>
            </div>

            {activeTab === 'transport' && renderList(transportCompanies, deleteTransportCompany, updateTransportCompany, 'ชื่อบริษัทขนส่ง...')}
            {activeTab === 'license' && renderList(licensePlates, deleteLicensePlate, updateLicensePlate, 'เลขทะเบียนรถ (เช่น กท 1234)...')}
            {activeTab === 'quota' && renderList(quotas, deleteQuota, updateQuota, 'ชื่อโควต้า...')}
            {activeTab === 'qualityCut' && renderList(qualityCutReasons, deleteQualityCutReason, updateQualityCutReason, 'สาเหตุการตัดคุณภาพ...')}
        </div>
    );
}
