import { useState, useEffect } from 'react';
import { DollarSign, Plus, Trash2, X, Edit2, Save, FolderOpen, FileText } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import type { Transaction } from '../context/AppContext';
import { formatThaiDate } from '../utils/dateFormat';

const DRAFT_KEY = 'income_draft_v1';

export default function Income() {
    const {
        transactions, addTransaction, updateTransaction, deleteTransaction,
        stocks, updateStock,
        licensePlates, addLicensePlate,
        transportCompanies, addTransportCompany,
        quotas, addQuota,
        qualityCutReasons,
        addStockMovement,
        saveDraft, deleteDraft, fetchDrafts
    } = useAppContext();

    const [incomeType, setIncomeType] = useState<'general' | 'sales'>('sales');
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState({
        date: '',
        type: 'income' as 'income' | 'expense',
        category: '',
        documentType: 'บิลเงินสด / ใบเสร็จรับเงิน',
        description: '',
        supplier: '',
        amountExcludingVat: '' as number | '',
        vatAmount: '' as number | '',
        amount: '' as number | ''
    });

    const getDefaultForm = () => ({
        date: new Date().toISOString().split('T')[0],
        type: 'income' as 'income' | 'expense',
        supplier: '',      // ชื่อบริษัท/ลูกค้า
        documentType: 'บิลเงินสด / ใบเสร็จรับเงิน',
        paymentMethod: 'โอนเงินบัญชีธนาคาร',
        discount: '' as number | '',
        hasVat: false,
        isVatInclusive: false,
        note: '',
        items: [{ id: Date.now().toString(), category: '', description: '', price: '' as number | '', quantity: '' as number | '', amount: '' as number | '' }],
        amountExcludingVat: '' as number | '',
        vatAmount: '' as number | '',
        amount: '' as number | ''
    });

    const [form, setForm] = useState(getDefaultForm);
    const [hasDraft, setHasDraft] = useState(false);
    const [currentDraftId, setCurrentDraftId] = useState<string | undefined>(undefined);
    const [currentDraftName, setCurrentDraftName] = useState<string>('');
    const [showDraftPanel, setShowDraftPanel] = useState(false);
    const [draftList, setDraftList] = useState<Array<{ id: string; name: string; savedAt: string; formData: any }>>([]);
    const [isDraftLoading, setIsDraftLoading] = useState(false);
    
    // Filter State
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [filterMonth, setFilterMonth] = useState('');
    const [filterYear, setFilterYear] = useState('');

    useEffect(() => {
        const stored = localStorage.getItem(DRAFT_KEY);
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                if (parsed.__draftId) {
                    setHasDraft(true);
                    setCurrentDraftId(parsed.__draftId);
                }
            } catch { /* ignore */ }
        }
    }, []);

    const _today = new Date().toISOString().split('T')[0];
    const [stockForm, setStockForm] = useState({
        itemId: '',
        loadDate: _today,
        unloadDate: _today,
        billNumber: '',
        licensePlate: '',
        transportCompany: '',
        quota: '',
        grossWeight: '' as number | '',
        tareWeight: '' as number | '',
        netWeight: '' as number | '',
        pricePerKg: '' as number | '',
        bdt: '' as number | '',
        bdtToPay: '' as number | '',
        qualityCutReason: '',
        description: '',
        paymentMethod: 'โอนเงินบัญชีธนาคาร',
        discount: '' as number | '',
        hasVat: false
    });

    const availableStocks = stocks.filter(item => Number(item.quantity) > 0);

    const CATEGORY_OPTIONS_INCOME = [
        "ขายไม้ยูคาสับ", "ขายไม้เชื้อเพลิง", "ขายไม้แบบ", "ขายไม้แผ่น",
        "ขายเปลือกยูคาหยาบ", "รายได้อื่นๆ"
    ];

    // ======= Multi-item form logic =======
    const recalculateMultiForm = (newForm: any, changedField?: string) => {
        let totalItems = 0;
        newForm.items.forEach((item: any) => {
            const p = Number(item.price) || 0;
            const q = Number(item.quantity) || 0;
            if (item.price !== '' || item.quantity !== '') {
                item.amount = Number((p * (q || 1)).toFixed(2));
            }
            totalItems += Number(item.amount) || 0;
        });

        const discount = Number(newForm.discount) || 0;
        const subtotal = Math.max(0, totalItems - discount);

        let vat = Number(newForm.vatAmount) || 0;
        let amountExcludingVat = Number(newForm.amountExcludingVat) || 0;

        if (changedField !== 'vatAmount' && changedField !== 'amountExcludingVat') {
            vat = 0;
            amountExcludingVat = subtotal;
            if (newForm.hasVat) {
                if (newForm.isVatInclusive) {
                    const baseAmt = subtotal / 1.07;
                    vat = subtotal - baseAmt;
                    amountExcludingVat = baseAmt;
                } else {
                    vat = subtotal * 0.07;
                    amountExcludingVat = subtotal;
                }
            }
            newForm.amountExcludingVat = amountExcludingVat ? Number(amountExcludingVat.toFixed(2)) : (totalItems > 0 ? 0 : '');
            newForm.vatAmount = vat ? Number(vat.toFixed(2)) : (newForm.hasVat ? 0 : '');
        } else {
            if (newForm.amountExcludingVat === '') amountExcludingVat = 0;
            if (newForm.vatAmount === '') vat = 0;
        }

        if (totalItems > 0) {
            const excludingVatVal = newForm.amountExcludingVat === '' ? subtotal : Number(newForm.amountExcludingVat);
            const vatVal = newForm.vatAmount === '' ? 0 : Number(newForm.vatAmount);
            newForm.amount = Number((excludingVatVal + vatVal).toFixed(2));
        } else {
            newForm.amount = '';
        }
        return newForm;
    };

    const handleMultiFormChange = (field: string, value: any) => {
        setForm(prev => recalculateMultiForm({ ...prev, [field]: value }, field));
    };

    const handleItemChange = (id: string, field: string, value: any) => {
        setForm(prev => {
            const newItems = prev.items.map((it: any) => it.id === id ? { ...it, [field]: value } : it);
            return recalculateMultiForm({ ...prev, items: newItems }, field);
        });
    };

    const addFormItem = () => {
        setForm(prev => ({
            ...prev,
            items: [...prev.items, { id: Date.now().toString(), category: '', description: '', price: '', quantity: '', amount: '' }]
        }));
    };

    const removeFormItem = (id: string) => {
        setForm(prev => {
            const newItems = prev.items.filter((it: any) => it.id !== id);
            if (newItems.length === 0) {
                newItems.push({ id: Date.now().toString(), category: '', description: '', price: '', quantity: '', amount: '' });
            }
            return recalculateMultiForm({ ...prev, items: newItems });
        });
    };

    // ======= Draft logic =======
    const handleSaveDraft = async () => {
        const defaultName = currentDraftName || ('ร่างรายรับ ' + new Date().toLocaleDateString('th-TH'));
        const draftName = prompt('ตั้งชื่อร่างที่ต้องการบันทึก:', defaultName);
        
        if (draftName === null) return; // User cancelled
        
        const finalName = draftName.trim() || defaultName;
        const savedId = await saveDraft(form, 'income', finalName, currentDraftId);
        
        setCurrentDraftId(savedId);
        setCurrentDraftName(finalName);
        setHasDraft(true);
        if (showDraftPanel) openDraftPanel();
        alert('บันทึกร่าง "' + finalName + '" เรียบร้อยแล้ว');
    };
    
    // บันทึก localStorage อัตโนมัติ (เป็น Local Draft)
    useEffect(() => {
        if (showAddForm) {
            localStorage.setItem(DRAFT_KEY, JSON.stringify({ 
                __draftId: currentDraftId, 
                __draftName: currentDraftName, 
                ...form 
            }));
        }
    }, [form, currentDraftId, currentDraftName, showAddForm]);

    const openDraftPanel = async () => {
        setShowDraftPanel(true);
        setIsDraftLoading(true);
        const localDrafts: Array<{ id: string; name: string; savedAt: string; formData: any }> = [];
        const raw = localStorage.getItem(DRAFT_KEY);
        if (raw) {
            try {
                const { __draftId, __draftName, ...formData } = JSON.parse(raw);
                if (__draftId) {
                    localDrafts.push({ id: __draftId, name: __draftName || 'ร่าง (local)', savedAt: 'ในเครื่อง', formData });
                }
            } catch { /* ignore */ }
        }
        const sheetDrafts = await fetchDrafts('income');
        const allDrafts = [...sheetDrafts];
        localDrafts.forEach(ld => {
            if (!allDrafts.find(sd => sd.id === ld.id)) allDrafts.push(ld);
        });
        setDraftList(allDrafts);
        setHasDraft(allDrafts.length > 0);
        setIsDraftLoading(false);
    };

    const loadDraftItem = (draft: { id: string; name: string; savedAt: string; formData: any }) => {
        try {
            setForm({ ...getDefaultForm(), ...draft.formData });
            setCurrentDraftId(draft.id);
            setCurrentDraftName(draft.name);
            setHasDraft(true);
            setShowDraftPanel(false);
            setShowAddForm(true);
        } catch { alert('เกิดข้อผิดพลาดในการโหลดร่าง'); }
    };

    const deleteDraftItem = async (id: string) => {
        if (!window.confirm('ลบร่างนี้?')) return;
        await deleteDraft(id, 'income');
        setDraftList(prev => {
            const newList = prev.filter(d => d.id !== id);
            setHasDraft(newList.length > 0);
            return newList;
        });
        if (currentDraftId === id) {
            setCurrentDraftId(undefined);
            setCurrentDraftName('');
        }
    };

    const handleClearDraft = () => {
        if (currentDraftId) deleteDraft(currentDraftId, 'income');
        else localStorage.removeItem(DRAFT_KEY);
        setCurrentDraftId(undefined);
        setCurrentDraftName('');
        setHasDraft(false);
    };

    // ======= Submit =======
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (incomeType === 'general') {
            const amt = Number(form.amount);
            if (isNaN(amt) || amt <= 0 || form.items.some((i: any) => !i.category)) {
                alert("กรุณากรอกข้อมูลให้ครบถ้วน ระบุหมวดหมู่รายรับ และยอดเงินต้องมากกว่า 0");
                return;
            }

            let descriptionLines = form.items.map((i: any) => {
                let parts = [];
                if (i.description) parts.push(i.description);
                let priceQty = [];
                if (i.quantity) priceQty.push(`${i.quantity} หน่วย`);
                if (i.price) priceQty.push(`@${i.price}`);
                if (priceQty.length > 0) parts.push(`(${priceQty.join(' ')})`);
                return `${i.category}: ${parts.join(' ')} = ${i.amount}`;
            });
            let fullDesc = descriptionLines.join(' | ');
            if (form.note) fullDesc += ` | หมายเหตุ: ${form.note}`;

            addTransaction({
                date: form.date,
                type: 'income',
                category: form.items[0].category + (form.items.length > 1 ? ' (หลายรายการ)' : ''),
                documentType: form.documentType,
                description: fullDesc,
                supplier: form.supplier || undefined,
                amountExcludingVat: Number(form.amountExcludingVat) || undefined,
                vatAmount: Number(form.vatAmount) || undefined,
                amount: amt,
                discount: Number(form.discount) || undefined,
                note: form.note || undefined,
                items: form.items.filter((i: any) => Number(i.amount) > 0) as any,
                paymentMethod: form.paymentMethod
            });

            handleClearDraft();
            setForm(getDefaultForm());
        } else {
            // Handle Stock Out (Sales) Submission
            const gross = Number(stockForm.grossWeight) || 0;
            const tare = Number(stockForm.tareWeight) || 0;
            const netWeight = Number(stockForm.netWeight) || 0;

            if (!stockForm.itemId || netWeight <= 0) {
                alert("จำนวนน้ำหนักสุทธิต้องมากกว่า 0 และต้องเลือกสินค้า");
                return;
            }

            const inputName = stockForm.itemId.trim();
            const selectedItem = stocks.find(s => s.id === stockForm.itemId || s.name.trim().toLowerCase() === inputName.toLowerCase());
            if (!selectedItem) return;

            const syncId = stockForm.itemId + '_' + Date.now().toString();
            // Calculate financial values
            const baseTotalPrice = netWeight * (Number(stockForm.pricePerKg) || 0);
            const discount = Number(stockForm.discount) || 0;
            const subtotal = Math.max(0, baseTotalPrice - discount);
            let vatAmount = 0;
            if (stockForm.hasVat) {
                vatAmount = subtotal * 0.07;
            }
            const finalAmount = subtotal + vatAmount;

            addStockMovement({
                id: syncId,
                type: 'out',
                itemId: stockForm.itemId,
                itemName: selectedItem.name,
                loadDate: stockForm.loadDate,
                unloadDate: stockForm.unloadDate,
                billNumber: stockForm.billNumber,
                licensePlate: stockForm.licensePlate,
                transportCompany: stockForm.transportCompany,
                quota: stockForm.quota,
                grossWeight: gross,
                tareWeight: tare,
                netWeight: netWeight,
                bdt: Number(stockForm.bdt) || 0,
                bdtToPay: Number(stockForm.bdtToPay) || 0,
                qualityCutReason: stockForm.qualityCutReason,
                pricePerKg: Number(stockForm.pricePerKg) || 0,
                totalPrice: finalAmount,
                description: stockForm.description,
                paymentMethod: stockForm.paymentMethod,
                discount: discount,
                hasVat: stockForm.hasVat,
                vatAmount: vatAmount,
                amountExcludingVat: subtotal
            });

            updateStock(stockForm.itemId, -netWeight);

            if (stockForm.licensePlate.trim()) {
                const exists = licensePlates.some(lp => lp.name.trim().toLowerCase() === stockForm.licensePlate.trim().toLowerCase());
                if (!exists) addLicensePlate(stockForm.licensePlate.trim());
            }
            if (stockForm.transportCompany.trim()) {
                const exists = transportCompanies.some(tc => tc.name.trim().toLowerCase() === stockForm.transportCompany.trim().toLowerCase());
                if (!exists) addTransportCompany(stockForm.transportCompany.trim());
            }
            if (stockForm.quota.trim()) {
                const exists = quotas.some(q => q.name.trim().toLowerCase() === stockForm.quota.trim().toLowerCase());
                if (!exists) addQuota(stockForm.quota.trim());
            }

            setStockForm({
                itemId: '', loadDate: _today, unloadDate: _today, billNumber: '', licensePlate: '', transportCompany: '',
                quota: '', grossWeight: '', tareWeight: '', netWeight: '', pricePerKg: '', bdt: '', bdtToPay: '', qualityCutReason: '', description: '',
                paymentMethod: 'โอนเงินบัญชีธนาคาร', discount: '', hasVat: false
            });
        }

        setShowAddForm(false);
    };

    // ======= Edit handlers (simple) =======
    const recalculateAmounts = (baseForm: any, field: string, value: any) => {
        let next = { ...baseForm, [field]: value };
        if (field === 'amountExcludingVat' || field === 'documentType') {
            const baseAmt = Number(next.amountExcludingVat) || 0;
            let vat = 0;
            if (next.documentType === 'ใบกำกับภาษี') { vat = baseAmt * 0.07; }
            next.vatAmount = vat ? Number(vat.toFixed(2)) : (next.amountExcludingVat === '' ? '' : 0);
            if (baseAmt || vat) { next.amount = Number((baseAmt + vat).toFixed(2)); }
            else if (next.amountExcludingVat === '') { next.amount = ''; }
            else { next.amount = 0; }
        } else if (field === 'vatAmount') {
            const baseAmt = Number(next.amountExcludingVat) || 0;
            const vat = Number(next.vatAmount) || 0;
            if (next.amountExcludingVat !== '' || next.vatAmount !== '') { next.amount = Number((baseAmt + vat).toFixed(2)); }
            else { next.amount = ''; }
        }
        return next;
    };

    const handleEditFormChange = (field: string, value: any) => {
        setEditForm(prev => recalculateAmounts(prev, field, value));
    };

    const handleEditClick = (tx: Transaction) => {
        setEditingId(tx.id);
        setEditForm({
            date: tx.date,
            type: tx.type,
            category: tx.category,
            documentType: tx.documentType || 'บิลเงินสด / ใบเสร็จรับเงิน',
            description: tx.description || '',
            supplier: tx.documentNumber || '',
            amountExcludingVat: tx.amountExcludingVat !== undefined ? tx.amountExcludingVat : tx.amount,
            vatAmount: tx.vatAmount !== undefined ? tx.vatAmount : '',
            amount: tx.amount
        });
    };

    const handleSaveEdit = (id: string) => {
        const amt = Number(editForm.amount);
        if (isNaN(amt) || amt <= 0 || !editForm.category) return;
        updateTransaction(id, {
            ...editForm,
            amount: amt,
            documentNumber: editForm.supplier || undefined,
            amountExcludingVat: Number(editForm.amountExcludingVat) || undefined,
            vatAmount: Number(editForm.vatAmount) || undefined
        });
        setEditingId(null);
    };

    const handleStockWeightChange = (field: 'grossWeight' | 'tareWeight' | 'netWeight', value: string) => {
        let newForm = { ...stockForm, [field]: value as any };
        if (field === 'grossWeight' || field === 'tareWeight') {
            const g = Number(newForm.grossWeight) || 0;
            const t = Number(newForm.tareWeight) || 0;
            if (newForm.grossWeight !== '' && newForm.tareWeight !== '') {
                newForm.netWeight = Math.max(0, g - t);
            }
        }
        setStockForm(newForm);
    };

    const incomeTransactions = transactions.filter(tx => {
        if (tx.type !== 'income') return false;
        
        let match = true;
        
        // 1. Filter by Date Range
        if (startDate || endDate) {
            const txDate = new Date(tx.date).getTime();
            if (startDate) {
                const start = new Date(startDate).getTime();
                if (txDate < start) match = false;
            }
            if (endDate && match) {
                const end = new Date(endDate).getTime();
                // Add one day to end date to include the entire day
                const endDateTime = end + (24 * 60 * 60 * 1000) - 1;
                if (txDate > endDateTime) match = false;
            }
        }
        
        // 2. Filter by Month (1-12)
        if (filterMonth && match) {
            const m = new Date(tx.date).getMonth() + 1;
            if (String(m) !== filterMonth) match = false;
        }
        
        // 3. Filter by Year
        if (filterYear && match) {
            const y = new Date(tx.date).getFullYear();
            if (String(y) !== filterYear) match = false;
        }
        
        return match;
    });

    const monthOptions = [
        { value: '1', label: 'มกราคม' }, { value: '2', label: 'กุมภาพันธ์' }, { value: '3', label: 'มีนาคม' },
        { value: '4', label: 'เมษายน' }, { value: '5', label: 'พฤษภาคม' }, { value: '6', label: 'มิถุนายน' },
        { value: '7', label: 'กรกฎาคม' }, { value: '8', label: 'สิงหาคม' }, { value: '9', label: 'กันยายน' },
        { value: '10', label: 'ตุลาคม' }, { value: '11', label: 'พฤศจิกายน' }, { value: '12', label: 'ธันวาคม' }
    ];
    
    const yearOptions = Array.from({ length: 5 }, (_, i) => String(new Date().getFullYear() - i));

    return (
        <div className="animate-slide-in">
            <header className="page-header">
                <div>
                    <h2><DollarSign size={24} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }} />บันทึกรายรับ</h2>
                    <p>จัดการรายการรับเงินและการขายสินค้า</p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <button className="btn btn-secondary" onClick={openDraftPanel} style={{ borderColor: 'var(--warning)', color: 'var(--warning)', position: 'relative' }}>
                        <FolderOpen size={16} /> ร่างที่บันทึกไว้
                        {hasDraft && <span style={{ position: 'absolute', top: '-4px', right: '-4px', width: '12px', height: '12px', background: 'var(--danger)', borderRadius: '50%', border: '2px solid var(--bg-main)' }}></span>}
                    </button>
                    <button className="btn btn-primary" onClick={() => setShowAddForm(!showAddForm)}>
                        <Plus size={18} /> {showAddForm ? 'ปิดฟอร์ม' : 'บันทึกรายรับใหม่'}
                    </button>
                </div>
            </header>

            {/* Filter Bar */}
            <div className="glass" style={{ padding: '1rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', borderRadius: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <label style={{ fontSize: '0.9rem', whiteSpace: 'nowrap', fontWeight: 'bold' }}>ช่วงเวลา:</label>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', flex: 1, alignItems: 'center' }}>
                    <div className="input-group" style={{ marginBottom: 0, minWidth: '140px' }}>
                        <input type="date" className="input-field" value={startDate} onChange={(e) => { setStartDate(e.target.value); setFilterMonth(''); setFilterYear(''); }} title="จากวันที่" style={{ padding: '0.4rem 0.5rem', height: '38px', fontSize: '0.85rem' }} />
                    </div>
                    <span style={{ fontSize: '0.9rem' }}>ถึง</span>
                    <div className="input-group" style={{ marginBottom: 0, minWidth: '140px' }}>
                        <input type="date" className="input-field" value={endDate} onChange={(e) => { setEndDate(e.target.value); setFilterMonth(''); setFilterYear(''); }} title="ถึงวันที่" style={{ padding: '0.4rem 0.5rem', height: '38px', fontSize: '0.85rem' }} />
                    </div>
                    
                    <div className="input-group" style={{ marginBottom: 0, minWidth: '130px' }}>
                        <select className="input-field" value={filterMonth} onChange={(e) => { setFilterMonth(e.target.value); setStartDate(''); setEndDate(''); }} title="เลือกเดือน" style={{ padding: '0.4rem 0.75rem', height: '38px', fontSize: '0.85rem' }}>
                            <option value="">แสดงเฉพาะเดือน</option>
                            {monthOptions.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                        </select>
                    </div>

                    <div className="input-group" style={{ marginBottom: 0, minWidth: '100px' }}>
                        <select className="input-field" value={filterYear} onChange={(e) => { setFilterYear(e.target.value); setStartDate(''); setEndDate(''); }} title="เลือกปี" style={{ padding: '0.4rem 0.75rem', height: '38px', fontSize: '0.85rem' }}>
                            <option value="">แสดงเฉพาะปี</option>
                            {yearOptions.map(y => <option key={y} value={y}>{Number(y) + 543}</option>)}
                        </select>
                    </div>

                    {(startDate || endDate || filterMonth || filterYear) && (
                        <button className="btn btn-ghost-danger btn-sm" onClick={() => { setStartDate(''); setEndDate(''); setFilterMonth(''); setFilterYear(''); }} style={{ fontSize: '0.85rem' }}>
                            <X size={14} /> ล้างตาราง
                        </button>
                    )}
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    พบ {incomeTransactions.length} รายการ
                </div>
            </div>

            {/* Draft Panel */}
            {showDraftPanel && (
                <div className="glass glass-panel" style={{ padding: '2rem', marginBottom: '2rem', position: 'relative', border: '1px solid var(--warning)' }}>
                    <button
                        type="button"
                        onClick={() => setShowDraftPanel(false)}
                        style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.2rem' }}
                        title="ปิด"
                    >
                        <X size={20} />
                    </button>
                    <h3 style={{ marginTop: 0, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--warning)' }}>
                        <FolderOpen size={20} /> จัดการร่างที่บันทึกไว้
                    </h3>

                    {isDraftLoading ? (
                        <div style={{ textAlign: 'center', padding: '2rem' }}>กำลังโหลดข้อมูล...</div>
                    ) : draftList.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>ไม่มีร่างที่บันทึกไว้</div>
                    ) : (
                        <div style={{ display: 'grid', gap: '1rem' }}>
                            {draftList.map((draft: any) => (
                                <div key={draft.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '12px' }}>
                                    <div>
                                        <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{draft.name}</div>
                                        <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>บันทึกเมื่อ: {draft.savedAt}</div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button className="btn btn-primary" onClick={() => loadDraftItem(draft)} style={{ padding: '0.5rem 1rem' }}>
                                            โหลดร่าง
                                        </button>
                                        <button className="btn btn-danger" onClick={() => deleteDraftItem(draft.id)} style={{ padding: '0.5rem' }} title="ลบ">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Add Form */}
            {showAddForm && (
                <div className="glass glass-panel" style={{ padding: '2rem', marginBottom: '2rem', position: 'relative', border: '1px solid var(--primary-color)', boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}>
                    <button
                        type="button"
                        onClick={() => setShowAddForm(false)}
                        style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.2rem' }}
                        title="ปิด"
                    >
                        <X size={20} />
                    </button>

                    {/* Type Tabs */}
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '2rem', background: 'var(--bg-secondary)', padding: '6px', borderRadius: '14px', maxWidth: '500px' }}>
                        <button
                            type="button"
                            onClick={() => setIncomeType('general')}
                            className={incomeType === 'general' ? 'btn btn-primary' : 'btn btn-secondary'}
                            style={{ flex: 1, borderRadius: '10px', fontSize: '0.95rem', fontWeight: 600 }}
                        >
                            รายรับทั่วไป
                        </button>
                        <button
                            type="button"
                            onClick={() => setIncomeType('sales')}
                            className={incomeType === 'sales' ? 'btn btn-primary' : 'btn btn-secondary'}
                            style={{ flex: 1, borderRadius: '10px', fontSize: '0.95rem', fontWeight: 600 }}
                        >
                            ขายสินค้า / เบิกออก
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        {incomeType === 'general' ? (
                            <>
                                {/* Row 1: Date, Company, Doc Type, Payment */}
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', alignItems: 'flex-start' }}>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="inc-date">วันที่</label>
                                        <input id="inc-date" type="date" className="input-field" value={form.date} onChange={e => handleMultiFormChange('date', e.target.value)} required />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="inc-supplier">ชื่อบริษัท / ลูกค้า</label>
                                        <input id="inc-supplier" type="text" className="input-field" placeholder="ชื่อบริษัทหรือลูกค้า" value={form.supplier} onChange={e => handleMultiFormChange('supplier', e.target.value)} />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="inc-doc-type">ประเภทเอกสาร</label>
                                        <select id="inc-doc-type" className="input-field" value={form.documentType} onChange={e => handleMultiFormChange('documentType', e.target.value)}>
                                            <option value="บิลเงินสด / ใบเสร็จรับเงิน">บิลเงินสด / ใบเสร็จรับเงิน</option>
                                            <option value="ใบกำกับภาษี">ใบกำกับภาษี</option>
                                            <option value="ไม่มีเอกสาร / อื่นๆ">ไม่มีเอกสาร / อื่นๆ</option>
                                        </select>
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="inc-payment">ช่องทางการรับเงิน</label>
                                        <select id="inc-payment" className="input-field" value={form.paymentMethod} onChange={e => handleMultiFormChange('paymentMethod', e.target.value)}>
                                            <option value="โอนเงินบัญชีธนาคาร">โอนเงินบัญชีธนาคาร</option>
                                            <option value="เงินสด">เงินสด</option>
                                            <option value="เช็ค">เช็ค</option>
                                            <option value="อื่นๆ">อื่นๆ</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Items List */}
                                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                                    <label className="input-label" style={{ marginBottom: '1rem', display: 'block', fontWeight: 'bold' }}>รายการรับเงิน</label>
                                    <datalist id="inc-cat-options">
                                        {CATEGORY_OPTIONS_INCOME.map(opt => <option key={opt} value={opt} />)}
                                    </datalist>
                                    {form.items.map((item, index) => (
                                        <div key={item.id} style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '12px', marginBottom: '1rem', position: 'relative' }}>
                                            {form.items.length > 1 && (
                                                <button type="button" onClick={() => removeFormItem(item.id)} style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer' }} title="ลบรายการ">
                                                    <Trash2 size={16} />
                                                </button>
                                            )}
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
                                                <div className="input-group">
                                                    {index === 0 && <label className="input-label">หมวดหมู่ *</label>}
                                                    <input type="text" className="input-field" list="inc-cat-options" placeholder="เลือกหรือพิมพ์หมวดหมู่" value={item.category} onChange={e => handleItemChange(item.id, 'category', e.target.value)} required />
                                                </div>
                                                <div className="input-group">
                                                    {index === 0 && <label className="input-label">รายละเอียด</label>}
                                                    <input type="text" className="input-field" placeholder="รายละเอียดสินค้า/บริการ" value={item.description} onChange={e => handleItemChange(item.id, 'description', e.target.value)} />
                                                </div>
                                                <div className="input-group">
                                                    {index === 0 && <label className="input-label">ราคาต่อหน่วย</label>}
                                                    <input type="number" step="0.01" min="0" className="input-field" placeholder="0.00" value={item.price} onChange={e => handleItemChange(item.id, 'price', e.target.value)} />
                                                </div>
                                                <div className="input-group">
                                                    {index === 0 && <label className="input-label">จำนวน</label>}
                                                    <input type="number" step="0.01" min="0" className="input-field" placeholder="1" value={item.quantity} onChange={e => handleItemChange(item.id, 'quantity', e.target.value)} />
                                                </div>
                                                <div className="input-group">
                                                    {index === 0 && <label className="input-label">เป็นเงิน *</label>}
                                                    <input type="number" step="0.01" min="0" className="input-field" style={{ fontWeight: 'bold' }} placeholder="0.00" value={item.amount} onChange={e => handleItemChange(item.id, 'amount', e.target.value)} required />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    <button type="button" className="btn btn-secondary" onClick={addFormItem} style={{ marginTop: '0.5rem', fontSize: '0.9rem', padding: '0.4rem 1rem' }}>
                                        <Plus size={16} /> เพิ่มรายการ
                                    </button>
                                </div>

                                {/* Summary Section */}
                                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                                    {/* Left: Note & Discount */}
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        <div className="input-group">
                                            <label className="input-label" htmlFor="inc-discount">ส่วนลด (บาท)</label>
                                            <input id="inc-discount" type="number" step="0.01" min="0" className="input-field" value={form.discount} onChange={e => handleMultiFormChange('discount', e.target.value)} placeholder="0.00" />
                                        </div>
                                        <div className="input-group">
                                            <label className="input-label" htmlFor="inc-note">หมายเหตุ</label>
                                            <textarea id="inc-note" className="input-field" style={{ minHeight: '80px', resize: 'vertical' }} value={form.note} onChange={e => handleMultiFormChange('note', e.target.value)} placeholder="รายละเอียดเพิ่มเติม / หมายเหตุ"></textarea>
                                        </div>
                                    </div>

                                    {/* Right: Tax summary */}
                                    <div style={{ background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ fontWeight: 600 }}>ยอดรวม:</span>
                                            <span>{(Number(form.amountExcludingVat) + Number(form.discount)).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                        </div>
                                         <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                             <span style={{ fontWeight: 600 }}>{form.hasVat ? 'มูลค่าก่อนภาษี (ถอด VAT):' : 'มูลค่ารวมก่อนภาษี:'}</span>
                                             {form.hasVat ? (
                                                 <input 
                                                     type="number" 
                                                     step="0.01" 
                                                     className="input-field" 
                                                     style={{ width: '120px', textAlign: 'right', padding: '0.2rem 0.5rem', height: '30px', margin: 0 }} 
                                                     value={form.amountExcludingVat} 
                                                     onChange={e => handleMultiFormChange('amountExcludingVat', e.target.value)} 
                                                 />
                                             ) : (
                                                 <span>{Number(form.amountExcludingVat).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                             )}
                                         </div>

                                        <div style={{ borderTop: '1px dashed var(--border)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                             <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                                 <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                                                     <input type="checkbox" checked={form.hasVat} onChange={e => handleMultiFormChange('hasVat', e.target.checked)} />
                                                     <span>มี VAT 7% {form.hasVat && (form.isVatInclusive ? '(รวมในยอดแล้ว)' : '(แยกนอกยอด)')}</span>
                                                 </label>
                                                 {form.hasVat && (
                                                     <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                         <span>฿</span>
                                                         <input 
                                                             type="number" 
                                                             step="0.01" 
                                                             className="input-field" 
                                                             style={{ width: '100px', textAlign: 'right', padding: '0.2rem 0.5rem', height: '30px', margin: 0 }} 
                                                             value={form.vatAmount} 
                                                             onChange={e => handleMultiFormChange('vatAmount', e.target.value)} 
                                                         />
                                                     </div>
                                                 )}
                                             </div>
                                            {form.hasVat && (
                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingLeft: '1.5rem' }}>
                                                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                                        <input type="checkbox" checked={form.isVatInclusive} onChange={e => handleMultiFormChange('isVatInclusive', e.target.checked)} />
                                                        <span>ยอดนี้เป็นราคารวม VAT แล้ว (ถอด VAT)</span>
                                                    </label>
                                                </div>
                                            )}
                                        </div>

                                        <div style={{ borderTop: '2px solid var(--border)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                                            <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>รวมเป็นเงินทั้งสิ้น:</span>
                                            <span style={{ fontWeight: 'bold', fontSize: '1.5rem', color: 'var(--success)' }}>{Number(form.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })} บาท</span>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '1rem' }}>
                                            <button type="button" className="btn btn-secondary" onClick={handleSaveDraft} style={{ height: '46px', fontWeight: 600 }}>
                                                <FileText size={16} /> บันทึกร่าง
                                            </button>
                                            <button type="submit" className="btn btn-success" style={{ height: '46px', fontWeight: 600 }}>บันทึกรายรับ</button>
                                        </div>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <>
                                {/* Stock Out (Sales) Form Content */}
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                                    <div className="input-group">
                                        <label className="input-label">วันที่โหลดสินค้า</label>
                                        <input type="date" className="input-field" value={stockForm.loadDate} onChange={e => setStockForm({ ...stockForm, loadDate: e.target.value })} required />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">วันที่ลงสินค้า</label>
                                        <input type="date" className="input-field" value={stockForm.unloadDate} onChange={e => setStockForm({ ...stockForm, unloadDate: e.target.value })} required />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">สินค้า/วัตถุดิบ *</label>
                                        <select className="input-field" value={stockForm.itemId} onChange={e => setStockForm({ ...stockForm, itemId: e.target.value })} required>
                                            <option value="" disabled>-- เลือกสินค้า --</option>
                                            {availableStocks.map(item => (
                                                <option key={item.id} value={item.id}>{item.name} (คงเหลือ: {item.quantity})</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="st-bill-inc">เลขที่บิล</label>
                                        <input id="st-bill-inc" type="text" className="input-field" value={stockForm.billNumber} onChange={e => setStockForm({ ...stockForm, billNumber: e.target.value })} placeholder="ถ้าระบุ" />
                                    </div>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="st-plate-inc">ทะเบียนรถ</label>
                                        <input id="st-plate-inc" type="text" className="input-field" list="plate-options-inc" value={stockForm.licensePlate} onChange={e => setStockForm({ ...stockForm, licensePlate: e.target.value })} placeholder="พิมพ์หรือเลือก" />
                                        <datalist id="plate-options-inc">
                                            {licensePlates.map(lp => <option key={lp.id} value={lp.name} />)}
                                        </datalist>
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="st-carrier-inc">บริษัทขนส่ง/ลาน</label>
                                        <input id="st-carrier-inc" type="text" className="input-field" list="company-options-inc" value={stockForm.transportCompany} onChange={e => setStockForm({ ...stockForm, transportCompany: e.target.value })} placeholder="พิมพ์หรือเลือก" />
                                        <datalist id="company-options-inc">
                                            {transportCompanies.map(tc => <option key={tc.id} value={tc.name} />)}
                                        </datalist>
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="st-quota-inc">โควต้า</label>
                                        <input id="st-quota-inc" type="text" className="input-field" list="quota-options-inc" value={stockForm.quota} onChange={e => setStockForm({ ...stockForm, quota: e.target.value })} placeholder="พิมพ์หรือเลือก" />
                                        <datalist id="quota-options-inc">
                                            {quotas.map(q => <option key={q.id} value={q.name} />)}
                                        </datalist>
                                    </div>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '1.5rem' }}>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="st-gross-inc">ชั่งหลังขึ้นของ (กก.)</label>
                                        <input id="st-gross-inc" type="number" className="input-field" value={stockForm.grossWeight} onChange={e => handleStockWeightChange('grossWeight', e.target.value)} placeholder="0" />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="st-tare-inc">ชั่งก่อนขึ้นของ (กก.)</label>
                                        <input id="st-tare-inc" type="number" className="input-field" value={stockForm.tareWeight} onChange={e => handleStockWeightChange('tareWeight', e.target.value)} placeholder="0" />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="st-net-inc" style={{ fontWeight: 600 }}>น้ำหนักสินค้า (กก.) *</label>
                                        <input id="st-net-inc" type="number" className="input-field" style={{ fontWeight: 'bold', background: 'var(--bg-secondary)', color: 'var(--primary-color)' }} value={stockForm.netWeight} onChange={e => handleStockWeightChange('netWeight', e.target.value)} placeholder="0" required />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="st-price-inc">ราคาขาย/กก.</label>
                                        <input id="st-price-inc" type="number" step="0.01" className="input-field" value={stockForm.pricePerKg} onChange={e => setStockForm({ ...stockForm, pricePerKg: e.target.value as any })} placeholder="0.00" />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" style={{ fontWeight: 600 }}>ยอดรวมเป็นเงิน (บาท)</label>
                                        <div style={{ background: 'var(--bg-secondary)', padding: '0.65rem', borderRadius: '8px', textAlign: 'right', fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--success)' }}>
                                            {((Number(stockForm.netWeight) || 0) * Number(stockForm.pricePerKg)).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginTop: '1.5rem', borderTop: '1px dashed var(--border)', paddingTop: '1.5rem' }}>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="st-bdt-inc">BDT</label>
                                        <input id="st-bdt-inc" type="number" className="input-field" value={stockForm.bdt} onChange={e => setStockForm({ ...stockForm, bdt: e.target.value as any })} />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="st-bdt-pay-inc">BDT ทำจ่าย</label>
                                        <input id="st-bdt-pay-inc" type="number" className="input-field" value={stockForm.bdtToPay} onChange={e => setStockForm({ ...stockForm, bdtToPay: e.target.value as any })} />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="st-cut-inc">สาเหตุการตัดคุณภาพ</label>
                                        <select id="st-cut-inc" className="input-field" value={stockForm.qualityCutReason} onChange={e => setStockForm({ ...stockForm, qualityCutReason: e.target.value })}>
                                            <option value="">-- ไม่ระบุ --</option>
                                            {qualityCutReasons.map(item => <option key={item.id} value={item.name}>{item.name}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginTop: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
                                    <div className="input-group">
                                        <label className="input-label">ส่วนลด (บาท)</label>
                                        <input type="number" step="0.01" min="0" className="input-field" value={stockForm.discount as any} onChange={e => setStockForm({ ...stockForm, discount: e.target.value as any })} placeholder="0.00" />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">ช่องทางการรับเงิน</label>
                                        <select className="input-field" value={stockForm.paymentMethod as any} onChange={e => setStockForm({ ...stockForm, paymentMethod: e.target.value })}>
                                            <option value="โอนเงินบัญชีธนาคาร">โอนเงินบัญชีธนาคาร</option>
                                            <option value="เงินสด">เงินสด</option>
                                            <option value="เช็ค">เช็ค</option>
                                            <option value="อื่นๆ">อื่นๆ</option>
                                        </select>
                                    </div>
                                    <div className="input-group" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', marginTop: '1rem', fontWeight: 'bold' }}>
                                            <input type="checkbox" checked={stockForm.hasVat as any} onChange={e => setStockForm({ ...stockForm, hasVat: e.target.checked })} />
                                            <span>คิด VAT 7%</span>
                                        </label>
                                    </div>
                                </div>
                                <div style={{ background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: '12px', marginTop: '1.5rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                        <span style={{ fontWeight: 600 }}>มูลค่าสินค้า:</span>
                                        <span>{((Number(stockForm.netWeight) || 0) * (Number(stockForm.pricePerKg) || 0)).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', color: 'var(--danger)' }}>
                                        <span>ส่วนลด:</span>
                                        <span>-{ (Number(stockForm.discount) || 0).toLocaleString(undefined, { minimumFractionDigits: 2 }) }</span>
                                    </div>
                                    {stockForm.hasVat && (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', color: 'var(--success)' }}>
                                            <span>VAT 7%:</span>
                                            <span>+{ (Math.max(0, ((Number(stockForm.netWeight) || 0) * (Number(stockForm.pricePerKg) || 0)) - (Number(stockForm.discount) || 0)) * 0.07).toLocaleString(undefined, { minimumFractionDigits: 2 }) }</span>
                                        </div>
                                    )}
                                    <div style={{ borderTop: '2px solid var(--border)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                                        <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>รวมยอดรับชำระสุทธิ:</span>
                                        <span style={{ fontWeight: 'bold', fontSize: '1.5rem', color: 'var(--success)' }}>
                                            { (
                                                Math.max(0, ((Number(stockForm.netWeight) || 0) * (Number(stockForm.pricePerKg) || 0)) - (Number(stockForm.discount) || 0)) * (stockForm.hasVat ? 1.07 : 1)
                                            ).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) } บาท
                                        </span>
                                    </div>
                                </div>

                                <div style={{ marginTop: '1.5rem' }}>
                                    <button type="submit" className="btn btn-success" style={{ width: '100%', height: '46px', fontSize: '1.1rem', fontWeight: 'bold' }}>บันทึกขายสินค้า / เบิกออก</button>
                                </div>
                            </>
                        )}
                    </form>
                </div>
            )}

            {/* Transaction Table */}
            <div className="table-container">
                <div style={{ padding: '1rem', color: 'var(--text-muted)' }}><small>* แสดงข้อมูลเฉพาะ **รายรับ** ล่าสุด 100 รายการ</small></div>
                <table>
                    <thead>
                        <tr>
                            <th>วันที่</th>
                            <th>หมวดหมู่</th>
                            <th>รายละเอียด/อ้างอิง</th>
                            <th>เอกสาร</th>
                            <th style={{ textAlign: 'right' }}>ยอดเงิน (฿)</th>
                            <th style={{ textAlign: 'right' }}>VAT 7%</th>
                            <th style={{ textAlign: 'right' }}>ยอดสุทธิ (฿)</th>
                            <th style={{ width: '80px', textAlign: 'center' }}>จัดการ</th>
                        </tr>
                    </thead>
                    <tbody>
                        {incomeTransactions.length === 0 ? (
                            <tr><td colSpan={8} style={{ textAlign: 'center' }}>ไม่มีข้อมูล</td></tr>
                        ) : incomeTransactions.slice(0, 100).map(tx => (
                            <tr key={tx.id}>
                                <td style={{ whiteSpace: 'nowrap' }}>
                                    {editingId === tx.id ? (
                                        <input type="date" className="input-field" style={{ padding: '0.4rem', width: '130px' }} value={editForm.date} onChange={e => setEditForm({ ...editForm, date: e.target.value })} />
                                    ) : (
                                        formatThaiDate(tx.date)
                                    )}
                                </td>
                                <td style={{ fontWeight: 500 }}>
                                    {editingId === tx.id ? (
                                        <input type="text" className="input-field" style={{ padding: '0.4rem', width: '100px' }} value={editForm.category} onChange={e => setEditForm({ ...editForm, category: e.target.value })} />
                                    ) : (
                                        tx.category
                                    )}
                                </td>
                                <td style={{ color: 'var(--text-muted)' }}>
                                    {editingId === tx.id ? (
                                        <input type="text" className="input-field" style={{ padding: '0.4rem', width: '150px' }} value={editForm.description} onChange={e => setEditForm({ ...editForm, description: e.target.value })} />
                                    ) : (
                                        <>
                                            <div title={tx.description || ''}>{tx.description ? (tx.description.length > 60 ? tx.description.slice(0, 60) + '...' : tx.description) : '-'}</div>
                                            {tx.supplier && <small style={{ color: 'var(--text-main)', opacity: 0.8 }}><br />บริษัท: {tx.supplier}</small>}
                                            {(tx as any).paymentMethod && <small style={{ color: 'var(--success)', opacity: 0.9 }}><br />รับเงิน: {(tx as any).paymentMethod}</small>}
                                        </>
                                    )}
                                </td>
                                <td>
                                    {editingId === tx.id ? (
                                        <select className="input-field" style={{ padding: '0.4rem', width: '120px' }} value={editForm.documentType} onChange={e => handleEditFormChange('documentType', e.target.value)}>
                                            <option value="ใบกำกับภาษี">ใบกำกับภาษี</option>
                                            <option value="บิลเงินสด / ใบเสร็จรับเงิน">บิลเงินสด</option>
                                        </select>
                                    ) : (
                                        <span style={{ fontSize: '0.9em' }}>
                                            {tx.documentType === 'ใบกำกับภาษี' ? 'ใบกำกับภาษี' : 'บิลเงินสด'}
                                            {tx.documentNumber && <span><br />#{tx.documentNumber}</span>}
                                        </span>
                                    )}
                                </td>
                                <td style={{ textAlign: 'right' }}>
                                    {editingId === tx.id ? (
                                        <input type="number" className="input-field" style={{ padding: '0.4rem', width: '90px', textAlign: 'right' }} value={editForm.amountExcludingVat} onChange={e => handleEditFormChange('amountExcludingVat', e.target.value)} />
                                    ) : (
                                        (tx.amountExcludingVat !== undefined && tx.amountExcludingVat !== null) ? tx.amountExcludingVat.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                                    )}
                                </td>
                                <td style={{ textAlign: 'right' }}>
                                    {editingId === tx.id ? (
                                        <input type="number" className="input-field" style={{ padding: '0.4rem', width: '70px', textAlign: 'right', color: 'var(--success)' }} value={editForm.vatAmount} onChange={e => handleEditFormChange('vatAmount', e.target.value)} />
                                    ) : (
                                        tx.vatAmount ? tx.vatAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'
                                    )}
                                </td>
                                <td style={{ textAlign: 'right', fontWeight: 'bold' }}>
                                    <span style={{ color: 'var(--success)' }}>
                                        +{editingId === tx.id ? Number(editForm.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </span>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    {editingId === tx.id ? (
                                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                            <button className="btn btn-success" style={{ padding: '0.3rem' }} onClick={() => handleSaveEdit(tx.id)} title="บันทึก">
                                                <Save size={16} />
                                            </button>
                                            <button className="btn btn-secondary" style={{ padding: '0.3rem' }} onClick={() => setEditingId(null)} title="ยกเลิก">
                                                <X size={16} />
                                            </button>
                                        </div>
                                    ) : (
                                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                            <button className="btn btn-secondary" style={{ padding: '0.3rem', border: 'none', background: 'transparent' }} onClick={() => handleEditClick(tx)} title="แก้ไข">
                                                <Edit2 size={16} />
                                            </button>
                                            <button className="btn btn-danger" style={{ padding: '0.3rem', border: 'none', background: 'transparent' }} onClick={() => window.confirm('คุณต้องการลบรายการนี้ใช่หรือไม่?') && deleteTransaction(tx.id)} title="ลบรายการ">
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
