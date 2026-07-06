import { useState } from 'react';
import { Package, Edit2, X, Save, Trash2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import type { StockMovement } from '../context/AppContext';
import { formatThaiDate } from '../utils/dateFormat';

export default function StockOut() {
    const {
        stocks, updateStock,
        transportCompanies, licensePlates,
        stockMovements, updateStockMovement, deleteStockMovement
    } = useAppContext();

    const [editingHistoryId, setEditingHistoryId] = useState<string | null>(null);
    const [historyEditForm, setHistoryEditForm] = useState<Partial<StockMovement>>({});

    const handleEditHistoryClick = (sm: StockMovement) => {
        setEditingHistoryId(sm.id);
        setHistoryEditForm({ ...sm });
    };

    const handleSaveHistoryEdit = (smOriginal: StockMovement) => {
        const oldQtyDiff = smOriginal.type === 'in' ? (smOriginal.netWeight || 0) : -(smOriginal.netWeight || 0);
        let newNet = Number(historyEditForm.netWeight) || 0;
        if (historyEditForm.grossWeight !== undefined && historyEditForm.tareWeight !== undefined) {
            newNet = (Number(historyEditForm.grossWeight) || 0) - (Number(historyEditForm.tareWeight) || 0);
        }
        const newQtyDiff = (historyEditForm.type || smOriginal.type) === 'in' ? newNet : -newNet;
        const newItemId = historyEditForm.itemId || smOriginal.itemId;
        if (newItemId !== smOriginal.itemId) {
            updateStock(smOriginal.itemId, -oldQtyDiff);
            updateStock(newItemId, newQtyDiff);
        } else {
            const netChange = newQtyDiff - oldQtyDiff;
            if (netChange !== 0) updateStock(smOriginal.itemId, netChange);
        }
        const itemName = stocks.find(s => s.id === newItemId)?.name || historyEditForm.itemName || smOriginal.itemName;
        updateStockMovement(smOriginal.id, { ...historyEditForm, netWeight: newNet, itemName });
        setEditingHistoryId(null);
    };

    const outMovements = stockMovements.filter(sm => sm.type === 'out').slice(0, 100);
    const totalNet = outMovements.reduce((acc, sm) => acc + (sm.netWeight || 0), 0);

    return (
        <div className="animate-slide-in">
            <header className="page-header">
                <div>
                    <h2><Package size={24} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }} />ประวัติเบิกสินค้าออก</h2>
                    <p>ตรวจสอบและแก้ไขประวัติการเบิกสินค้าออก</p>
                </div>
            </header>

            <div className="table-container shadow">
                <div style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)' }}>
                    <small>* แสดงประวัติการเบิกออก 100 รายการล่าสุด</small>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>วันที่โหลด</th>
                            <th>วันที่ลง</th>
                            <th>สินค้า</th>
                            <th>เลขที่บิล</th>
                            <th>ทะเบียนรถ</th>
                            <th>บริษัทขนส่ง</th>
                            <th>สุทธิ (กก.)</th>
                            <th style={{ textAlign: 'right' }}>ยอดรับสุทธิ (฿)</th>
                            <th style={{ textAlign: 'center' }}>การจัดการ</th>
                        </tr>
                    </thead>
                    <tbody>
                        {outMovements.length === 0 ? (
                            <tr><td colSpan={9} style={{ textAlign: 'center', padding: '2rem' }}>ยังไม่มีประวัติการทำรายการเบิกออก</td></tr>
                        ) : outMovements.map(sm => (
                            <tr key={sm.id}>
                                <td>
                                    {editingHistoryId === sm.id
                                        ? <input type="date" className="input-field" style={{ padding: '0.4rem', width: '130px' }} value={historyEditForm.loadDate || sm.loadDate || ''} onChange={e => setHistoryEditForm({ ...historyEditForm, loadDate: e.target.value })} />
                                        : formatThaiDate(sm.loadDate)}
                                </td>
                                <td>
                                    {editingHistoryId === sm.id
                                        ? <input type="date" className="input-field" style={{ padding: '0.4rem', width: '130px' }} value={historyEditForm.unloadDate || sm.unloadDate || ''} onChange={e => setHistoryEditForm({ ...historyEditForm, unloadDate: e.target.value })} />
                                        : formatThaiDate(sm.unloadDate)}
                                </td>
                                <td style={{ fontWeight: 500 }}>
                                    {editingHistoryId === sm.id
                                        ? <select className="input-field" style={{ padding: '0.4rem', width: '150px' }} value={historyEditForm.itemId || sm.itemId} onChange={e => setHistoryEditForm({ ...historyEditForm, itemId: e.target.value })}>
                                            {stocks.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                                          </select>
                                        : sm.itemName}
                                </td>
                                <td>
                                    {editingHistoryId === sm.id
                                        ? <input type="text" className="input-field" style={{ padding: '0.4rem', width: '100px' }} value={historyEditForm.billNumber || ''} onChange={e => setHistoryEditForm({ ...historyEditForm, billNumber: e.target.value })} />
                                        : sm.billNumber || '-'}
                                </td>
                                <td>
                                    {editingHistoryId === sm.id ? (
                                        <>
                                            <input type="text" className="input-field" style={{ padding: '0.4rem', width: '120px' }} list="plate-opts-out" value={historyEditForm.licensePlate || ''} onChange={e => setHistoryEditForm({ ...historyEditForm, licensePlate: e.target.value })} />
                                            <datalist id="plate-opts-out">{licensePlates.map(lp => <option key={lp.id} value={lp.name} />)}</datalist>
                                        </>
                                    ) : sm.licensePlate || '-'}
                                </td>
                                <td>
                                    {editingHistoryId === sm.id ? (
                                        <>
                                            <input type="text" className="input-field" style={{ padding: '0.4rem', width: '120px' }} list="company-opts-out" value={historyEditForm.transportCompany || ''} onChange={e => setHistoryEditForm({ ...historyEditForm, transportCompany: e.target.value })} />
                                            <datalist id="company-opts-out">{transportCompanies.map(tc => <option key={tc.id} value={tc.name} />)}</datalist>
                                        </>
                                    ) : sm.transportCompany || '-'}
                                </td>
                                <td style={{ textAlign: 'right', fontWeight: 600 }}>
                                    {editingHistoryId === sm.id
                                        ? <input type="number" className="input-field" style={{ padding: '0.4rem', width: '100px', textAlign: 'right' }} value={historyEditForm.netWeight === undefined ? sm.netWeight : historyEditForm.netWeight} onChange={e => setHistoryEditForm({ ...historyEditForm, netWeight: e.target.value === '' ? undefined : Number(e.target.value) })} />
                                        : `-${sm.netWeight?.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`}
                                </td>
                                <td style={{ textAlign: 'right', fontWeight: 600, color: 'var(--success)' }}>
                                    {sm.totalPrice ? sm.totalPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'}
                                    {sm.paymentMethod && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{sm.paymentMethod}</div>}
                                </td>
                                <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                                    {editingHistoryId === sm.id ? (
                                        <>
                                            <button className="btn btn-success" style={{ padding: '0.3rem', marginRight: '0.25rem' }} onClick={() => handleSaveHistoryEdit(sm)} title="บันทึก"><Save size={16} /></button>
                                            <button className="btn btn-secondary" style={{ padding: '0.3rem' }} onClick={() => setEditingHistoryId(null)} title="ยกเลิก"><X size={16} /></button>
                                        </>
                                    ) : (
                                        <>
                                            <button className="btn btn-secondary" style={{ padding: '0.3rem', border: 'none', background: 'transparent' }} onClick={() => handleEditHistoryClick(sm)} title="แก้ไข"><Edit2 size={16} /></button>
                                            <button className="btn btn-danger" style={{ padding: '0.3rem', border: 'none', background: 'transparent' }} onClick={() => {
                                                if (confirm('ต้องการย้อนกลับและลบรายการนี้ใช่หรือไม่? ยอดสินค้าจะถูกคืนกลับ')) {
                                                    updateStock(sm.itemId, sm.netWeight || 0); // คืนค่า
                                                    deleteStockMovement(sm.id);
                                                }
                                            }} title="ลบรายการ"><Trash2 size={16} /></button>
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr style={{ backgroundColor: 'var(--surface)', fontWeight: 'bold' }}>
                            <td colSpan={6} style={{ textAlign: 'right', paddingRight: '1rem' }}>รวมยอด (ไม่เกิน 100 รายการ)</td>
                            <td style={{ textAlign: 'right', color: 'var(--danger)' }}>
                                -{totalNet.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} กก.
                            </td>
                            <td style={{ textAlign: 'right', color: 'var(--success)' }}>
                                {outMovements.reduce((acc, sm) => acc + (sm.totalPrice || 0), 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ฿
                            </td>
                            <td></td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    );
}
