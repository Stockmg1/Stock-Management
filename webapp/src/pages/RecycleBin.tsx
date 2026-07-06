import { Trash2, RotateCcw, AlertOctagon } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import type { TrashItem } from '../context/AppContext';

export default function RecycleBin() {
    const { trash, restoreFromTrash, permanentDeleteFromTrash, emptyTrash } = useAppContext();

    const renderItemDetails = (item: TrashItem) => {
        const data = item.itemData || {};
        switch (item.type) {
            case 'transaction':
                return `บันทึกรายรับ/จ่าย: ${data.category || '-'} (ยอด: ${(data.amount || 0).toLocaleString()})`;
            case 'stock':
                return `รายการสินค้า/วัตถุดิบ: ${data.name || '-'} (คงเหลือ: ${data.quantity || 0})`;
            case 'employeeStat':
                return `สถิติพนักงาน: ${data.employeeName || '-'} (${data.month || '-'})`;
            case 'employee':
                return `รายชื่อพนักงาน: ${data.name || '-'} ${data.nickname ? `(${data.nickname})` : ''}`;
            case 'movement':
                return `ประวัติรับเข้า/จ่ายออก: ${data.itemName || '-'} (${data.type === 'in' ? 'รับเข้า' : 'จ่ายออก'} ${data.netWeight || 0} กก.)`;
            default:
                return 'ข้อมูลไม่ทราบประเภท';
        }
    };

    return (
        <div className="animate-slide-in">
            <header className="page-header">
                <div>
                    <h2><Trash2 size={24} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }} />ถังขยะ (Recycle Bin)</h2>
                    <p>รายการที่ถูกลบซ่อนไว้ สามารถกู้คืนได้ หรือจะถูกลบอัตโนมัติภายใน 30 วัน</p>
                </div>
                {trash.length > 0 && (
                    <button className="btn btn-danger" onClick={() => {
                        if (window.confirm('คุณแน่ใจหรือไม่ว่าต้องการล้างถังขยะ? ข้อมูลทั้งหมดจะถูกลบอย่างถาวรและไม่สามารถกู้คืนได้')) {
                            emptyTrash();
                        }
                    }}>
                        <Trash2 size={18} /> ล้างถังขยะว่างเปล่า (Empty Trash)
                    </button>
                )}
            </header>

            <div className="table-container shadow">
                <table>
                    <thead>
                        <tr>
                            <th style={{ width: '150px' }}>วันที่ลบ</th>
                            <th>รายละเอียดข้อมูลที่ถูกลบ</th>
                            <th style={{ width: '160px', textAlign: 'center' }}>จัดการ (กู้คืน / ลบถาวร)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {trash.length === 0 ? (
                            <tr>
                                <td colSpan={3} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                                    <AlertOctagon size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                                    <br />
                                    ถังขยะว่างเปล่า
                                </td>
                            </tr>
                        ) : trash.map(item => (
                            <tr key={item.id}>
                                <td>{new Date(item.deletedAt).toLocaleString('th-TH')}</td>
                                <td>{renderItemDetails(item)}</td>
                                <td>
                                    <div style={{ display: 'flex', gap: '0.5rem', justifyItems: 'center', justifyContent: 'center' }}>
                                        <button
                                            className="btn btn-success"
                                            style={{ padding: '0.4rem', border: 'none', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', cursor: 'pointer', borderRadius: '4px' }}
                                            onClick={() => restoreFromTrash(item.id)}
                                            title="กู้คืน (Restore)"
                                        >
                                            <RotateCcw size={16} /> กู้คืน
                                        </button>
                                        <button
                                            className="btn btn-danger"
                                            style={{ padding: '0.4rem', border: 'none', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', cursor: 'pointer', borderRadius: '4px' }}
                                            onClick={() => permanentDeleteFromTrash(item.id)}
                                            title="ลบอย่างถาวร (Permanent Delete)"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
