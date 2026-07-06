import { useState } from 'react';
import { Package, Edit2, X, Save, Trash2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import type { StockMovement } from '../context/AppContext';
import { formatThaiDate } from '../utils/dateFormat';

export default function StockIn() {
    const {
        stocks, updateStock,
        licensePlates,
        stockMovements, updateStockMovement, deleteStockMovement
    } = useAppContext();

    const now = new Date();
    const _today = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().split('T')[0];

    const [editingHistoryId, setEditingHistoryId] = useState<string | null>(null);
    const [historyEditForm, setHistoryEditForm] = useState<Partial<StockMovement>>({});

    const [summaryFilterType, setSummaryFilterType] = useState<'all' | 'daily' | 'monthly' | 'yearly' | 'custom'>('all');
    const [summaryViewMode, setSummaryViewMode] = useState<'all' | 'has_stock' | 'no_stock'>('all');
    const [summaryDay, setSummaryDay] = useState(_today.split('-')[2]);
    const [summaryMonth, setSummaryMonth] = useState(_today.split('-')[1]);
    const [summaryYear, setSummaryYear] = useState(_today.split('-')[0]);
    const [summaryStartDate, setSummaryStartDate] = useState(_today);
    const [summaryEndDate, setSummaryEndDate] = useState(_today);

    const filteredMovements = stockMovements.filter(m => {
        if (m.type !== 'in') return false;
        const mDate = m.loadDate || (m.timestamp && m.timestamp.split('T')[0]) || _today;
        switch (summaryFilterType) {
            case 'all': return true;
            case 'daily': return mDate === `${summaryYear}-${summaryMonth}-${summaryDay}`;
            case 'monthly': return mDate.startsWith(`${summaryYear}-${summaryMonth}`);
            case 'yearly': return mDate.startsWith(`${summaryYear}`);
            case 'custom': return mDate >= summaryStartDate && mDate <= summaryEndDate;
            default: return true;
        }
    });

    interface SummaryData { weight: number; amount: number; name?: string; }

    const initSummary = (): Record<string, SummaryData> => {
        const obj: Record<string, SummaryData> = { 'total': { weight: 0, amount: 0, name: 'ยอดรวมประจำวันทั้งสิ้น' } };
        // Pre-fill all active stocks
        stocks.forEach(s => {
            obj[s.id] = { weight: 0, amount: 0, name: s.name };
        });
        return obj;
    };

    const summaries = filteredMovements.reduce((acc, curr) => {
        const amount = curr.totalPrice ?? ((curr.netWeight || 0) * (curr.pricePerKg || 0));
        acc['total'].weight += (curr.netWeight || 0);
        acc['total'].amount += amount;

        let targetId = curr.itemId;

        // Fallback for older data that might not have itemId or has a different itemName
        if (!targetId || !acc[targetId]) {
            const matchedStock = stocks.find(s => s.name === curr.itemName);
            if (matchedStock) {
                targetId = matchedStock.id;
            } else {
                // If it's a completely unseen item name in stocks
                targetId = curr.itemName || 'misc';
            }
        }

        if (!acc[targetId]) {
            acc[targetId] = { weight: 0, amount: 0, name: targetId === 'misc' ? 'อื่นๆ' : targetId };
        }

        acc[targetId].weight += (curr.netWeight || 0);
        acc[targetId].amount += amount;

        return acc;
    }, initSummary());

    const summaryCards = [
        { title: 'ยอดรวมประจำวันทั้งสิ้น', data: summaries['total'] },
        ...stocks.map(s => ({
            title: `ยอดรวมซื้อ ${s.name}`,
            data: summaries[s.id] || { weight: 0, amount: 0, name: s.name }
        })),
        ...Object.keys(summaries)
            .filter(k => k !== 'total' && !stocks.some(s => s.id === k))
            .map(k => ({
                title: `ยอดรวมซื้อ ${summaries[k].name}`,
                data: summaries[k]
            }))
    ];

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

    return (
        <div className="animate-slide-in">
            <header className="page-header">
                <div>
                    <h2><Package size={24} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }} />ประวัติการรับสินค้าเข้า</h2>
                    <p>ตรวจสอบและจัดการรายการรับซื้อวัตถุดิบ/สินค้าเข้าลาน</p>
                </div>
            </header>

            {/* ─── Summary Panel ─── */}
            <div className="glass glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem', border: '2px solid var(--danger)' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                        <h3 style={{ fontSize: '1.2rem', color: 'var(--danger)', margin: 0, marginTop: '5px' }}>สรุปยอดรับซื้อ</h3>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
                            <div style={{ display: 'flex', gap: '0.25rem', padding: '4px', background: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                                <button className={`btn ${summaryViewMode === 'has_stock' ? 'btn-primary' : ''}`} style={{ padding: '0.3rem 0.6rem', fontSize: '0.85rem', background: summaryViewMode === 'has_stock' ? '' : 'transparent', color: summaryViewMode === 'has_stock' ? '' : 'var(--text-muted)', border: 'none' }} onClick={() => setSummaryViewMode('has_stock')}>เฉพาะที่มีของ</button>
                                <button className={`btn ${summaryViewMode === 'no_stock' ? 'btn-primary' : ''}`} style={{ padding: '0.3rem 0.6rem', fontSize: '0.85rem', background: summaryViewMode === 'no_stock' ? '' : 'transparent', color: summaryViewMode === 'no_stock' ? '' : 'var(--text-muted)', border: 'none' }} onClick={() => setSummaryViewMode('no_stock')}>เฉพาะที่ไม่มีของ</button>
                                <button className={`btn ${summaryViewMode === 'all' ? 'btn-primary' : ''}`} style={{ padding: '0.3rem 0.6rem', fontSize: '0.85rem', background: summaryViewMode === 'all' ? '' : 'transparent', color: summaryViewMode === 'all' ? '' : 'var(--text-muted)', border: 'none' }} onClick={() => setSummaryViewMode('all')}>ทั้งหมด</button>
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                {(['all', 'daily', 'monthly', 'yearly', 'custom'] as const).map(f => (
                                    <button key={f} className={`btn ${summaryFilterType === f ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setSummaryFilterType(f)} style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                                        {f === 'all' ? 'ทั้งหมด' : f === 'daily' ? 'รายวัน' : f === 'monthly' ? 'รายเดือน' : f === 'yearly' ? 'รายปี' : 'กำหนดเอง'}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {summaryFilterType === 'custom' && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                            <label style={{ fontWeight: 'bold' }}>ตั้งแต่:</label>
                            <input type="date" className="input-field" style={{ padding: '0.4rem', border: '1px solid var(--border)', borderRadius: '6px' }} value={summaryStartDate} onChange={e => setSummaryStartDate(e.target.value)} />
                            <label style={{ fontWeight: 'bold' }}>ถึง:</label>
                            <input type="date" className="input-field" style={{ padding: '0.4rem', border: '1px solid var(--border)', borderRadius: '6px' }} value={summaryEndDate} onChange={e => setSummaryEndDate(e.target.value)} />
                        </div>
                    )}
                    {summaryFilterType !== 'all' && summaryFilterType !== 'custom' && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                            <label style={{ fontWeight: 'bold' }}>{summaryFilterType === 'daily' ? 'ประจำวันที่:' : summaryFilterType === 'monthly' ? 'ประจำเดือน:' : 'ประจำปี:'}</label>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                {summaryFilterType === 'daily' && (
                                    <select className="input-field" style={{ padding: '0.4rem', border: '1px solid var(--border)', borderRadius: '6px' }} value={summaryDay} onChange={e => setSummaryDay(e.target.value)}>
                                        {Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0')).map(d => <option key={d} value={d}>{d}</option>)}
                                    </select>
                                )}
                                {(summaryFilterType === 'daily' || summaryFilterType === 'monthly') && (
                                    <select className="input-field" style={{ padding: '0.4rem', border: '1px solid var(--border)', borderRadius: '6px' }} value={summaryMonth} onChange={e => setSummaryMonth(e.target.value)}>
                                        {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map(m => <option key={m} value={m}>{m}</option>)}
                                    </select>
                                )}
                                <select className="input-field" style={{ padding: '0.4rem', border: '1px solid var(--border)', borderRadius: '6px' }} value={summaryYear} onChange={e => setSummaryYear(e.target.value)}>
                                    {Array.from({ length: 10 }, (_, i) => String(new Date().getFullYear() - 5 + i)).map(y => <option key={y} value={y}>{y}</option>)}
                                </select>
                            </div>
                        </div>
                    )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                    {summaryCards.filter(card => {
                        const isTotal = card.title === 'ยอดรวมประจำวันทั้งสิ้น';
                        if (summaryViewMode === 'has_stock') return isTotal || card.data.weight > 0;
                        if (summaryViewMode === 'no_stock') return !isTotal && card.data.weight === 0;
                        return true;
                    }).map((card) => {
                        const isTotalCard = card.title === 'ยอดรวมประจำวันทั้งสิ้น';
                        return (
                        <div key={card.title} style={{ padding: '1rem', borderRadius: '8px' }}>
                            <div style={{ fontWeight: 'bold', color: 'var(--danger)', fontSize: isTotalCard ? '1.1rem' : '1rem', display: 'flex', flexDirection: isTotalCard ? 'column' : 'row', gap: '2px', marginBottom: '0.75rem' }}>
                                <span>{card.title}</span>
                                {isTotalCard && <span style={{ fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 'normal' }}>(คือยอดรวมที่รับซื้อทั้งหมด)</span>}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'var(--background)', padding: '0.5rem 1rem', borderRadius: '12px', border: '1px solid var(--border)' }}>
                                <div style={{ flex: 1, borderBottom: '1.5px solid var(--text-main)', textAlign: 'center', fontWeight: 'bold', paddingBottom: '4px' }}>
                                    {card.data.weight.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                </div>
                                <span>กก.</span>
                                <div style={{ flex: 1, borderBottom: '1.5px solid var(--text-main)', textAlign: 'center', fontWeight: 'bold', paddingBottom: '4px' }}>
                                    {card.data.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </div>
                                <span style={{ fontWeight: 'bold' }}>฿</span>
                            </div>
                        </div>
                    )})}
                </div>
            </div>

            {/* ─── History Table ─── */}
            <div className="glass glass-panel" style={{ padding: '1rem 1.5rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.05rem' }}>ประวัติการรับของ</h3>
                <small style={{ color: 'var(--text-muted)' }}>( แสดง 100 รายการล่าสุด )</small>
            </div>
            <div className="table-container shadow">
                <table>
                    <thead>
                        <tr>
                            <th>วันที่รับซื้อ</th>
                            <th>สินค้า</th>
                            <th>เลขที่บิล</th>
                            <th>ทะเบียนรถ</th>
                            <th>สุทธิ (กก.)</th>
                            <th>เป็นเงิน (บาท)</th>
                            <th style={{ textAlign: 'center' }}>การจัดการ</th>
                        </tr>
                    </thead>
                    <tbody>
                        {stockMovements.filter(sm => sm.type === 'in').length === 0 ? (
                            <tr><td colSpan={7} style={{ textAlign: 'center' }}>ยังไม่มีประวัติการทำรายการรับเข้า</td></tr>
                        ) : (() => {
                            return stockMovements.filter(sm => sm.type === 'in').slice(0, 100).map(sm => (
                                <tr key={sm.id}>
                                    <td>
                                        {editingHistoryId === sm.id
                                            ? <input type="date" className="input-field" style={{ padding: '0.4rem', width: '130px' }} value={historyEditForm.loadDate || sm.loadDate} onChange={e => setHistoryEditForm({ ...historyEditForm, loadDate: e.target.value })} />
                                            : formatThaiDate(sm.loadDate)}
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
                                            ? <input type="text" className="input-field" style={{ padding: '0.4rem', width: '100px' }} value={historyEditForm.billNumber || sm.billNumber || ''} onChange={e => setHistoryEditForm({ ...historyEditForm, billNumber: e.target.value })} />
                                            : sm.billNumber || '-'}
                                    </td>
                                    <td>
                                        {editingHistoryId === sm.id ? (
                                            <>
                                                <input type="text" className="input-field" style={{ padding: '0.4rem', width: '120px' }} list="plate-opts-in" value={historyEditForm.licensePlate || sm.licensePlate || ''} onChange={e => setHistoryEditForm({ ...historyEditForm, licensePlate: e.target.value })} />
                                                <datalist id="plate-opts-in">{licensePlates.map(lp => <option key={lp.id} value={lp.name} />)}</datalist>
                                            </>
                                        ) : sm.licensePlate || '-'}
                                    </td>
                                    <td style={{ textAlign: 'right', fontWeight: 600 }}>
                                        {editingHistoryId === sm.id
                                            ? <input type="number" className="input-field" style={{ padding: '0.4rem', width: '100px', textAlign: 'right' }} value={historyEditForm.netWeight === undefined ? sm.netWeight : historyEditForm.netWeight} onChange={e => setHistoryEditForm({ ...historyEditForm, netWeight: e.target.value === '' ? undefined : Number(e.target.value) })} />
                                            : `+${sm.netWeight?.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`}
                                    </td>
                                    <td style={{ textAlign: 'right', fontWeight: 600, color: 'var(--success)' }}>
                                        {editingHistoryId === sm.id
                                            ? <input type="number" className="input-field" style={{ padding: '0.4rem', width: '100px', textAlign: 'right' }} value={historyEditForm.totalPrice === undefined ? sm.totalPrice : historyEditForm.totalPrice} onChange={e => setHistoryEditForm({ ...historyEditForm, totalPrice: e.target.value === '' ? undefined : Number(e.target.value) })} />
                                            : ((sm.totalPrice ?? ((sm.netWeight || 0) * (sm.pricePerKg || 0))).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }))}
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
                                                        updateStock(sm.itemId, -(sm.netWeight || 0));
                                                        deleteStockMovement(sm.id);
                                                    }
                                                }} title="ลบรายการ"><Trash2 size={16} /></button>
                                            </>
                                        )}
                                    </td>
                                </tr>
                            ));
                        })()}
                    </tbody>
                    <tfoot>
                        <tr style={{ backgroundColor: 'var(--surface)', fontWeight: 'bold' }}>
                            <td colSpan={4} style={{ textAlign: 'right', paddingRight: '1rem' }}>รวมยอด (ไม่เกิน 100 รายการ)</td>
                            <td style={{ textAlign: 'right', color: 'var(--primary)' }}>
                                {stockMovements.filter(sm => sm.type === 'in').slice(0, 100).reduce((acc, sm) => acc + (sm.netWeight || 0), 0).toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                            </td>
                            <td style={{ textAlign: 'right', color: 'var(--danger)' }}>
                                {stockMovements.filter(sm => sm.type === 'in').slice(0, 100).reduce((acc, sm) => acc + (sm.totalPrice ?? ((sm.netWeight || 0) * (sm.pricePerKg || 0))), 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </td>
                            <td></td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    );
}
