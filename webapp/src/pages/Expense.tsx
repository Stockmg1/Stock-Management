import { useState, useEffect } from 'react';
import { DollarSign, Plus, Trash2, X, Edit2, Save, FileText, FolderOpen } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import type { Transaction } from '../context/AppContext';
import { formatThaiDate } from '../utils/dateFormat';

const DRAFT_KEY = 'expense_draft_v1';

export default function Expense() {
    const { 
        transactions, addTransaction, updateTransaction, deleteTransaction,
        stocks, addStockItem, updateStock,
        licensePlates, addLicensePlate,
        transportCompanies, addTransportCompany,
        quotas, addQuota,
        qualityCutReasons,
        addStockMovement,
        saveDraft, deleteDraft, fetchDrafts
    } = useAppContext();

    const [expenseType, setExpenseType] = useState<'general' | 'purchase'>('purchase');
    const [showAddForm, setShowAddForm] = useState(false);

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState({
        date: '',
        type: 'expense' as 'income' | 'expense',
        category: '',
        documentType: 'บิลเงินสด / ใบเสร็จรับเงิน',
        description: '',
        price: '' as number | '',
        quantity: '' as number | '',
        supplier: '',
        amountExcludingVat: '' as number | '',
        vatAmount: '' as number | '',
        amount: '' as number | ''
    });

    const getDefaultForm = () => ({
        date: new Date().toISOString().split('T')[0],
        type: 'expense' as 'income' | 'expense',
        supplier: '',
        documentType: 'บิลเงินสด / ใบเสร็จรับเงิน',
        discount: '' as number | '',
        hasVat: false,
        isVatInclusive: false,
        whtPercent: '' as number | '',
        note: '',
        items: [{ id: Date.now().toString(), category: '', description: '', price: '' as number | '', quantity: '' as number | '', amount: '' as number | '' }],
        amountExcludingVat: '' as number | '',
        vatAmount: '' as number | '',
        whtAmount: '' as number | '',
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

    // Stock In Form State (when expenseType === 'purchase')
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
        description: ''
    });

    const productOptions = Array.from(new Set([
        "ไม้เบญจพรรณ", "ไม้สับเชื้อเพลิง", "ขี้เลื่อย,ขี้กบ", "ไม้ยางพารา",
        "ไม้ยูคาลิปตัส", "ไม้ยาว 3 เมตร", "ไม้มะพร้าว", "ไม้ท่อนใหญ่ (เกินขนาด)",
        "ปีกไม้", "ไม้มะขาม", "เปลือกยูคาหยาบ", "ไม้ยูคาลิปตัส (เกินขนาด)", "ไม้ยูคาสับ",
        ...stocks.map(s => s.name)
    ]));

    const CATEGORY_OPTIONS_EXPENSE = [
        "ซื้อไม้ประจำวัน", "ค่าขนส่งสินค้า", "ค่าจ้างแรงงาน", "น้ำมันใช้ในโรงงาน",
        "ค่าอะไหล่ซ่อมบำรุงรถ", "ค่าอะไหล่ซ่อมบำรุงเครื่องจักร", "อุปกรณ์สำนักงาน",
        "ค่าบริการซ่อมบำรุงต่างๆ", "น้ำแข็ง / เครื่องดื่ม", "ภาษีต่างๆ",
        "ประกันสังคม", "ค่าน้ำ / ค่าไฟฟ้า", "ค่าอินเตอร์เน็ต", "อื่นๆ"
    ];


    const recalculateAmounts = (baseForm: any, field: string, value: any) => {
        let next = { ...baseForm, [field]: value };

        if (field === 'price' || field === 'quantity') {
            const p = Number(next.price) || 0;
            const q = Number(next.quantity) || 0;
            if (next.price !== '' || next.quantity !== '') {
                next.amountExcludingVat = Number((p * q).toFixed(2));
            } else {
                next.amountExcludingVat = '';
            }
        }

        if (field === 'amountExcludingVat' || field === 'documentType' || field === 'price' || field === 'quantity') {
            const baseAmt = Number(next.amountExcludingVat) || 0;
            let vat = 0;
            if (next.documentType === 'ใบกำกับภาษี') {
                vat = baseAmt * 0.07;
            }
            next.vatAmount = vat ? Number(vat.toFixed(2)) : (next.amountExcludingVat === '' ? '' : 0);
            if (baseAmt || vat) {
                next.amount = Number((baseAmt + vat).toFixed(2));
            } else if (next.amountExcludingVat === '') {
                next.amount = '';
            } else {
                next.amount = 0;
            }
        } else if (field === 'vatAmount') {
            const baseAmt = Number(next.amountExcludingVat) || 0;
            const vat = Number(next.vatAmount) || 0;
            if (next.amountExcludingVat !== '' || next.vatAmount !== '') {
                next.amount = Number((baseAmt + vat).toFixed(2));
            } else {
                next.amount = '';
            }
        }

        return next;
    };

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

        let wht = 0;
        if (Number(newForm.whtPercent) > 0) {
             const baseForWht = newForm.amountExcludingVat === '' ? subtotal : Number(newForm.amountExcludingVat);
             wht = baseForWht * (Number(newForm.whtPercent) / 100);
        }

        newForm.whtAmount = wht ? Number(wht.toFixed(2)) : (Number(newForm.whtPercent) > 0 ? 0 : '');
        
        if (totalItems > 0) {
            const excludingVatVal = newForm.amountExcludingVat === '' ? subtotal : Number(newForm.amountExcludingVat);
            const vatVal = newForm.vatAmount === '' ? 0 : Number(newForm.vatAmount);
            const whtVal = newForm.whtAmount === '' ? 0 : Number(newForm.whtAmount);
            newForm.amount = Number((excludingVatVal + vatVal - whtVal).toFixed(2));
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

    const handleSaveDraft = async () => {
        const defaultName = currentDraftName || ('ร่างรายจ่าย ' + new Date().toLocaleDateString('th-TH'));
        const draftName = prompt('ตั้งชื่อร่างที่ต้องการบันทึก:', defaultName);
        
        if (draftName === null) return; // User cancelled
        
        const finalName = draftName.trim() || defaultName;
        const savedId = await saveDraft(form, 'expense', finalName, currentDraftId);
        
        setCurrentDraftId(savedId);
        setCurrentDraftName(finalName);
        setHasDraft(true);
        // refresh panel if open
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
        // รวมร่างจาก localStorage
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
        const sheetDrafts = await fetchDrafts('expense');
        // รวมโดยไม่ซ้ำ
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
        await deleteDraft(id, 'expense');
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
        if (currentDraftId) deleteDraft(currentDraftId, 'expense');
        else localStorage.removeItem(DRAFT_KEY);
        setCurrentDraftId(undefined);
        setCurrentDraftName('');
        setHasDraft(false);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (expenseType === 'general') {
            const amt = Number(form.amount);
            if (isNaN(amt) || amt <= 0 || form.items.some((i: any) => !i.category)) {
                alert("กรุณากรอกข้อมูลให้ครบถ้วน ระบุหมวดหมู่การจ่าย และยอดเงินต้องมากกว่า 0");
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
                type: 'expense',
                category: form.items[0].category + (form.items.length > 1 ? ' (หลายรายการ)' : ''),
                documentType: form.documentType,
                description: fullDesc,
                supplier: form.supplier || undefined,
                amountExcludingVat: Number(form.amountExcludingVat) || undefined,
                vatAmount: Number(form.vatAmount) || undefined,
                amount: amt,
                discount: Number(form.discount) || undefined,
                withholdingTaxPercent: Number(form.whtPercent) || undefined,
                withholdingTaxAmount: Number(form.whtAmount) || undefined,
                note: form.note || undefined,
                items: form.items.filter((i: any) => Number(i.amount) > 0) as any
            });

            handleClearDraft();
            setForm(getDefaultForm());
        } else {
            // Handle Stock In (Purchase) Submission
            const gross = Number(stockForm.grossWeight) || 0;
            const tare = Number(stockForm.tareWeight) || 0;
            const netWeight = Number(stockForm.netWeight) || 0;
            const inputName = stockForm.itemId.trim();

            if (!inputName || netWeight <= 0) {
                alert("จำนวนน้ำหนักสุทธิต้องมากกว่า 0 และต้องระบุชื่อสินค้า");
                return;
            }

            let selectedItem = stocks.find(s => s.name.trim().toLowerCase() === inputName.toLowerCase() || s.id === inputName);
            let targetItemId = "";
            let finalItemName = inputName;

            if (selectedItem) {
                targetItemId = selectedItem.id;
                finalItemName = selectedItem.name;
            } else {
                targetItemId = Date.now().toString();
                addStockItem({ name: inputName, quantity: 0, unit: 'กก.', id: targetItemId });
            }

            const syncId = targetItemId + '_' + Date.now().toString();
            const totalPrice = netWeight * (Number(stockForm.pricePerKg) || 0);

            // 1. Context Update (Management)
            addStockMovement({
                id: syncId,
                type: 'in',
                itemId: targetItemId,
                itemName: finalItemName,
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
                totalPrice: totalPrice,
                description: stockForm.description
            });

            // 2. Inventory Quantity Change
            updateStock(targetItemId, netWeight);

            // 3. Auto-add Master Data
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

            // Note: ADD_STOCK_IN sync is handled inside addStockMovement() in AppContext with a delay to avoid LockService conflict.

            setStockForm({
                itemId: '', loadDate: _today, unloadDate: _today, billNumber: '', licensePlate: '', transportCompany: '',
                quota: '', grossWeight: '', tareWeight: '', netWeight: '', pricePerKg: '', bdt: '', bdtToPay: '', qualityCutReason: '', description: ''
            });
        }
        
        setShowAddForm(false);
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
            price: tx.price ?? '',
            quantity: tx.quantity ?? '',
            supplier: tx.supplier || '',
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
            price: Number(editForm.price) || undefined,
            quantity: Number(editForm.quantity) || undefined,
            supplier: editForm.supplier || undefined,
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

    const expenseTransactions = transactions.filter(tx => {
        if (tx.type !== 'expense') return false;
        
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
                    <h2><DollarSign size={24} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }} />บันทึกรายจ่าย</h2>
                    <p>จัดการรายการรายจ่ายและเบิกจ่ายเงินทุน</p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <button className="btn btn-secondary" onClick={openDraftPanel} style={{ borderColor: 'var(--warning)', color: 'var(--warning)', position: 'relative' }}>
                        <FolderOpen size={16} /> ร่างที่บันทึกไว้
                        {hasDraft && <span style={{ position: 'absolute', top: '-4px', right: '-4px', width: '12px', height: '12px', background: 'var(--danger)', borderRadius: '50%', border: '2px solid var(--bg-main)' }}></span>}
                    </button>
                    <button className="btn btn-primary" onClick={() => setShowAddForm(!showAddForm)}>
                        <Plus size={18} /> {showAddForm ? 'ปิดฟอร์ม' : 'บันทึกรายจ่ายใหม่'}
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
                    พบ {expenseTransactions.length} รายการ
                </div>
            </div>

            <style>{`
                .expense-form-container {
                    padding: 2rem;
                    margin-bottom: 2rem;
                    position: relative;
                    border: 1px solid var(--primary-color);
                    box-shadow: 0 8px 32px rgba(0,0,0,0.1);
                    border-radius: 16px;
                }
                .type-toggle-bar {
                    display: flex;
                    gap: 8px;
                    margin-bottom: 2rem;
                    background: var(--bg-secondary);
                    padding: 6px;
                    border-radius: 14px;
                    max-width: 500px;
                }
                .type-toggle-btn {
                    flex: 1;
                    border-radius: 10px;
                    font-size: 0.95rem;
                    font-weight: 600;
                    height: 40px;
                }
                .expense-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                    gap: 1.5rem;
                    align-items: flex-start;
                }
                .expense-submit-btn {
                    height: 46px;
                    width: 100%;
                    font-weight: 600;
                }
                .edit-input {
                    padding: 0.4rem;
                    width: 100%;
                }
                .align-right {
                    text-align: right;
                }
                .danger-text {
                    color: var(--danger);
                }
                .action-btns {
                    display: flex;
                    gap: 0.5rem;
                    justify-content: center;
                }
                .btn-ghost {
                    background: transparent;
                    border: none;
                    color: var(--text-muted);
                }
                .btn-ghost-danger {
                    background: transparent;
                    border: none;
                    color: var(--danger);
                }
                .btn-sm {
                    padding: 0.3rem;
                }
                .expense-submit-container {
                    display: grid;
                    grid-template-columns: 1fr;
                    margin-top: 1rem;
                }
            `}</style>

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

            {showAddForm && (
                <div className="glass glass-panel" style={{ padding: '2rem', marginBottom: '2rem', position: 'relative', border: '1px solid var(--primary-color)', boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}>
                    <button
                        type="button"
                        onClick={() => setShowAddForm(false)}
                        style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.2rem' }}
                        title="ปิดหน้าต่าง"
                    >
                        <X size={20} />
                    </button>

                    {/* Type Selection Tabs */}
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '2rem', background: 'var(--bg-secondary)', padding: '6px', borderRadius: '14px', maxWidth: '500px' }}>
                        <button 
                            onClick={() => setExpenseType('general')}
                            className={expenseType === 'general' ? 'btn btn-primary' : 'btn btn-secondary'}
                            style={{ flex: 1, borderRadius: '10px', fontSize: '0.95rem', fontWeight: 600 }}
                        >
                            ค่าใช้จ่ายทั่วไป
                        </button>
                        <button 
                            onClick={() => setExpenseType('purchase')}
                            className={expenseType === 'purchase' ? 'btn btn-primary' : 'btn btn-secondary'}
                            style={{ flex: 1, borderRadius: '10px', fontSize: '0.95rem', fontWeight: 600 }}
                        >
                            ซื้อสินค้า (รับสินค้าเข้า)
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        {expenseType === 'general' ? (
                            <>
                                {/* General Expense Form Content (Multi-Item) */}
                                <div className="expense-grid">
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="exp-date">วันที่</label>
                                        <input id="exp-date" type="date" className="input-field" value={form.date} title="เลือกวันที่" onChange={e => handleMultiFormChange('date', e.target.value)} required />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="exp-supplier">ร้านค้า / ผู้จำหน่าย</label>
                                        <input id="exp-supplier" type="text" className="input-field" placeholder="ชื่อร้านค้าหรือบริษัท" title="ชื่อร้านค้า" value={form.supplier} onChange={e => handleMultiFormChange('supplier', e.target.value)} />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="exp-doc-type">ประเภทเอกสาร</label>
                                        <select id="exp-doc-type" className="input-field" value={form.documentType} title="เลือกประเภทเอกสาร" onChange={e => handleMultiFormChange('documentType', e.target.value)}>
                                            <option value="บิลเงินสด / ใบเสร็จรับเงิน">บิลเงินสด / ใบเสร็จรับเงิน</option>
                                            <option value="ใบกำกับภาษี">ใบกำกับภาษี</option>
                                            <option value="ไม่มีเอกสาร / อื่นๆ">ไม่มีเอกสาร / อื่นๆ</option>
                                        </select>
                                    </div>
                                </div>
                                
                                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                                    <label className="input-label" style={{ marginBottom: '1rem', display: 'block', fontWeight: 'bold' }}>รายการค่าใช้จ่าย</label>
                                    <datalist id="inc-cat-options" title="รายการหมวดหมู่">
                                        {CATEGORY_OPTIONS_EXPENSE.map(opt => <option key={opt} value={opt} />)}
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
                                                    <input type="text" className="input-field" placeholder="รายละเอียด" value={item.description} onChange={e => handleItemChange(item.id, 'description', e.target.value)} />
                                                </div>
                                                <div className="input-group">
                                                    {index === 0 && <label className="input-label">ราคา</label>}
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
                                    <button type="button" className="btn btn-secondary btn-sm" onClick={addFormItem} style={{ marginTop: '0.5rem' }}>
                                        <Plus size={16} /> เพิ่มรายการใหม่
                                    </button>
                                </div>

                                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                                    {/* Left side: Notes and Discount */}
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        <div className="input-group">
                                            <label className="input-label" htmlFor="exp-discount">ส่วนลด (บาท)</label>
                                            <input id="exp-discount" type="number" step="0.01" min="0" className="input-field" value={form.discount} onChange={e => handleMultiFormChange('discount', e.target.value)} placeholder="0.00" />
                                        </div>
                                        <div className="input-group">
                                            <label className="input-label" htmlFor="exp-note">หมายเหตุ</label>
                                            <textarea id="exp-note" className="input-field" style={{ minHeight: '80px', resize: 'vertical' }} value={form.note} onChange={e => handleMultiFormChange('note', e.target.value)} placeholder="รายละเอียดเพิ่มเติม / หมายเหตุ"></textarea>
                                        </div>
                                    </div>
                                    
                                    {/* Right side: Summary and Tax */}
                                    <div style={{ background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ fontWeight: 600 }}>ยอดรวม:</span>
                                            <span>{(Number(form.amountExcludingVat) + Number(form.discount)).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                        </div>
                                         <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                             <span style={{ fontWeight: 600 }}>{form.hasVat ? 'มูลค่าก่อนภาษี (ถอด VAT):' : 'หลังหักส่วนลด:'}</span>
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
                                        
                                        <div style={{ borderTop: '1px dashed var(--border)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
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
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    <span>หัก ณ ที่จ่าย %</span>
                                                    <input type="number" step="0.01" min="0" max="100" className="input-field" style={{ width: '80px', padding: '0.2rem 0.5rem' }} value={form.whtPercent} onChange={e => handleMultiFormChange('whtPercent', e.target.value)} placeholder="0" />
                                                </div>
                                                {Number(form.whtPercent) > 0 && <span style={{ color: 'var(--danger)' }}>-{form.whtAmount}</span>}
                                            </div>
                                        </div>

                                        <div style={{ borderTop: '2px solid var(--border)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                                            <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>ยอดสุทธิ:</span>
                                            <span style={{ fontWeight: 'bold', fontSize: '1.5rem', color: 'var(--primary-color)' }}>{Number(form.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })} บาท</span>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '1rem' }}>
                                            <button type="button" className="btn btn-secondary" onClick={handleSaveDraft} style={{ height: '46px', fontWeight: 600 }}>
                                                <FileText size={16} /> บันทึกร่าง
                                            </button>
                                            <button type="submit" className="btn btn-primary expense-submit-btn">บันทึกรายจ่าย</button>
                                        </div>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <>
                                {/* Stock In (Purchase) Form Content */}
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                                    <div className="input-group">
                                        <label className="input-label">วันที่รับซื้อ (โหลด)</label>
                                        <input type="date" className="input-field" value={stockForm.loadDate} onChange={e => setStockForm({ ...stockForm, loadDate: e.target.value })} required />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">วันที่ลงสินค้า</label>
                                        <input type="date" className="input-field" value={stockForm.unloadDate} onChange={e => setStockForm({ ...stockForm, unloadDate: e.target.value })} required />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">ประเภทสินค้า *</label>
                                        <input type="text" className="input-field" list="stock-options-exp" placeholder="เลือกหรือพิมพ์ชื่อสินค้า" value={stockForm.itemId} onChange={e => setStockForm({ ...stockForm, itemId: e.target.value })} required />
                                        <datalist id="stock-options-exp">
                                            {productOptions.map(opt => <option key={opt} value={opt} />)}
                                        </datalist>
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="st-bill">เลขที่บิล</label>
                                        <input id="st-bill" type="text" className="input-field" value={stockForm.billNumber} title="เลขที่ใบเสร็จหรือบิล" onChange={e => setStockForm({ ...stockForm, billNumber: e.target.value })} placeholder="ถ้าระบุ" />
                                    </div>
                                </div>
                                <div className="expense-grid">
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="st-plate">ทะเบียนรถ</label>
                                        <input id="st-plate" type="text" className="input-field" list="plate-options-exp" value={stockForm.licensePlate} title="ทะเบียนรถที่ขนส่ง" onChange={e => setStockForm({ ...stockForm, licensePlate: e.target.value })} placeholder="พิมพ์หรือเลือก" />
                                        <datalist id="plate-options-exp" title="รายการทะเบียนรถ">
                                            {licensePlates.map(lp => <option key={lp.id} value={lp.name} />)}
                                        </datalist>
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="st-carrier">บริษัทขนส่ง/ลาน</label>
                                        <input id="st-carrier" type="text" className="input-field" list="company-options-exp" value={stockForm.transportCompany} title="บริษัทหรือลานรับซื้อ" onChange={e => setStockForm({ ...stockForm, transportCompany: e.target.value })} placeholder="พิมพ์หรือเลือก" />
                                        <datalist id="company-options-exp" title="รายการบริษัทขนส่ง">
                                            {transportCompanies.map(tc => <option key={tc.id} value={tc.name} />)}
                                        </datalist>
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="st-quota">โควต้า</label>
                                        <input id="st-quota" type="text" className="input-field" list="quota-options-exp" value={stockForm.quota} title="เลือกหรือระบุโควต้า" onChange={e => setStockForm({ ...stockForm, quota: e.target.value })} placeholder="พิมพ์หรือเลือก" />
                                        <datalist id="quota-options-exp" title="รายการโควต้า">
                                            {quotas.map(q => <option key={q.id} value={q.name} />)}
                                        </datalist>
                                    </div>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '1.5rem' }}>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="st-gross">ชั่งก่อนลงของ (กก.)</label>
                                        <input id="st-gross" type="number" className="input-field" value={stockForm.grossWeight} title="น้ำหนักก่อนลงสินค้า (น้ำหนักรวม)" onChange={e => handleStockWeightChange('grossWeight', e.target.value)} placeholder="0" />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="st-tare">ชั่งหลังลงของ (กก.)</label>
                                        <input id="st-tare" type="number" className="input-field" value={stockForm.tareWeight} title="น้ำหนักหลังลงสินค้า (น้ำหนักรถเปล่า)" onChange={e => handleStockWeightChange('tareWeight', e.target.value)} placeholder="0" />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="st-net" style={{ fontWeight: 600 }}>น้ำหนักสินค้า (กก.) *</label>
                                        <input id="st-net" type="number" className="input-field" style={{ fontWeight: 'bold', background: 'var(--bg-secondary)', color: 'var(--primary-color)' }} value={stockForm.netWeight} title="น้ำหนักสินค้าสุทธิ" onChange={e => handleStockWeightChange('netWeight', e.target.value)} placeholder="0" required />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="st-price">ราคารับซื้อ/กก.</label>
                                        <input id="st-price" type="number" step="0.01" className="input-field" value={stockForm.pricePerKg} title="ราคาต่อกิโลกรัม" onChange={e => setStockForm({ ...stockForm, pricePerKg: e.target.value as any })} placeholder="0.00" required />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" style={{ fontWeight: 600 }}>ยอดสุทธิที่ต้องจ่าย</label>
                                        <div style={{ background: 'var(--bg-secondary)', padding: '0.65rem', borderRadius: '8px', textAlign: 'right', fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--primary-color)' }}>
                                            {((Number(stockForm.netWeight) || 0) * Number(stockForm.pricePerKg)).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginTop: '1.5rem', borderTop: '1px dashed var(--border)', paddingTop: '1.5rem' }}>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="st-bdt">BDT</label>
                                        <input id="st-bdt" type="number" className="input-field" value={stockForm.bdt} onChange={e => setStockForm({ ...stockForm, bdt: e.target.value as any })} />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="st-bdt-pay">BDT ทำจ่าย</label>
                                        <input id="st-bdt-pay" type="number" className="input-field" value={stockForm.bdtToPay} onChange={e => setStockForm({ ...stockForm, bdtToPay: e.target.value as any })} />
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" htmlFor="st-cut">สาเหตุการตัดคุณภาพ</label>
                                        <select id="st-cut" className="input-field" value={stockForm.qualityCutReason} onChange={e => setStockForm({ ...stockForm, qualityCutReason: e.target.value })}>
                                            <option value="">-- ไม่ระบุ --</option>
                                            {qualityCutReasons.map(item => <option key={item.id} value={item.name}>{item.name}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div className="expense-submit-container">
                                    <button type="submit" className="btn btn-primary expense-submit-btn">บันทึกการซื้อสินค้าและรับเข้าสต๊อก</button>
                                </div>
                            </>
                        )}
                    </form>
                </div>
            )}

            <div className="table-container">
                <div style={{ padding: '1rem', color: 'var(--text-muted)' }}><small>* แสดงข้อมูลเฉพาะ **รายจ่าย** ล่าสุด 100 รายการ</small></div>
                <table>
                    <thead>
                        <tr>
                            <th>วันที่</th>
                            <th>หมวดหมู่</th>
                            <th>รายละเอียด / ร้านค้า</th>
                            <th>เอกสาร</th>
                            <th style={{ textAlign: 'right' }}>มูลค่าก่อนภาษี (฿)</th>
                            <th style={{ textAlign: 'right' }}>VAT 7%</th>
                            <th style={{ textAlign: 'right' }}>ยอดสุทธิ (฿)</th>
                            <th style={{ width: '80px', textAlign: 'center' }}>จัดการ</th>
                        </tr>
                    </thead>
                    <tbody>
                        {expenseTransactions.length === 0 ? (
                            <tr><td colSpan={8} style={{ textAlign: 'center' }}>ไม่มีข้อมูล</td></tr>

                        ) : expenseTransactions.slice(0, 100).map(tx => (
                            <tr key={tx.id}>
                                <td style={{ whiteSpace: 'nowrap' }}>
                                    {editingId === tx.id ? (
                                        <input type="date" className="input-field edit-input" value={editForm.date} title="แก้ไขวันที่" onChange={e => setEditForm({ ...editForm, date: e.target.value })} />
                                    ) : (
                                        formatThaiDate(tx.date)
                                    )}
                                </td>
                                <td style={{ fontWeight: 500 }}>
                                    {editingId === tx.id ? (
                                        <input type="text" className="input-field edit-input" value={editForm.category} title="แก้ไขหมวดหมู่" onChange={e => setEditForm({ ...editForm, category: e.target.value })} />
                                    ) : (
                                        tx.category
                                    )}
                                </td>
                                <td style={{ color: 'var(--text-muted)' }}>
                                    {editingId === tx.id ? (
                                        <input type="text" className="input-field edit-input" value={editForm.description} title="แก้ไขรายละเอียด" onChange={e => setEditForm({ ...editForm, description: e.target.value })} />
                                    ) : (
                                        <>
                                            <div>{tx.description || '-'}</div>
                                            {tx.supplier && <small style={{ color: 'var(--text-main)', opacity: 0.8 }}><br />ร้านค้า: {tx.supplier}</small>}
                                        </>
                                    )}
                                </td>
                                <td>
                                    {editingId === tx.id ? (
                                        <select className="input-field edit-input" value={editForm.documentType} title="แก้ไขประเภทเอกสาร" onChange={e => handleEditFormChange('documentType', e.target.value)}>
                                            <option value="ใบกำกับภาษี">ใบกำกับภาษี</option>
                                            <option value="บิลเงินสด / ใบเสร็จรับเงิน">บิลเงินสด</option>
                                        </select>
                                    ) : (
                                        <span style={{ fontSize: '0.9em' }}>
                                            {tx.documentType === 'ใบกำกับภาษี' ? 'ใบกำกับภาษี' : 'บิลเงินสด'}
                                        </span>
                                    )}
                                </td>
                                <td style={{ textAlign: 'right' }}>
                                    {editingId === tx.id ? (
                                        <input type="number" className="input-field edit-input align-right" value={editForm.amountExcludingVat} title="แก้ไขยอดเงินก่อน VAT" onChange={e => handleEditFormChange('amountExcludingVat', e.target.value)} />
                                    ) : (
                                        (tx.amountExcludingVat !== undefined && tx.amountExcludingVat !== null) ? tx.amountExcludingVat.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                                    )}
                                </td>
                                <td style={{ textAlign: 'right' }}>
                                    {editingId === tx.id ? (
                                        <input type="number" className="input-field edit-input align-right danger-text" value={editForm.vatAmount} title="แก้ไขยอด VAT" onChange={e => handleEditFormChange('vatAmount', e.target.value)} />
                                    ) : (
                                        tx.vatAmount ? tx.vatAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'
                                    )}
                                </td>
                                <td style={{ textAlign: 'right', fontWeight: 'bold' }}>
                                    <span style={{ color: 'var(--danger)' }}>
                                        -{editingId === tx.id ? Number(editForm.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </span>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    <div className="action-btns">
                                        {editingId === tx.id ? (
                                            <>
                                                <button className="btn btn-success btn-sm" onClick={() => handleSaveEdit(tx.id)} title="บันทึก">
                                                    <Save size={16} />
                                                </button>
                                                <button className="btn btn-secondary btn-sm" onClick={() => setEditingId(null)} title="ยกเลิก">
                                                    <X size={16} />
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <button className="btn btn-ghost btn-sm" onClick={() => handleEditClick(tx)} title="แก้ไข">
                                                    <Edit2 size={16} />
                                                </button>
                                                <button className="btn btn-ghost-danger btn-sm" onClick={() => { if(window.confirm('คุณต้องการลบข้อมูลนี้ใช่หรือไม่?')) deleteTransaction(tx.id); }} title="ลบรายการ">
                                                    <Trash2 size={16} />
                                                </button>
                                            </>
                                        )}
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
