import { useState } from 'react';
import { TrendingUp, TrendingDown, Package, Users, Calendar } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
    const { transactions, stocks, employeeStats, stockMovements } = useAppContext();

    const now = new Date();
    const [summaryMonth, setSummaryMonth] = useState(String(now.getMonth() + 1).padStart(2, '0'));
    const [summaryYear, setSummaryYear] = useState(String(now.getFullYear()));

    // Compute stats
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
    const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
    const balance = totalIncome - totalExpense;
    const totalStock = stocks.reduce((acc, curr) => acc + curr.quantity, 0);

    // Compute Monthly Stock In Summary
    const selectedMonthPrefix = `${summaryYear}-${summaryMonth}`;
    const monthlyMovements = stockMovements.filter(m => {
        if (m.type !== 'in') return false;
        const mDate = m.loadDate || (m.timestamp && m.timestamp.split('T')[0]) || '';
        return mDate.startsWith(selectedMonthPrefix);
    });

    const initSummary = (): Record<string, { weight: number, amount: number, name?: string }> => {
        const obj: Record<string, { weight: number, amount: number, name?: string }> = { 'total': { weight: 0, amount: 0, name: 'ยอดรวมประจำเดือนทั้งสิ้น' } };
        stocks.forEach(s => {
            obj[s.id] = { weight: 0, amount: 0, name: s.name };
        });
        return obj;
    };

    const monthlySummaries = monthlyMovements.reduce((acc, curr) => {
        const amount = curr.totalPrice ?? ((curr.netWeight || 0) * (curr.pricePerKg || 0));
        acc['total'].weight += (curr.netWeight || 0);
        acc['total'].amount += amount;

        let targetId = curr.itemId;
        if (!targetId || !acc[targetId]) {
            const matchedStock = stocks.find(s => s.name === curr.itemName);
            targetId = matchedStock ? matchedStock.id : (curr.itemName || 'misc');
        }
        if (!acc[targetId]) {
            acc[targetId] = { weight: 0, amount: 0, name: targetId === 'misc' ? 'อื่นๆ' : targetId };
        }
        acc[targetId].weight += (curr.netWeight || 0);
        acc[targetId].amount += amount;
        return acc;
    }, initSummary());

    const summaryCards = [
        { title: 'ยอดรวมประจำเดือนทั้งสิ้น', data: monthlySummaries['total'] },
        ...stocks.map(s => ({
            title: `ยอดรวมซื้อ ${s.name}`,
            data: monthlySummaries[s.id] || { weight: 0, amount: 0, name: s.name }
        })),
        ...Object.keys(monthlySummaries)
            .filter(k => k !== 'total' && !stocks.some(s => s.id === k))
            .map(k => ({
                title: `ยอดรวมซื้อ ${monthlySummaries[k].name}`,
                data: monthlySummaries[k]
            }))
    ];

    // Prepare chart data (Income vs Expense by date roughly)
    const chartDataRaw = transactions.reduce((acc, curr) => {
        if (!acc[curr.date]) acc[curr.date] = { date: curr.date, income: 0, expense: 0 };
        acc[curr.date][curr.type] += curr.amount;
        return acc;
    }, {} as Record<string, any>);

    let chartData = Object.values(chartDataRaw).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    // Limit to latest 30 dates for performance
    if (chartData.length > 30) {
        chartData = chartData.slice(-30);
    }

    if (chartData.length > 30) {
        chartData = chartData.slice(-30);
    }

    return (
        <div className="animate-fade-in">
            <header className="page-header">
                <div>
                    <h2>ภาพรวมระบบ (Dashboard)</h2>
                    <p>สรุปข้อมูลรายรับ-จ่าย สต๊อกสินค้า และพนักงาน</p>
                </div>
            </header>

            <div className="stat-grid">
                <div className="glass stat-card income">
                    <div className="stat-icon income">
                        <TrendingUp size={24} />
                    </div>
                    <div className="stat-value">฿{totalIncome.toLocaleString()}</div>
                    <div className="stat-label">รายรับทั้งหมด</div>
                </div>

                <div className="glass stat-card expense">
                    <div className="stat-icon expense">
                        <TrendingDown size={24} />
                    </div>
                    <div className="stat-value">฿{totalExpense.toLocaleString()}</div>
                    <div className="stat-label">รายจ่ายทั้งหมด</div>
                </div>

                <div className="glass stat-card balance">
                    <div className="stat-icon balance">
                        <Package size={24} />
                    </div>
                    <div className="stat-value">{totalStock.toLocaleString()}</div>
                    <div className="stat-label">สินค้าคงเหลือ (ชิ้น/กก.)</div>
                </div>

                <div className="glass stat-card staff">
                    <div className="stat-icon staff">
                        <Users size={24} />
                    </div>
                    <div className="stat-value">{employeeStats.length}</div>
                    <div className="stat-label">พนักงานในระบบ</div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem', marginTop: '2rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', minHeight: '400px', minWidth: 0 }}>
                    <div className="glass glass-panel" style={{ padding: '1.25rem', borderTop: '4px solid var(--success)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', borderRadius: '16px', minWidth: 0 }}>
                        <h3 style={{ color: 'var(--success)', fontSize: '1.1rem', fontWeight: 600, margin: 0, textAlign: 'center' }}>VAT รายรับ (7%)</h3>
                        <div style={{ fontSize: '1.75rem', fontWeight: 'bold', wordBreak: 'break-all', textAlign: 'center' }}>
                            ฿{(totalIncome * 0.07).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                    </div>
                    <div className="glass glass-panel" style={{ padding: '1.25rem', borderTop: '4px solid var(--danger)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', borderRadius: '16px', minWidth: 0 }}>
                        <h3 style={{ color: 'var(--danger)', fontSize: '1.1rem', fontWeight: 600, margin: 0, textAlign: 'center' }}>VAT รายจ่าย (7%)</h3>
                        <div style={{ fontSize: '1.75rem', fontWeight: 'bold', wordBreak: 'break-all', textAlign: 'center' }}>
                            ฿{(totalExpense * 0.07).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                    </div>
                </div>

                <div className="glass glass-panel" style={{ padding: '2rem', minHeight: '400px', minWidth: 0 }}>
                    <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-main)', fontSize: '1.25rem' }}>กราฟรายรับ-รายจ่าย (30 วันล่าสุด)</h3>
                    {chartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="80%">
                            <LineChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                                <XAxis 
                                    dataKey="date" 
                                    stroke="var(--text-muted)" 
                                    tickFormatter={(str) => {
                                        try {
                                            const parts = str.split('-');
                                            return parts.length === 3 ? `${parts[2]}/${parts[1]}` : str;
                                        } catch {
                                            return str;
                                        }
                                    }}
                                    minTickGap={40}
                                />
                                <YAxis yAxisId="left" stroke="var(--text-muted)" tickFormatter={(v) => `฿${v}`} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Line yAxisId="left" type="monotone" dataKey="income" name="รายรับ" stroke="var(--success)" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                                <Line yAxisId="left" type="monotone" dataKey="expense" name="รายจ่าย" stroke="var(--danger)" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    ) : (
                        <div style={{ height: '80%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                            ไม่มีข้อมูลกราฟ (โปรดบันทึกรายรับ-จ่าย)
                        </div>
                    )}
                </div>
            </div>

            {/* ─── Monthly Summary ─── */}
            <div className="glass glass-panel" style={{ padding: '1.5rem', marginTop: '2rem', borderTop: '4px solid var(--danger)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '0.5rem', borderRadius: '8px', color: 'var(--danger)', display: 'flex' }}>
                            <Package size={24} />
                        </div>
                        <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text-main)' }}>สรุปยอดรับซื้อประจำเดือน</h3>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <Calendar size={18} style={{ color: 'var(--text-muted)' }} />
                        <select className="input-field" style={{ padding: '0.4rem', border: '1px solid var(--border)', borderRadius: '6px', width: '100px' }} value={summaryMonth} onChange={e => setSummaryMonth(e.target.value)}>
                            {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map(m => <option key={m} value={m}>เดือน {m}</option>)}
                        </select>
                        <select className="input-field" style={{ padding: '0.4rem', border: '1px solid var(--border)', borderRadius: '6px', width: '90px' }} value={summaryYear} onChange={e => setSummaryYear(e.target.value)}>
                            {Array.from({ length: 5 }, (_, i) => String(now.getFullYear() - 2 + i)).map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                    {summaryCards.map((card) => {
                        const isTotalCard = card.title === 'ยอดรวมประจำเดือนทั้งสิ้น';
                        // Skip empty stats if not total
                        if (!isTotalCard && card.data.weight === 0) return null;
                        
                        return (
                            <div key={card.title} style={{ padding: '1.25rem', borderRadius: '12px', background: isTotalCard ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(239, 68, 68, 0.02))' : 'var(--bg-secondary)', border: isTotalCard ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid var(--border)' }}>
                                <div style={{ fontWeight: 'bold', color: isTotalCard ? 'var(--danger)' : 'var(--text-muted)', fontSize: isTotalCard ? '1.1rem' : '0.95rem', display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '1rem' }}>
                                    <span>{card.title}</span>
                                    {isTotalCard && <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>(ยอดรวมที่รับซื้อทั้งหมดของเดือนนี้)</span>}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: '1rem', justifyContent: 'space-between' }}>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: 'var(--text-main)', borderBottom: '1px dashed var(--border)', paddingBottom: '4px', textAlign: 'right' }}>
                                            {card.data.weight.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'right', marginTop: '4px' }}>กก.</div>
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: isTotalCard ? 'var(--danger)' : 'var(--text-main)', borderBottom: '1px dashed var(--border)', paddingBottom: '4px', textAlign: 'right' }}>
                                            {card.data.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'right', marginTop: '4px' }}>บาท</div>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            {balance < 0 && (
                <div className="glass" style={{ marginTop: '2rem', padding: '1.5rem', borderLeft: '4px solid var(--danger)' }}>
                    <h4 style={{ color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <TrendingDown size={20} /> คำเตือนสถานะการเงิน
                    </h4>
                    <p style={{ marginTop: '0.5rem' }}>รายจ่ายสูงกว่ารายรับ ฿{Math.abs(balance).toLocaleString()} โปรดตรวจสอบงบประมาณ</p>
                </div>
            )}
        </div>
    );
}
