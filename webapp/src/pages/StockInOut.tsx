import { useState } from 'react';
import { Package, Plus, Edit2, X, Save, Trash2, List } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import type { StockMovement } from '../context/AppContext';


export default function StockInOut() {
    const {
        stocks, updateStock, updateStockItemDetails, deleteStockItem,
        transportCompanies, licensePlates, quotas, qualityCutReasons,
        stockMovements, addStockMovement, updateStockMovement, deleteStockMovement
    } = useAppContext();

    // Default current date
    const _today = new Date().toISOString().split('T')[0];

    // Transaction Form
    const [txForm, setTxForm] = useState({
        itemId: '',
        type: 'in' as 'in' | 'out',
        loadDate: _today,
        unloadDate: _today,
        billNumber: '',
        licensePlate: '',
        transportCompany: '',
        quota: '',
        grossWeight: '' as number | '',
        tareWeight: '' as number | '',
        bdt: '' as number | '',
        bdtToPay: '' as number | '',
        qualityCutReason: '',
        description: ''
    });

    const [activeTab, setActiveTab] = useState<'stock' | 'history'>('stock');
    const [showAddForm, setShowAddForm] = useState(false);

    // In-Line Edit Form (Stock)
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState({ name: '', quantity: '' as number | '', unit: '' });

    // In-Line Edit Form (History)
    const [editingHistoryId, setEditingHistoryId] = useState<string | null>(null);
    const [historyEditForm, setHistoryEditForm] = useState<Partial<StockMovement>>({});

    // Allowed products when 'out'
    const allowedOutProducts = ["ไม้สับเชื้อเพลิง", "ไม้ยูคาสับ", "เปลือกยูคาหยาบ"];

    // Default product options combining expected master list and any existing to avoid missing options
    const productOptions = Array.from(new Set([
        "ไม้เบญจพรรณ", "ไม้สับเชื้อเพลิง", "ขี้เลื่อย,ขี้กบ", "ไม้ยางพารา",
        "ไม้ยูคาลิปตัส", "ไม้ยาว 3 เมตร", "ไม้มะพร้าว", "ไม้ท่อนใหญ่ (เกินขนาด)",
        "ปีกไม้", "ไม้มะขาม", "เปลือกยูคาหยาบ", "ไม้ยูคาลิปตัส (เกินขนาด)", "ไม้ยูคาสับ",
        ...stocks.map(s => s.name)
    ]));

    // Filtered stocks for dropdown based on type
    const availableStocks = stocks.filter(item => {
        if (txForm.type === 'out') {
            return allowedOutProducts.includes(item.name.trim());
        }
        return true;
    });

    const handleTxSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const gross = Number(txForm.grossWeight) || 0;
        const tare = Number(txForm.tareWeight) || 0;
        const netWeight = gross - tare;
        if (!txForm.itemId || netWeight <= 0) {
            alert("จำนวนน้ำหนักสุทธิต้องมากกว่า 0 และต้องเลือกสินค้า");
            return;
        }

        const selectedItem = stocks.find(s => s.id === txForm.itemId);
        if (!selectedItem) return;

        // update context
        addStockMovement({
            type: txForm.type,
            itemId: txForm.itemId,
            itemName: selectedItem.name,
            loadDate: txForm.loadDate,
            unloadDate: txForm.unloadDate,
            billNumber: txForm.billNumber,
            licensePlate: txForm.licensePlate,
            transportCompany: txForm.transportCompany,
            quota: txForm.quota,
            grossWeight: gross,
            tareWeight: tare,
            netWeight: netWeight,
            bdt: Number(txForm.bdt) || 0,
            bdtToPay: Number(txForm.bdtToPay) || 0,
            qualityCutReason: txForm.qualityCutReason,
            description: txForm.description
        });

        // change inventory quantity
        const change = txForm.type === 'in' ? netWeight : -netWeight;
        updateStock(txForm.itemId, change);

        setShowAddForm(false);
        setTxForm({
            itemId: '', type: 'in',
            loadDate: _today, unloadDate: _today, billNumber: '',
            licensePlate: '', transportCompany: '', quota: '',
            grossWeight: '' as number | '', tareWeight: '' as number | '',
            bdt: '' as number | '', bdtToPay: '' as number | '', qualityCutReason: '',
            description: ''
        });
        setActiveTab('history');
    };

    const handleEditClick = (item: any) => {
        setEditingId(item.id);
        setEditForm({ name: item.name, quantity: item.quantity, unit: item.unit });
    };

    const handleSaveEdit = (item: any) => {
        const qty = Number(editForm.quantity);
        if (isNaN(qty) || qty < 0 || !editForm.name.trim()) return;
        updateStockItemDetails(item.id, { name: editForm.name, quantity: qty, unit: editForm.unit });
        setEditingId(null);
    };

    const handleEditHistoryClick = (sm: StockMovement) => {
        setEditingHistoryId(sm.id);
        setHistoryEditForm({ ...sm });
    };

    const handleSaveHistoryEdit = (smOriginal: StockMovement) => {
        const oldQtyDiff = smOriginal.type === 'in' ? smOriginal.netWeight : -smOriginal.netWeight;

        // Let net weight be manually edited or auto computed if gross/tare are present
        let newNet = Number(historyEditForm.netWeight) || 0;
        if (historyEditForm.grossWeight !== undefined && historyEditForm.tareWeight !== undefined) {
            newNet = (Number(historyEditForm.grossWeight) || 0) - (Number(historyEditForm.tareWeight) || 0);
        }

        const newQtyDiff = historyEditForm.type === 'in' ? newNet : -newNet;
        const newItemId = historyEditForm.itemId || smOriginal.itemId;

        if (newItemId !== smOriginal.itemId) {
            updateStock(smOriginal.itemId, -oldQtyDiff);
            updateStock(newItemId, newQtyDiff);
        } else {
            const netChange = newQtyDiff - oldQtyDiff;
            if (netChange !== 0) {
                updateStock(smOriginal.itemId, netChange);
            }
        }

        const itemName = stocks.find(s => s.id === newItemId)?.name || historyEditForm.itemName || smOriginal.itemName;

        updateStockMovement(smOriginal.id, {
            ...historyEditForm,
            netWeight: newNet,
            itemName: itemName
        });
        setEditingHistoryId(null);
    };

    return (
        <div className="animate-slide-in">
            <header className="page-header">
                <div>
                    <h2><Package size={24} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }} />รับสินค้าเข้า-เบิกออก</h2>
                    <p>จัดการการรับเข้า เบิกออก บันทึกรายละเอียดขนส่ง และตรวจสอบยอดคงเหลือ</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowAddForm(!showAddForm)}>
                    <Plus size={18} /> {showAddForm ? 'ปิดแบบฟอร์ม' : 'เพิ่มรายการรับ-เบิก'}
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
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>บันทึกรายการ {txForm.type === 'in' ? 'รับเข้า' : 'เบิกออก'}</h3>
                    <form style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', alignItems: 'end' }} onSubmit={handleTxSubmit}>
                        <div className="input-group">
                            <label className="input-label">ประเภท</label>
                            <select className="input-field" value={txForm.type} onChange={e => setTxForm({ ...txForm, type: e.target.value as 'in' | 'out', itemId: '' })}>
                                <option value="in">รับชิ้นส่วน/สินค้าเข้า</option>
                                <option value="out">ขายออก/เบิกสินค้าออก</option>
                            </select>
                        </div>

                        <div className="input-group">
                            <label className="input-label">เลขที่บิล</label>
                            <input type="text" className="input-field" value={txForm.billNumber} onChange={e => setTxForm({ ...txForm, billNumber: e.target.value })} placeholder="เลขที่บิล/ใบเสร็จ" />
                        </div>

                        <div className="input-group">
                            <label className="input-label">วันที่โหลดสินค้า</label>
                            <input type="date" className="input-field" value={txForm.loadDate} onChange={e => setTxForm({ ...txForm, loadDate: e.target.value })} required />
                        </div>

                        <div className="input-group">
                            <label className="input-label">วันที่ลงสินค้า</label>
                            <input type="date" className="input-field" value={txForm.unloadDate} onChange={e => setTxForm({ ...txForm, unloadDate: e.target.value })} required />
                        </div>

                        <div className="input-group" style={{ gridColumn: '1 / -1', borderTop: '1px dashed var(--border)', paddingTop: '1rem' }}>
                            <strong style={{ display: 'block', marginBottom: '1rem' }}>ข้อมูลรถและสินค้า</strong>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>

                                <div className="input-group">
                                    <label className="input-label">ทะเบียนรถ</label>
                                    <select className="input-field" value={txForm.licensePlate} onChange={e => setTxForm({ ...txForm, licensePlate: e.target.value })}>
                                        <option value="">-- ไม่ระบุ --</option>
                                        {licensePlates.map(item => <option key={item.id} value={item.name}>{item.name}</option>)}
                                    </select>
                                </div>

                                <div className="input-group">
                                    <label className="input-label">บริษัทรับจ้างขนส่ง</label>
                                    <select className="input-field" value={txForm.transportCompany} onChange={e => setTxForm({ ...txForm, transportCompany: e.target.value })}>
                                        <option value="">-- ไม่ระบุ --</option>
                                        {transportCompanies.map(item => <option key={item.id} value={item.name}>{item.name}</option>)}
                                    </select>
                                </div>

                                <div className="input-group">
                                    <label className="input-label">โควต้า</label>
                                    <select className="input-field" value={txForm.quota} onChange={e => setTxForm({ ...txForm, quota: e.target.value })}>
                                        <option value="">-- ไม่ระบุ --</option>
                                        {quotas.map(item => <option key={item.id} value={item.name}>{item.name}</option>)}
                                    </select>
                                </div>

                                <div className="input-group">
                                    <label className="input-label">สินค้า/วัตถุดิบ *</label>
                                    <select className="input-field" value={txForm.itemId} onChange={e => setTxForm({ ...txForm, itemId: e.target.value })} required>
                                        <option value="" disabled>-- เลือกสินค้า --</option>
                                        {availableStocks.map(item => (
                                            <option key={item.id} value={item.id}>{item.name} (คงเหลือ: {item.quantity})</option>
                                        ))}
                                    </select>
                                    {txForm.type === 'out' && <small style={{ color: 'var(--primary)', marginTop: '0.2rem', display: 'block' }}>ขายออกได้เฉพาะสินค้าที่กำหนด</small>}
                                </div>

                            </div>
                        </div>

                        <div className="input-group" style={{ gridColumn: '1 / -1', backgroundColor: 'var(--background)', padding: '1rem', borderRadius: '8px' }}>
                            <strong style={{ display: 'block', marginBottom: '1rem' }}>คำนวณน้ำหนัก</strong>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
                                <div className="input-group">
                                    <label className="input-label">น้ำหนัก รวม (กก.)</label>
                                    <input type="number" className="input-field" value={txForm.grossWeight} onChange={e => setTxForm({ ...txForm, grossWeight: e.target.value as any })} />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">น้ำหนัก รถ (กก.)</label>
                                    <input type="number" className="input-field" value={txForm.tareWeight} onChange={e => setTxForm({ ...txForm, tareWeight: e.target.value as any })} />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">น้ำหนักสุทธิ (กก.)</label>
                                    <input type="number" className="input-field" value={(Number(txForm.grossWeight) || 0) - (Number(txForm.tareWeight) || 0)} readOnly style={{ backgroundColor: 'var(--surface)' }} />
                                    <small style={{ color: 'var(--text-muted)' }}>คำนวณอัตโนมัติ (น้ำหนักรวม - น้ำหนักรถ)</small>
                                </div>
                            </div>

                            {txForm.type === 'in' && (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginTop: '1rem', borderTop: '1px dashed var(--border)', paddingTop: '1rem' }}>
                                    <div className="input-group">
                                        <label className="input-label">BDT</label>
                                        <input type="number" className="input-field" value={txForm.bdt} onChange={e => setTxForm({ ...txForm, bdt: e.target.value as any })} />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">BDT ทำจ่าย</label>
                                        <input type="number" className="input-field" value={txForm.bdtToPay} onChange={e => setTxForm({ ...txForm, bdtToPay: e.target.value as any })} />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">สาเหตุการตัดคุณภาพ</label>
                                        <select className="input-field" value={txForm.qualityCutReason} onChange={e => setTxForm({ ...txForm, qualityCutReason: e.target.value })}>
                                            <option value="">-- ไม่ระบุ --</option>
                                            {qualityCutReasons.map(item => <option key={item.id} value={item.name}>{item.name}</option>)}
                                        </select>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                            <label className="input-label">หมายเหตุ (ถ้ามี)</label>
                            <input type="text" className="input-field" value={txForm.description} onChange={e => setTxForm({ ...txForm, description: e.target.value })} placeholder="รายละเอียดเพิ่มเติม" />
                        </div>

                        <div className="input-group" style={{ gridColumn: '1 / -1', textAlign: 'right' }}>
                            <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 2rem', fontSize: '1.1rem' }}>
                                <Save size={20} /> ยืนยันบันทึกข้อมูล
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Toggle Tabs */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', borderBottom: '2px solid var(--border)' }}>
                <button
                    className={`btn ${activeTab === 'stock' ? 'btn-primary' : 'btn-secondary'}`}
                    style={activeTab === 'stock' ? {} : { background: 'transparent', border: 'none', color: 'var(--text)' }}
                    onClick={() => setActiveTab('stock')}
                >
                    <Package size={18} /> ยอดคงเหลือปัจจุบัน
                </button>
                <button
                    className={`btn ${activeTab === 'history' ? 'btn-primary' : 'btn-secondary'}`}
                    style={activeTab === 'history' ? {} : { background: 'transparent', border: 'none', color: 'var(--text)' }}
                    onClick={() => setActiveTab('history')}
                >
                    <List size={18} /> ประวัติการรับ-เบิกของ
                </button>
            </div>

            {/* Content Tabs */}
            {activeTab === 'stock' && (
                <div className="table-container shadow">
                    <table>
                        <thead>
                            <tr>
                                <th>รหัสสินค้า</th>
                                <th>ชื่อสินค้า</th>
                                <th>จำนวนคงเหลือ</th>
                                <th>หน่วย</th>
                                <th>อัพเดทล่าสุด</th>
                                <th style={{ width: '120px', textAlign: 'center' }}>จัดการ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stocks.length === 0 ? (
                                <tr><td colSpan={6} style={{ textAlign: 'center' }}>ไม่มีข้อมูลสินค้า</td></tr>
                            ) : stocks.map(item => (
                                <tr key={item.id}>
                                    <td>{item.id.slice(-6)}</td>
                                    <td style={{ fontWeight: 500 }}>
                                        {editingId === item.id ? (
                                            <select
                                                className="input-field"
                                                style={{ padding: '0.4rem', width: '200px' }}
                                                value={editForm.name}
                                                onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                                            >
                                                {productOptions.map(opt => (
                                                    <option key={opt} value={opt}>{opt}</option>
                                                ))}
                                            </select>
                                        ) : item.name}
                                    </td>
                                    <td>
                                        {editingId === item.id ? (
                                            <input
                                                type="number"
                                                className="input-field"
                                                style={{ padding: '0.4rem', width: '100px' }}
                                                value={editForm.quantity}
                                                onChange={e => setEditForm({ ...editForm, quantity: e.target.value as any })}
                                            />
                                        ) : (
                                            <span className={`badge ${item.quantity <= 10 ? 'badge-danger' : 'badge-primary'}`}>
                                                {item.quantity.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                                            </span>
                                        )}
                                    </td>
                                    <td>
                                        {editingId === item.id ? (
                                            <input
                                                type="text"
                                                className="input-field"
                                                style={{ padding: '0.4rem', width: '80px' }}
                                                value={editForm.unit}
                                                onChange={e => setEditForm({ ...editForm, unit: e.target.value })}
                                            />
                                        ) : item.unit}
                                    </td>
                                    <td style={{ color: 'var(--text-muted)' }}>{item.lastUpdated}</td>
                                    <td style={{ textAlign: 'center' }}>
                                        {editingId === item.id ? (
                                            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                                <button className="btn btn-success" style={{ padding: '0.4rem' }} onClick={() => handleSaveEdit(item)} title="บันทึกจำนวนใหม่">
                                                    <Save size={16} />
                                                </button>
                                                <button className="btn btn-secondary" style={{ padding: '0.4rem' }} onClick={() => setEditingId(null)} title="ยกเลิก">
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        ) : (
                                            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                                <button className="btn btn-secondary" style={{ padding: '0.4rem', background: 'transparent' }} onClick={() => handleEditClick(item)} title="แก้ไขจำนวนสินค้า">
                                                    <Edit2 size={16} />
                                                </button>
                                                <button className="btn btn-danger" style={{ padding: '0.4rem', border: 'none', background: 'transparent' }} onClick={() => deleteStockItem(item.id)} title="ลบสินค้า">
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
            )}

            {activeTab === 'history' && (
                <div className="table-container shadow">
                    <div style={{ padding: '1rem', color: 'var(--text-muted)' }}><small>* แสดงประวัติล่าสุด 100 รายการ</small></div>
                    <table>
                        <thead>
                            <tr>
                                <th>ประเภท</th>
                                <th>วันที่โหลด</th>
                                <th>วันที่ลง</th>
                                <th>สินค้า</th>
                                <th>เลขที่บิล</th>
                                <th>ทะเบียนรถ</th>
                                <th>บริษัทขนส่ง</th>
                                <th>โควต้า</th>
                                <th>สาเหตุตัดคุณภาพ</th>
                                <th>สุทธิ (กก.)</th>
                                <th style={{ textAlign: 'center' }}>การจัดการ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stockMovements.length === 0 ? (
                                <tr><td colSpan={11} style={{ textAlign: 'center' }}>ยังไม่มีประวัติการทำรายการ</td></tr>
                            ) : stockMovements.slice(0, 100).map(sm => (
                                <tr key={sm.id}>
                                    <td>
                                        {editingHistoryId === sm.id ? (
                                            <select className="input-field" style={{ padding: '0.4rem' }} value={historyEditForm.type} onChange={e => setHistoryEditForm({ ...historyEditForm, type: e.target.value as 'in' | 'out' })}>
                                                <option value="in">รับเข้า</option>
                                                <option value="out">เบิกออก</option>
                                            </select>
                                        ) : (
                                            <span className={`badge ${sm.type === 'in' ? 'badge-success' : 'badge-danger'}`}>
                                                {sm.type === 'in' ? 'รับเข้า' : 'เบิกออก'}
                                            </span>
                                        )}
                                    </td>
                                    <td>
                                        {editingHistoryId === sm.id ? (
                                            <input type="date" className="input-field" style={{ padding: '0.4rem', width: '130px' }} value={historyEditForm.loadDate} onChange={e => setHistoryEditForm({ ...historyEditForm, loadDate: e.target.value })} />
                                        ) : sm.loadDate}
                                    </td>
                                    <td>
                                        {editingHistoryId === sm.id ? (
                                            <input type="date" className="input-field" style={{ padding: '0.4rem', width: '130px' }} value={historyEditForm.unloadDate} onChange={e => setHistoryEditForm({ ...historyEditForm, unloadDate: e.target.value })} />
                                        ) : sm.unloadDate}
                                    </td>
                                    <td style={{ fontWeight: 500 }}>
                                        {editingHistoryId === sm.id ? (
                                            <select className="input-field" style={{ padding: '0.4rem', width: '150px' }} value={historyEditForm.itemId} onChange={e => setHistoryEditForm({ ...historyEditForm, itemId: e.target.value })}>
                                                {stocks.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                                            </select>
                                        ) : sm.itemName}
                                    </td>
                                    <td>
                                        {editingHistoryId === sm.id ? (
                                            <input type="text" className="input-field" style={{ padding: '0.4rem', width: '100px' }} value={historyEditForm.billNumber || ''} onChange={e => setHistoryEditForm({ ...historyEditForm, billNumber: e.target.value })} />
                                        ) : sm.billNumber || '-'}
                                    </td>
                                    <td>
                                        {editingHistoryId === sm.id ? (
                                            <select className="input-field" style={{ padding: '0.4rem', width: '120px' }} value={historyEditForm.licensePlate || ''} onChange={e => setHistoryEditForm({ ...historyEditForm, licensePlate: e.target.value })}>
                                                <option value="">-</option>
                                                {licensePlates.map(item => <option key={item.id} value={item.name}>{item.name}</option>)}
                                            </select>
                                        ) : sm.licensePlate || '-'}
                                    </td>
                                    <td>
                                        {editingHistoryId === sm.id ? (
                                            <select className="input-field" style={{ padding: '0.4rem', width: '120px' }} value={historyEditForm.transportCompany || ''} onChange={e => setHistoryEditForm({ ...historyEditForm, transportCompany: e.target.value })}>
                                                <option value="">-</option>
                                                {transportCompanies.map(item => <option key={item.id} value={item.name}>{item.name}</option>)}
                                            </select>
                                        ) : sm.transportCompany || '-'}
                                    </td>
                                    <td>
                                        {editingHistoryId === sm.id ? (
                                            <select className="input-field" style={{ padding: '0.4rem', width: '120px' }} value={historyEditForm.quota || ''} onChange={e => setHistoryEditForm({ ...historyEditForm, quota: e.target.value })}>
                                                <option value="">-</option>
                                                {quotas.map(item => <option key={item.id} value={item.name}>{item.name}</option>)}
                                            </select>
                                        ) : sm.quota || '-'}
                                    </td>
                                    <td style={{ color: sm.qualityCutReason ? 'var(--warning)' : 'inherit' }}>
                                        {editingHistoryId === sm.id ? (
                                            <select className="input-field" style={{ padding: '0.4rem', width: '120px' }} value={historyEditForm.qualityCutReason || ''} onChange={e => setHistoryEditForm({ ...historyEditForm, qualityCutReason: e.target.value })}>
                                                <option value="">-</option>
                                                {qualityCutReasons.map(item => <option key={item.id} value={item.name}>{item.name}</option>)}
                                            </select>
                                        ) : sm.qualityCutReason || '-'}
                                    </td>
                                    <td style={{ textAlign: 'right', fontWeight: 600 }}>
                                        {editingHistoryId === sm.id ? (
                                            <input type="number" className="input-field" style={{ padding: '0.4rem', width: '100px', textAlign: 'right' }} value={historyEditForm.netWeight === undefined ? sm.netWeight : historyEditForm.netWeight} onChange={e => setHistoryEditForm({ ...historyEditForm, netWeight: e.target.value === '' ? undefined : Number(e.target.value) })} />
                                        ) : (
                                            `${sm.type === 'in' ? '+' : '-'}${sm.netWeight?.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`
                                        )}
                                    </td>
                                    <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                                        {editingHistoryId === sm.id ? (
                                            <>
                                                <button className="btn btn-success" style={{ padding: '0.3rem', marginRight: '0.25rem' }} onClick={() => handleSaveHistoryEdit(sm)} title="บันทึก">
                                                    <Save size={16} />
                                                </button>
                                                <button className="btn btn-secondary" style={{ padding: '0.3rem' }} onClick={() => setEditingHistoryId(null)} title="ยกเลิก">
                                                    <X size={16} />
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <button className="btn btn-secondary" style={{ padding: '0.3rem', border: 'none', background: 'transparent' }} onClick={() => handleEditHistoryClick(sm)} title="แก้ไขรายการ">
                                                    <Edit2 size={16} />
                                                </button>
                                                <button className="btn btn-danger" style={{ padding: '0.3rem', border: 'none', background: 'transparent' }} onClick={() => {
                                                    if (confirm("ต้องการย้อนกลับและลบรายการนี้ใช่หรือไม่? ยอดสินค้าจะถูกคืนกลับ")) {
                                                        const reverseQty = sm.type === 'in' ? -sm.netWeight : sm.netWeight;
                                                        updateStock(sm.itemId, reverseQty);
                                                        deleteStockMovement(sm.id);
                                                    }
                                                }} title="ลบรายการและคืนค่ายอดคงเหลือ">
                                                    <Trash2 size={16} />
                                                </button>
                                            </>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
