import React, { createContext, useContext, useState, useEffect } from 'react';
import { getGoogleScriptUrl } from '../config/api';

export type Transaction = {
  id: string;
  date: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  description: string;
  documentType?: string;
  price?: number;
  quantity?: number;
  unit?: string;
  supplier?: string;
  documentNumber?: string;
  amountExcludingVat?: number;
  vatAmount?: number;
  hasVat?: boolean;
  isVatInclusive?: boolean;
  discount?: number;
  withholdingTaxPercent?: number;
  withholdingTaxAmount?: number;
  note?: string;
  items?: { id: string; category: string; description: string; price?: number | ''; quantity?: number | ''; amount: number }[];
  paymentMethod?: string;
};

export type StockItem = {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  lastUpdated: string;
};

export type EmployeeStat = {
  id: string;
  month: string;
  employeeName: string;
  daysWorked: number;
  otPay: number;
  totalPay: number;
  performance?: string;
};

export type MasterData = {
  id: string;
  name: string;
};

export type StockMovement = {
  id: string;
  timestamp: string;
  type: 'in' | 'out';
  itemId: string;
  itemName: string;
  loadDate: string;
  unloadDate: string;
  billNumber: string;
  licensePlate: string;
  transportCompany: string;
  quota: string;
  grossWeight: number;
  tareWeight: number;
  netWeight: number;
  bdt: number;
  bdtToPay: number;
  qualityCutReason: string;
  description: string;
  pricePerKg?: number;
  totalPrice?: number;
  paymentMethod?: string;
  discount?: number;
  hasVat?: boolean;
  vatAmount?: number;
  amountExcludingVat?: number;
};

export type Employee = {
  id: string;
  empCode?: string;
  name: string;
  nickname?: string;
  startDate?: string;
  position?: string;
  phone?: string;
  address?: string;
};

export type SetupConfig = {
  appName?: string;
  companyName?: string;
  logoTextMain?: string;
  logoTextSub1?: string;
  logoTextSub2?: string;
  logoIcon?: string;
};

export type TrashItemType = 'transaction' | 'stock' | 'employeeStat' | 'employee' | 'movement';

export type TrashItem = {
  id: string;
  originalId: string;
  type: TrashItemType;
  itemData: any;
  deletedAt: string;
};

type AppContextType = {
  transactions: Transaction[];
  addTransaction: (t: Omit<Transaction, 'id'> & { id?: string }) => void;
  updateTransaction: (id: string, t: Partial<Omit<Transaction, 'id'>>) => void;
  deleteTransaction: (id: string, syncStockMovement?: boolean) => void;

  stocks: StockItem[];
  updateStock: (id: string, qtyChange: number) => void;
  updateStockItemDetails: (id: string, updated: Partial<Omit<StockItem, 'lastUpdated'>>) => void;
  addStockItem: (item: Omit<StockItem, 'id' | 'lastUpdated'> & { id?: string }) => void;
  deleteStockItem: (id: string) => void;

  employeeStats: EmployeeStat[];
  addEmployeeStat: (stat: Omit<EmployeeStat, 'id'>) => void;
  updateEmployeeStat: (id: string, stat: Partial<Omit<EmployeeStat, 'id'>>) => void;
  deleteEmployeeStat: (id: string) => void;

  employees: Employee[];
  addEmployee: (emp: Omit<Employee, 'id'>) => void;
  updateEmployee: (id: string, emp: Partial<Omit<Employee, 'id'>>) => void;
  deleteEmployee: (id: string) => void;

  trash: TrashItem[];
  restoreFromTrash: (id: string) => void;
  permanentDeleteFromTrash: (id: string) => void;
  emptyTrash: () => void;

  transportCompanies: MasterData[];
  addTransportCompany: (name: string) => void;
  updateTransportCompany: (id: string, name: string) => void;
  deleteTransportCompany: (id: string) => void;

  licensePlates: MasterData[];
  addLicensePlate: (name: string) => void;
  updateLicensePlate: (id: string, name: string) => void;
  deleteLicensePlate: (id: string) => void;

  quotas: MasterData[];
  addQuota: (name: string) => void;
  updateQuota: (id: string, name: string) => void;
  deleteQuota: (id: string) => void;

  qualityCutReasons: MasterData[];
  addQualityCutReason: (name: string) => void;
  updateQualityCutReason: (id: string, name: string) => void;
  deleteQualityCutReason: (id: string) => void;

  stockMovements: StockMovement[];
  addStockMovement: (sm: Omit<StockMovement, 'id' | 'timestamp'> & { id?: string }) => void;
  updateStockMovement: (id: string, sm: Partial<Omit<StockMovement, 'id' | 'timestamp'>>) => void;
  deleteStockMovement: (id: string, syncTransaction?: boolean) => void;

  themeColor: string;
  setThemeColor: (t: string) => void;
  colorMode: string;
  setColorMode: (m: string) => void;
  resetLocalData: () => void;

  latestApiUrl: string | null;
  setLatestApiUrl: (url: string | null) => void;

  syncData: () => Promise<boolean>;

  // Setup config properties
  setupConfig: SetupConfig;
  updateSetupConfig: (config: Partial<SetupConfig>) => Promise<void>;

  // Draft functions
  saveDraft: (formData: any, type: 'income' | 'expense', name?: string, existingId?: string) => Promise<string>;
  deleteDraft: (id: string, type: 'income' | 'expense') => Promise<void>;
  fetchDrafts: (type: 'income' | 'expense') => Promise<Array<{ id: string; name: string; savedAt: string; formData: any }>>;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

import initialData from '../data/initialData.json';

// ข้อมูลเริ่มต้น (ว่างเปล่า - ข้อมูลจริงเก็บใน Google Sheet)
const DefaultTransactions: Transaction[] = [];

const DefaultStocks: StockItem[] = initialData.stocks.map((s: any) => ({
  ...s
}));

const DefaultEmployeeStats: EmployeeStat[] = [];

// รายชื่อพนักงานจาก initialData.json
const DefaultEmployees: Employee[] = ((initialData as any).employees || []).map((name: string, i: number) => ({
  id: `e${i}`,
  name: name
}));

const DefaultStockMovements: StockMovement[] = [];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [stocks, setStocks] = useState<StockItem[]>([]);
  const [employeeStats, setEmployeeStats] = useState<EmployeeStat[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [trash, setTrash] = useState<TrashItem[]>([]);
  const [transportCompanies, setTransportCompanies] = useState<MasterData[]>([]);
  const [licensePlates, setLicensePlates] = useState<MasterData[]>([]);
  const [quotas, setQuotas] = useState<MasterData[]>([]);
  const [qualityCutReasons, setQualityCutReasons] = useState<MasterData[]>([]);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);
  const [themeColor, setThemeColor] = useState('default');
  const [colorMode, setColorMode] = useState('dark');
  const [isLoaded, setIsLoaded] = useState(false);
  const [latestApiUrl, setLatestApiUrl] = useState<string | null>(null);

  // Setup Config
  const [setupConfig, setSetupConfig] = useState<SetupConfig>(() => {
    const saved = localStorage.getItem('stockApp_setupConfig');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse setupConfig', e);
      }
    }
    return {
      appName: 'Stock Management',
      companyName: 'หจก.นางค้ำ นางคูณ',
      logoTextMain: 'NANG',
      logoTextSub1: 'KUM',
      logoTextSub2: 'KOON',
      logoIcon: 'Package'
    };
  });

  // function สำหรับดึงข้อมูลจาก Google Sheet
  const syncData = async (): Promise<boolean> => {
    const apiUrl = getGoogleScriptUrl();
    if (!apiUrl) return false;

    // แปลง date value จาก Google Sheets ให้เป็น YYYY-MM-DD string เสมอ
    // ป้องกันปัญหาวันที่เลื่อน/แสดงผิดที่เกิดจาก Date Object หรือ ISO string ที่ timezone ต่างกัน
    const parseDateSafe = (val: any): string => {
      if (!val) return '';
      // ถ้าเป็น string รูป YYYY-MM-DD แบบ clean (ไม่มี T ตาม) = ถูกต้องแล้ว
      if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
        return val;
      }
      // ถ้าเป็น ISO string (มี Tและ timezone) หรือ Date Object
      // ต้องบวก UTC+7 ก่อน เพราะ Google Sheets เก็บวันที่เป็น midnight Bangkok (UTC+7)
      // ทำให้ Date object เป็น 17:00 UTC ของวันก่อนหน้า → getUTCDate() จะเลื่อน -1 วัน
      try {
        const d = new Date(val);
        if (isNaN(d.getTime())) return typeof val === 'string' ? val : '';
        // บวก +7 ชั่วโมงเพื่อแปลงเป็นวันที่ใน Bangkok timezone
        const thaiMs = d.getTime() + 7 * 60 * 60 * 1000;
        const thaiDate = new Date(thaiMs);
        const yyyy = thaiDate.getUTCFullYear();
        const mm = String(thaiDate.getUTCMonth() + 1).padStart(2, '0');
        const dd = String(thaiDate.getUTCDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
      } catch {
        return typeof val === 'string' ? val : '';
      }
    };

    try {
      const response = await fetch(`${apiUrl}?action=GET_ALL_DATA`);
      const res = await response.json();

      if (res.status === 'success') {
        // บันทึก URL ล่าสุดจาก Database (ถ้ามีการตั้งค่าไว้ใน Setup Sheet)
        if (res.apiUrl) {
          setLatestApiUrl(res.apiUrl);
        }

        // อัปเดตข้อมูลการตั้งค่าระบบและโลโก้จากตาราง Setup
        if (res.setupConfig) {
          const config: SetupConfig = {
            appName: res.setupConfig['APP_NAME'] || '',
            companyName: res.setupConfig['COMPANY_NAME'] || '',
            logoTextMain: res.setupConfig['LOGO_TEXT_MAIN'] || '',
            logoTextSub1: res.setupConfig['LOGO_TEXT_SUB1'] || '',
            logoTextSub2: res.setupConfig['LOGO_TEXT_SUB2'] || '',
            logoIcon: res.setupConfig['LOGO_ICON'] || 'Package'
          };
          setSetupConfig(config);
          localStorage.setItem('stockApp_setupConfig', JSON.stringify(config));
        }

        // อัปเดตข้อมูลจาก Database
        if (Array.isArray(res.stocks)) setStocks(res.stocks);
        if (Array.isArray(res.employees)) {
          // สร้าง lookup map จาก employeeDetails (ถ้ามี) โดยใช้ name เป็น key
          const detailsMap: Record<string, any> = {};
          if (Array.isArray(res.employeeDetails)) {
            res.employeeDetails.forEach((d: any) => {
              if (d.name) detailsMap[d.name.trim()] = d;
            });
          }
          setEmployees(
            res.employees
              .map((name: string, i: number) => {
                const trimmedName = (name || '').trim();
                const detail = detailsMap[trimmedName] || {};
                return {
                  id: `e${i}`,
                  name: trimmedName,
                  empCode: detail.empCode || '',
                  nickname: detail.nickname || '',
                  position: detail.position || '',
                  phone: detail.phone || '',
                  startDate: detail.startDate || '',
                  address: detail.address || ''
                };
              })
              .filter((e: { id: string; name: string }) => e.name !== '')
          );
        }
        if (Array.isArray(res.transportCompanies)) setTransportCompanies(res.transportCompanies.map((name: string, i: number) => ({ id: `tc${i}`, name: name || '' })));
        if (Array.isArray(res.licensePlates)) setLicensePlates(res.licensePlates.map((name: string, i: number) => ({ id: `lp${i}`, name: name || '' })));
        if (Array.isArray(res.quotas)) setQuotas(res.quotas.map((name: string, i: number) => ({ id: `q${i}`, name: name || '' })));
        if (Array.isArray(res.qualityCutReasons)) setQualityCutReasons(res.qualityCutReasons.map((name: string, i: number) => ({ id: `qc${i}`, name: name || '' })));
        
        // สำหรับ History (ถ้ารูปแบบข้อมูลตรงกัน)
        // หมายเหตุ: ตรงนี้อาจต้องมีการ map field ให้ตรงกับ StockMovement type
        if (res.stockInHistory || res.stockOutHistory) {
          const movements: StockMovement[] = [];
          
          const mapSheetRow = (row: any, type: 'in' | 'out'): StockMovement => ({
            id: String(row['ID'] || Math.random().toString()),
            timestamp: parseDateSafe(row['วันเดือนปี']) || new Date().toISOString().split('T')[0],
            type,
            itemId: row['ID'] ? String(row['ID']).split('_')[0] : '',
            itemName: String(row['ชื่อสินค้า'] || ''),
            loadDate: parseDateSafe(row['วันเดือนปี']),
            unloadDate: parseDateSafe(row['วันเดือนปี']),
            billNumber: String(row['เลขที่บิล'] || ''),
            licensePlate: String(row['ทะเบียน'] || row['ทะเบียนรถ'] || ''),
            transportCompany: String(row['ลาน'] || row['บริษัทขนส่ง'] || ''),
            quota: String(row['โควต้า'] || ''),
            grossWeight: Number(row['น้ำหนักเข้า'] || row['ชั่งหลังขึ้น (Gross)'] || 0),
            tareWeight: Number(row['น้ำหนักออก'] || row['ชั่งก่อนขึ้น (Tare)'] || 0),
            netWeight: Number(row['น้ำหนักสุทธิ'] || row['น้ำหนักออกสุทธิ'] || 0),
            bdt: 0,
            bdtToPay: 0,
            qualityCutReason: '',
            description: String(row['หมายเหตุ'] || ''),
            pricePerKg: Number(row['ราคารับซื้อ'] || row['ราคาขาย'] || 0),
            amountExcludingVat: Number(row['เป็นเงิน (บาท)'] || row['เป็นเงิน'] || 0),
            discount: Number(row['ส่วนลด'] || 0),
            vatAmount: Number(row['VAT 7%'] || 0),
            paymentMethod: String(row['ช่องทางการรับเงิน'] || ''),
            totalPrice: Number(row['ยอดสุทธิ (฿)'] || row['เป็นเงิน (บาท)'] || row['เป็นเงิน'] || 0)
          });

          if (res.stockInHistory) res.stockInHistory.forEach((row: any) => movements.push(mapSheetRow(row, 'in')));
          if (res.stockOutHistory) res.stockOutHistory.forEach((row: any) => movements.push(mapSheetRow(row, 'out')));
          
          // เรียงตาม loadDate (วันที่โหลดสินค้า) ใหม่ล่าสุดก่อน
          // ใช้ string comparison แทน new Date() เพราะวันที่เป็น YYYY-MM-DD string แล้ว
          setStockMovements(movements.sort((a, b) => {
            const da = a.loadDate || a.timestamp || '';
            const db = b.loadDate || b.timestamp || '';
            return db.localeCompare(da);
          }));
        }

        // สำหรับรายรับ-รายจ่าย
        if (res.incomes || res.expenses) {
          const txs: Transaction[] = [];
          const mapTxRow = (row: any, type: 'income' | 'expense'): Transaction => {
            let rawItems = [];
            try {
               if (row['รายการย่อย (JSON)']) {
                   rawItems = JSON.parse(row['รายการย่อย (JSON)']);
               } else if (row['items']) {
                   rawItems = JSON.parse(row['items']);
               }
            } catch (e) {
               console.error("Parse items Error:", e);
            }

            return {
              id: String(row['ID'] || Math.random().toString()),
              date: parseDateSafe(row['วันที่']),
              type,
              category: String(row['หมวดหมู่'] || ''),
              description: String(row['รายละเอียด/อ้างอิง'] || row['รายละเอียด/ร้านค้า'] || ''),
              documentType: String(row['เอกสาร'] || ''),
              documentNumber: String(row['เลขที่เอกสาร'] || ''),
              amountExcludingVat: Number(row['ยอดเงิน (฿)']) || 0,
              vatAmount: Number(row['VAT 7%']) || 0,
              hasVat: Number(row['VAT 7%']) > 0 || String(row['ประเภท VAT'] || '').includes('VAT'),
              isVatInclusive: String(row['ประเภท VAT'] || '').includes('รวม'),
              amount: Number(row['ยอดสุทธิ (฿)']) || 0,
              supplier: String(row['ลูกค้า/คู่ค้า'] || row['ร้านค้า/คู่ค้า'] || ''),
              discount: Number(row['ส่วนลด'] || row['ส่วนลด (฿)'] || row['discount']) || 0,
              withholdingTaxPercent: Number(row['หัก ณ ที่จ่าย %'] || row['withholdingTaxPercent']) || 0,
              withholdingTaxAmount: Number(row['หัก ณ ที่จ่าย'] || row['หัก ณ ที่จ่าย (฿)'] || row['withholdingTaxAmount']) || 0,
              note: String(row['หมายเหตุ'] || row['note'] || ''),
              items: rawItems.length > 0 ? rawItems : undefined,
              paymentMethod: String(row['ช่องทางการรับเงิน'] || row['ช่องทางการชำระเงิน'] || '')
            };
          };
          if (res.incomes) res.incomes.forEach((row: any) => txs.push(mapTxRow(row, 'income')));
          if (res.expenses) res.expenses.forEach((row: any) => txs.push(mapTxRow(row, 'expense')));
          // เรียงตามวันที่: ใช้ string comparison (YYYY-MM-DD) เพราะ getSheetRows แปลงให้แล้ว
          setTransactions(txs.sort((a, b) => {
            const da = a.date || '';
            const db = b.date || '';
            return db.localeCompare(da);
          }));
        }

        // สำหรับสถิติพนักงาน
        if (res.employeeStats) {
          setEmployeeStats(res.employeeStats.map((row: any) => ({
            id: row['ID'] || Math.random().toString(),
            month: row['เดือน/ปี'] || '',
            employeeName: row['ชื่อพนักงาน'] || '',
            daysWorked: Number(row['ทำงาน (วัน)']) || 0,
            otPay: Number(row['ค่าล่วงเวลา OT (บาท)']) || 0,
            performance: row['ประสิทธิภาพ'] || '',
            totalPay: Number(row['ยอดรับสุทธิ (บาท)']) || 0
          })));
        }

        // สำหรับถังขยะ (Sync'ed from GSheet)
        if (res.trash && Array.isArray(res.trash)) {
          const mappedTrash: TrashItem[] = res.trash.map((row: any) => {
            let rowType: TrashItemType = 'transaction';
            const originalType = row['ประเภทข้อมูล'] || '';
            if (originalType.includes('สินค้าเข้า') || originalType.includes('สินค้าออก') || originalType === 'movement') rowType = 'movement';
            else if (originalType.includes('คงเหลือ') || originalType === 'stock') rowType = 'stock';
            else if (originalType.includes('สถิติ') || originalType === 'employeeStat') rowType = 'employeeStat';
            else if (originalType.includes('พนักงาน') || originalType === 'employee') rowType = 'employee';
            
            let itemData = {};
            try {
              itemData = JSON.parse(row['ข้อมูลดิบ (JSON)'] || '{}');
            } catch (e) {
              console.error("Failed to parse trash JSON", e);
            }

            return {
              id: String(row['ID'] || Math.random()), 
              originalId: String(row['ID'] || ''),
              type: rowType,
              itemData,
              deletedAt: row['วันที่ลบ'] || new Date().toISOString()
            };
          });
          setTrash(mappedTrash);
        }

        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to sync data from Google Sheets:', error);
      return false;
    }
  };

  // Load from LocalStorage + Sync from Google Sheet
  useEffect(() => {
    const init = async () => {
      // 1. โหลดจาก LocalStorage ก่อน (เพื่อให้ UI เร็ว)
      const savedTx = localStorage.getItem('stockApp_tx');
      const savedStocks = localStorage.getItem('stockApp_stocks');
      const savedEmp = localStorage.getItem('stockApp_emp');
      const savedEmpList = localStorage.getItem('stockApp_empList');
      const savedTrash = localStorage.getItem('stockApp_trash');
      const savedTransport = localStorage.getItem('stockApp_transport');
      const savedLicense = localStorage.getItem('stockApp_license');
      const savedQuota = localStorage.getItem('stockApp_quota');
      const savedQualityCut = localStorage.getItem('stockApp_quality_cut');
      const savedMovements = localStorage.getItem('stockApp_movements');
      const savedTheme = localStorage.getItem('stockApp_theme');
      const savedMode = localStorage.getItem('stockApp_mode');

      if (savedTheme) setThemeColor(savedTheme);
      if (savedMode) setColorMode(savedMode);

      setTransactions(savedTx ? JSON.parse(savedTx) : DefaultTransactions);
      setStocks(savedStocks ? JSON.parse(savedStocks) : DefaultStocks);
      setEmployeeStats(savedEmp ? JSON.parse(savedEmp) : DefaultEmployeeStats);
      setEmployees(savedEmpList ? JSON.parse(savedEmpList) : DefaultEmployees);

      if (savedTrash) setTrash(JSON.parse(savedTrash));
      if (savedTransport) setTransportCompanies(JSON.parse(savedTransport));
      if (savedLicense) setLicensePlates(JSON.parse(savedLicense));
      if (savedQuota) setQuotas(JSON.parse(savedQuota));
      if (savedQualityCut) setQualityCutReasons(JSON.parse(savedQualityCut));
      setStockMovements(savedMovements ? JSON.parse(savedMovements) : DefaultStockMovements);

      // 2. ดึงข้อมูลล่าสุดจาก Google Sheets (Database กลาง)
      await syncData();

      setIsLoaded(true);
    };

    init();
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('stockApp_tx', JSON.stringify(transactions));
      localStorage.setItem('stockApp_stocks', JSON.stringify(stocks));
      localStorage.setItem('stockApp_emp', JSON.stringify(employeeStats));
      localStorage.setItem('stockApp_empList', JSON.stringify(employees));
      localStorage.setItem('stockApp_trash', JSON.stringify(trash));
      localStorage.setItem('stockApp_transport', JSON.stringify(transportCompanies));
      localStorage.setItem('stockApp_license', JSON.stringify(licensePlates));
      localStorage.setItem('stockApp_quota', JSON.stringify(quotas));
      localStorage.setItem('stockApp_quality_cut', JSON.stringify(qualityCutReasons));
      localStorage.setItem('stockApp_movements', JSON.stringify(stockMovements));
      localStorage.setItem('stockApp_theme', themeColor);
      localStorage.setItem('stockApp_mode', colorMode);
    }
  }, [transactions, stocks, employeeStats, employees, trash, transportCompanies, licensePlates, quotas, qualityCutReasons, stockMovements, themeColor, colorMode, isLoaded]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeColor);
    document.documentElement.setAttribute('data-mode', colorMode);
  }, [themeColor, colorMode]);

  const moveToTrash = (originalId: string, type: TrashItemType, itemData: any) => {
    setTrash(prev => [{ id: Date.now().toString(), originalId, type, itemData, deletedAt: new Date().toISOString() }, ...prev]);
  };

  const addTransaction = (t: Omit<Transaction, 'id'> & { id?: string }) => {
    const id = t.id || `TX_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const newTx = { ...t, id };
    setTransactions(prev => [newTx, ...prev]);

    // Sync to Google Sheet
    const apiUrl = getGoogleScriptUrl();
    if (apiUrl) {
      const payload = {
        action: 'ADD_TRANSACTION',
        data: newTx
      };
      
      console.log(`[Sync] Attempting to sync Transaction: ${id}`, payload);
      
      fetch(`${apiUrl}?t=${Date.now()}`, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload)
      })
      .then(() => console.log(`[Sync] Transaction request sent: ${id}`))
      .catch(err => console.error(`[Sync] Transaction Error: ${id}`, err));
    }
  };

  const updateTransaction = (id: string, t: Partial<Omit<Transaction, 'id'>>) => {
    setTransactions(prev => prev.map(item => item.id === id ? { ...item, ...t } : item));
    
    // Sync to Google Sheet
    const apiUrl = getGoogleScriptUrl();
    const item = transactions.find(tx => tx.id === id);
    if (apiUrl && item) {
      fetch(apiUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({
          action: 'UPDATE_TRANSACTION',
          data: { ...item, ...t, id }
        })
      }).catch(err => console.error("Sync Update Tx Error:", err));
    }
  };
  const deleteTransaction = (id: string, syncStockMovement = true) => {
    const item = transactions.find(t => t.id === id);
    if (!item) return;
    
    moveToTrash(id, 'transaction', item);
    setTransactions(prev => prev.filter(t => t.id !== id));

    if (syncStockMovement) {
      const linkedSm = stockMovements.find(sm => sm.id === id);
      if (linkedSm) {
        deleteStockMovement(id, false);
      }
    }

    // Sync to Google Sheet
    const apiUrl = getGoogleScriptUrl();
    if (apiUrl) {
      const payload = {
        action: 'DELETE_TRANSACTION',
        data: { id, type: item.type }
      };
      fetch(apiUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload)
      }).catch(err => console.error("Sync Delete Error:", err));
    }

    // Also delete linked stock movement if it exists
    const linkedSm = stockMovements.find(sm => sm.id === id);
    if (linkedSm) {
      deleteStockMovement(id, false); // pass false to avoid circular call
    }
  };

  const updateStock = (id: string, qtyChange: number) => {
    setStocks(prev => prev.map(s =>
      s.id === id ? { ...s, quantity: s.quantity + qtyChange, lastUpdated: new Date().toISOString().split('T')[0] } : s
    ));
  };

  const updateStockItemDetails = (id: string, updated: Partial<Omit<StockItem, 'lastUpdated'>>) => {
    setStocks(prev => prev.map(s =>
      s.id === id ? { ...s, ...updated, lastUpdated: new Date().toISOString().split('T')[0] } : s
    ));

    // Sync to Google Sheet
    const apiUrl = getGoogleScriptUrl();
    if (apiUrl) {
      fetch(apiUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({
          action: 'UPDATE_STOCK_ITEM_DETAILS',
          data: { ...updated, id, newId: updated.id }
        })
      }).catch(err => console.error("Sync Update Stock Item Error:", err));
    }
  };

  const addStockItem = (item: Omit<StockItem, 'id' | 'lastUpdated'> & { id?: string }) => {
    const newId = item.id || 'stock-' + Date.now();
    const newItem = { ...item, id: newId, lastUpdated: new Date().toISOString().split('T')[0] };
    setStocks(prev => [newItem, ...prev]);

    // Sync to Google Sheet
    const apiUrl = getGoogleScriptUrl();
    if (apiUrl) {
      fetch(apiUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({
          action: 'ADD_STOCK_ITEM',
          data: newItem
        })
      }).catch(err => console.error("Sync Add Stock Item Error:", err));
    }
  };

  const deleteStockItem = (id: string) => {
    const item = stocks.find(s => s.id === id);
    if (item) moveToTrash(id, 'stock', item);
    setStocks(prev => prev.filter(s => s.id !== id));

    // Sync deletion to Google Sheet
    const apiUrl = getGoogleScriptUrl();
    if (apiUrl) {
      const payload = {
        action: 'DELETE_STOCK_ITEM',
        data: { id }
      };
      fetch(apiUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload)
      }).catch(err => console.error("Sync Delete Error:", err));
    }
  };

  const addEmployeeStat = (stat: Omit<EmployeeStat, 'id'>) => {
    const newId = 'empstat-' + Date.now();
    const newStat = { ...stat, id: newId };
    setEmployeeStats(prev => [newStat, ...prev]);

    // Sync to Google Sheet
    const apiUrl = getGoogleScriptUrl();
    if (apiUrl) {
      fetch(apiUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({
          action: 'ADD_EMPLOYEE_STAT',
          data: newStat
        })
      }).catch(err => console.error("Sync Add Emp Stat Error:", err));
    }
  };

  const updateEmployeeStat = (id: string, stat: Partial<Omit<EmployeeStat, 'id'>>) => {
    setEmployeeStats(prev => prev.map(item => item.id === id ? { ...item, ...stat } : item));

    // Sync to Google Sheet
    const apiUrl = getGoogleScriptUrl();
    if (apiUrl) {
      const currentStat = employeeStats.find(s => s.id === id);
      if (currentStat) {
        fetch(apiUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify({
            action: 'UPDATE_EMPLOYEE_STAT',
            data: { ...currentStat, ...stat, id }
          })
        }).catch(err => console.error("Sync Update Emp Stat Error:", err));
      }
    }
  };
  const deleteEmployeeStat = (id: string) => {
    const item = employeeStats.find(e => e.id === id);
    if (item) moveToTrash(id, 'employeeStat', item);
    setEmployeeStats(prev => prev.filter(e => e.id !== id));

    // Sync deletion to Google Sheet
    const apiUrl = getGoogleScriptUrl();
    if (apiUrl) {
      const payload = {
        action: 'DELETE_EMPLOYEE_STAT',
        data: { id }
      };
      fetch(apiUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload)
      }).catch(err => console.error("Sync Delete Error:", err));
    }
  };

  const addEmployee = (nameOrObj: string | Omit<Employee, 'id'>) => {
    const empData = typeof nameOrObj === 'string' ? { name: nameOrObj } : nameOrObj;
    const newEmp: Employee = { id: Date.now().toString(), ...empData };
    setEmployees(prev => [newEmp, ...prev]);
    const apiUrl = getGoogleScriptUrl();
    if (apiUrl) {
      fetch(apiUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        // ส่ง details ทั้งหมดไปด้วย เพื่อให้ Apps Script บันทึกใน sheet รายละเอียดพนักงาน
        body: JSON.stringify({ action: 'ADD_EMPLOYEE', data: empData })
      }).catch(e => console.error("Sync Error:", e));
    }
  };

  const updateEmployee = (id: string, emp: Partial<Omit<Employee, 'id'>>) => {
    const oldEmp = employees.find(e => e.id === id);
    const updatedEmp = { ...oldEmp, ...emp };
    setEmployees(prev => prev.map(e => e.id === id ? { ...e, ...emp } : e));
    const apiUrl = getGoogleScriptUrl();
    if (apiUrl) {
      if (emp.name && oldEmp && emp.name !== oldEmp.name) {
        // ถ้าชื่อเปลี่ยน → ส่ง oldName + newName + details
        fetch(apiUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify({
            action: 'UPDATE_EMPLOYEE',
            data: { oldName: oldEmp.name, newName: emp.name, ...updatedEmp }
          })
        }).catch(e => console.error("Sync Update Employee Error:", e));
      } else if (oldEmp) {
        // ชื่อไม่เปลี่ยน แต่อัปเดต details → ส่ง oldName = newName
        fetch(apiUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify({
            action: 'UPDATE_EMPLOYEE',
            data: { oldName: oldEmp.name, newName: oldEmp.name, ...updatedEmp }
          })
        }).catch(e => console.error("Sync Update Employee Details Error:", e));
      }
    }
  };

  const deleteEmployee = (id: string) => {
    const emp = employees.find(e => e.id === id);
    if (emp) moveToTrash(id, 'employee', emp);
    setEmployees(prev => prev.filter(e => e.id !== id));
    const apiUrl = getGoogleScriptUrl();
    if (apiUrl && emp) {
      fetch(apiUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ action: 'DELETE_EMPLOYEE', data: { name: emp.name } })
      }).catch(e => console.error("Sync Error:", e));
    }
  };

  const restoreFromTrash = (trashId: string) => {
    const trashItem = trash.find(t => t.id === trashId);
    if (!trashItem) return;

    const apiUrl = getGoogleScriptUrl();
    const data = trashItem.itemData;

    if (trashItem.type === 'transaction') {
      setTransactions(prev => [data, ...prev]);
      if (apiUrl) {
        fetch(apiUrl, {
          method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify({ action: 'ADD_TRANSACTION', data })
        }).catch(err => console.error("Restore Tx Error:", err));
      }
    }
    else if (trashItem.type === 'stock') {
      setStocks(prev => [data, ...prev]);
      if (apiUrl) {
        fetch(apiUrl, {
          method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify({ action: 'ADD_STOCK_ITEM', data })
        }).catch(err => console.error("Restore Stock Error:", err));
      }
    }
    else if (trashItem.type === 'employeeStat') {
      setEmployeeStats(prev => [data, ...prev]);
      if (apiUrl) {
        fetch(apiUrl, {
          method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify({ action: 'ADD_EMPLOYEE_STAT', data })
        }).catch(err => console.error("Restore EmpStat Error:", err));
      }
    }
    else if (trashItem.type === 'employee') {
      setEmployees(prev => [data, ...prev]);
      if (apiUrl) {
        fetch(apiUrl, {
          method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify({ action: 'ADD_EMPLOYEE', data: { name: data.name } })
        }).catch(err => console.error("Restore Employee Error:", err));
      }
    }
    else if (trashItem.type === 'movement') {
      setStockMovements(prev => [data, ...prev]);
      if (apiUrl) {
        const action = data.type === 'in' ? 'ADD_STOCK_IN' : 'ADD_STOCK_OUT';
        fetch(apiUrl, {
          method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify({ 
            action, 
            data: {
              ...data,
              date: data.loadDate || data.date // Handle field name differences
            } 
          })
        }).catch(err => console.error("Restore Movement Error:", err));
      }
    }

    // After restoring, we should also remove it from the Google Sheet's trash sheet
    if (apiUrl) {
      fetch(apiUrl, {
        method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ action: 'PERMANENT_DELETE_TRASH_RECORD', data: { id: trashItem.id } })
      }).catch(err => console.error("Remove from GSheet Trash Error:", err));
    }

    setTrash(prev => prev.filter(t => t.id !== trashId));
  };

  const permanentDeleteFromTrash = (trashId: string) => {
    const trashItem = trash.find(t => t.id === trashId);
    setTrash(prev => prev.filter(t => t.id !== trashId));
    
    // Sync to Google Sheet
    const apiUrl = getGoogleScriptUrl();
    if (apiUrl && trashItem) {
      fetch(apiUrl, {
        method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ action: 'PERMANENT_DELETE_TRASH_RECORD', data: { id: trashItem.id } })
      }).catch(err => console.error("Permanent Delete Sync Error:", err));
    }
  };

  const emptyTrash = () => {
    setTrash([]);
    
    // Sync to Google Sheet
    const apiUrl = getGoogleScriptUrl();
    if (apiUrl) {
      fetch(apiUrl, {
        method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ action: 'EMPTY_TRASH' })
      }).catch(err => console.error("Empty Trash Sync Error:", err));
    }
  };

  const syncMasterToGoogle = (action: string, colIndex: number, value: string, oldValue?: string) => {
    const apiUrl = getGoogleScriptUrl();
    if (!apiUrl) return;
    fetch(apiUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ action, data: { colIndex, value, oldValue, newValue: value } })
    }).catch(e => console.error("Sync Error:", e));
  };

  const addTransportCompany = (name: string) => {
    setTransportCompanies(prev => [{ id: Date.now().toString(), name }, ...prev]);
    syncMasterToGoogle('ADD_MASTER_DATA', 3, name);
  };
  const deleteTransportCompany = (id: string) => {
    const item = transportCompanies.find(i => i.id === id);
    if (item) syncMasterToGoogle('DELETE_MASTER_DATA', 3, item.name);
    setTransportCompanies(prev => prev.filter(i => i.id !== id));
  };
  const updateTransportCompany = (id: string, name: string) => {
    const item = transportCompanies.find(i => i.id === id);
    if (item) syncMasterToGoogle('UPDATE_MASTER_DATA', 3, name, item.name);
    setTransportCompanies(prev => prev.map(i => i.id === id ? { ...i, name } : i));
  };


  const addLicensePlate = (name: string) => {
    setLicensePlates(prev => [{ id: Date.now().toString(), name }, ...prev]);
    syncMasterToGoogle('ADD_MASTER_DATA', 4, name);
  };
  const deleteLicensePlate = (id: string) => {
    const item = licensePlates.find(i => i.id === id);
    if (item) syncMasterToGoogle('DELETE_MASTER_DATA', 4, item.name);
    setLicensePlates(prev => prev.filter(i => i.id !== id));
  };
  const updateLicensePlate = (id: string, name: string) => {
    const item = licensePlates.find(i => i.id === id);
    if (item) syncMasterToGoogle('UPDATE_MASTER_DATA', 4, name, item.name);
    setLicensePlates(prev => prev.map(i => i.id === id ? { ...i, name } : i));
  };


  const addQuota = (name: string) => {
    setQuotas(prev => [{ id: Date.now().toString(), name }, ...prev]);
    syncMasterToGoogle('ADD_MASTER_DATA', 5, name);
  };
  const deleteQuota = (id: string) => {
    const item = quotas.find(i => i.id === id);
    if (item) syncMasterToGoogle('DELETE_MASTER_DATA', 5, item.name);
    setQuotas(prev => prev.filter(i => i.id !== id));
  };
  const updateQuota = (id: string, name: string) => {
    const item = quotas.find(i => i.id === id);
    if (item) syncMasterToGoogle('UPDATE_MASTER_DATA', 5, name, item.name);
    setQuotas(prev => prev.map(i => i.id === id ? { ...i, name } : i));
  };


  const addQualityCutReason = (name: string) => {
    setQualityCutReasons(prev => [{ id: Date.now().toString(), name }, ...prev]);
    syncMasterToGoogle('ADD_MASTER_DATA', 6, name);
  };
  const deleteQualityCutReason = (id: string) => {
    const item = qualityCutReasons.find(i => i.id === id);
    if (item) syncMasterToGoogle('DELETE_MASTER_DATA', 6, item.name);
    setQualityCutReasons(prev => prev.filter(i => i.id !== id));
  };
  const updateQualityCutReason = (id: string, name: string) => {
    const item = qualityCutReasons.find(i => i.id === id);
    if (item) syncMasterToGoogle('UPDATE_MASTER_DATA', 6, name, item.name);
    setQualityCutReasons(prev => prev.map(i => i.id === id ? { ...i, name } : i));
  };


  const addStockMovement = (sm: Omit<StockMovement, 'id' | 'timestamp'> & { id?: string }) => {
    const newId = sm.id || `SM_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const timestamp = new Date().toISOString();
    const newMovement = { ...sm, id: newId, timestamp };
    
    setStockMovements(prev => [newMovement, ...prev]);

    // Also add to Transaction history
    addTransaction({
      id: newId,
      date: sm.loadDate || timestamp.split('T')[0],
      type: sm.type === 'in' ? 'expense' : 'income',
      category: sm.type === 'in' ? 'ซื้อสินค้าเข้า' : 'ขายสินค้า',
      amount: sm.totalPrice || 0,
      description: `${sm.description ? sm.description + ' - ' : ''}${sm.type === 'in' ? 'รับเข้า' : 'ขายออก'} ${sm.itemName} ${sm.netWeight} กก.`,
      documentNumber: sm.billNumber || '',
      documentType: sm.billNumber ? 'ใบกำกับภาษี/ใบเสร็จ' : 'ไม่มีเอกสาร / อื่นๆ',
      paymentMethod: sm.paymentMethod || (sm.type === 'in' ? 'โอนเงินบัญชีธนาคาร' : 'อื่นๆ'),
      discount: sm.discount || 0,
      amountExcludingVat: sm.amountExcludingVat || sm.totalPrice || 0,
      vatAmount: sm.vatAmount || 0,
      items: [{
          id: newId,
          category: sm.type === 'in' ? 'ซื้อสินค้าเข้า' : 'ขายสินค้า',
          description: sm.itemName,
          price: sm.pricePerKg || 0,
          quantity: sm.netWeight,
          amount: sm.amountExcludingVat || sm.totalPrice || 0
      }]
    });

    // Sync stock-in/out record to Google Sheet
    const apiUrl = getGoogleScriptUrl();
    if (apiUrl) {
      const action = sm.type === 'in' ? 'ADD_STOCK_IN' : 'ADD_STOCK_OUT';
      console.log(`[Sync] Scheduling Stock Movement sync: ${newId} (${action})`);
      
      setTimeout(() => {
        console.log(`[Sync] Executing Stock Movement sync: ${newId}`);
        fetch(`${apiUrl}?t=${Date.now()}`, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify({
            action,
            data: {
              date: sm.loadDate || timestamp.split('T')[0],
              itemName: sm.itemName,
              billNumber: sm.billNumber || '',
              licensePlate: sm.licensePlate || '',
              transportCompany: sm.transportCompany || '',
              totalPrice: sm.totalPrice || 0,
              pricePerKg: sm.pricePerKg || 0,
              grossWeight: sm.grossWeight || 0,
              tareWeight: sm.tareWeight || 0,
              netWeight: sm.netWeight || 0,
              description: sm.description || '',
              amountExcludingVat: sm.amountExcludingVat !== undefined ? sm.amountExcludingVat : (sm.totalPrice || 0),
              discount: sm.discount || 0,
              vatAmount: sm.vatAmount || 0,
              paymentMethod: sm.paymentMethod || '',
              id: newId
            }
          })
        })
        .then(() => console.log(`[Sync] Stock Movement request sent: ${newId}`))
        .catch(err => console.error(`[Sync] Stock Movement Error: ${newId}`, err));
      }, 1500); // delay 1.5s to allow ADD_TRANSACTION to finish first and release lock
    }
  };

  const updateStockMovement = (id: string, sm: Partial<Omit<StockMovement, 'id' | 'timestamp'>>) => {
    const original = stockMovements.find(item => item.id === id);
    if (!original) return;

    const updated = { ...original, ...sm };
    setStockMovements(prev => prev.map(item => item.id === id ? updated : item));

    // Sync to Google Sheet
    const apiUrl = getGoogleScriptUrl();
    if (apiUrl) {
      const action = updated.type === 'in' ? 'UPDATE_STOCK_IN' : 'UPDATE_STOCK_OUT';
      const payload = {
        action,
        data: {
          date: updated.loadDate || updated.timestamp.split('T')[0],
          itemName: updated.itemName,
          billNumber: updated.billNumber || '',
          licensePlate: updated.licensePlate || '',
          transportCompany: updated.transportCompany || '',
          totalPrice: updated.totalPrice || 0,
          pricePerKg: updated.pricePerKg || 0,
          grossWeight: updated.grossWeight || 0,
          tareWeight: updated.tareWeight || 0,
          netWeight: updated.netWeight || 0,
          description: updated.description || '',
          amountExcludingVat: updated.amountExcludingVat !== undefined ? updated.amountExcludingVat : (updated.totalPrice || 0),
          discount: updated.discount || 0,
          vatAmount: updated.vatAmount || 0,
          paymentMethod: updated.paymentMethod || '',
          id: updated.id,
          type: updated.type
        }
      };
      fetch(apiUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload)
      }).catch(err => console.error("Sync Update Error:", err));
    }

    // Update linked transaction and sync it as well
    const linkedTx = transactions.find(t => t.id === id);
    if (linkedTx) {
      updateTransaction(id, {
        date: updated.loadDate || updated.timestamp.split('T')[0],
        amount: updated.totalPrice || 0,
        description: `${updated.description ? updated.description + ' - ' : ''}${updated.type === 'in' ? 'รับเข้า' : 'ขายออก'} ${updated.itemName} ${updated.netWeight} กก.`,
        documentNumber: updated.billNumber || '',
        category: updated.type === 'in' ? 'ซื้อสินค้าเข้า' : 'ขายสินค้า',
        paymentMethod: updated.paymentMethod || linkedTx.paymentMethod,
        discount: updated.discount !== undefined ? updated.discount : linkedTx.discount,
        amountExcludingVat: updated.amountExcludingVat !== undefined ? updated.amountExcludingVat : linkedTx.amountExcludingVat,
        vatAmount: updated.vatAmount !== undefined ? updated.vatAmount : linkedTx.vatAmount
      });
    }
  };
  const deleteStockMovement = (id: string, syncTransaction = true) => {
    const sm = stockMovements.find(item => item.id === id);
    if (!sm) return;

    moveToTrash(id, 'movement', sm);
    setStockMovements(prev => prev.filter(item => item.id !== id));

    // Sync deletion to Google Sheet
    const apiUrl = getGoogleScriptUrl();
    if (apiUrl) {
      const action = sm.type === 'in' ? 'DELETE_STOCK_IN' : 'DELETE_STOCK_OUT';
      const payload = {
        action,
        data: { id: sm.id, type: sm.type }
      };
      fetch(apiUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload)
      }).catch(err => console.error("Sync Delete Error:", err));
    }

    // Also delete linked transaction if syncTransaction is true
    if (syncTransaction) {
      const linkedTx = transactions.find(t => t.id === id);
      if (linkedTx) {
        deleteTransaction(id);
      }
    }
  };
  
  const updateSetupConfig = async (newConfig: Partial<SetupConfig>) => {
    const updated = { ...setupConfig, ...newConfig };
    setSetupConfig(updated);
    localStorage.setItem('stockApp_setupConfig', JSON.stringify(updated));
    
    // Sync to Google Sheet Setup
    const apiUrl = getGoogleScriptUrl();
    if (apiUrl) {
      try {
        const payload: Record<string, string> = {};
        if (newConfig.appName !== undefined) payload['APP_NAME'] = newConfig.appName;
        if (newConfig.companyName !== undefined) payload['COMPANY_NAME'] = newConfig.companyName;
        if (newConfig.logoTextMain !== undefined) payload['LOGO_TEXT_MAIN'] = newConfig.logoTextMain;
        if (newConfig.logoTextSub1 !== undefined) payload['LOGO_TEXT_SUB1'] = newConfig.logoTextSub1;
        if (newConfig.logoTextSub2 !== undefined) payload['LOGO_TEXT_SUB2'] = newConfig.logoTextSub2;
        if (newConfig.logoIcon !== undefined) payload['LOGO_ICON'] = newConfig.logoIcon;
        
        await fetch(apiUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify({
            action: 'UPDATE_SETUP_CONFIG',
            data: payload
          })
        });
      } catch (err) {
        console.error("Failed to sync setup config update:", err);
      }
    }
  };

  const resetLocalData = () => {
    setTransactions(DefaultTransactions);
    setStocks(DefaultStocks);
    setEmployeeStats(DefaultEmployeeStats);
    setEmployees(DefaultEmployees);
    setTrash([]);
    setTransportCompanies([]);
    setLicensePlates([]);
    setQuotas([]);
    setQualityCutReasons([]);
    setStockMovements(DefaultStockMovements);
    
    setSetupConfig({
      appName: 'Stock Management',
      companyName: 'หจก.นางค้ำ นางคูณ',
      logoTextMain: 'NANG',
      logoTextSub1: 'KUM',
      logoTextSub2: 'KOON',
      logoIcon: 'Package'
    });
    localStorage.removeItem('stockApp_setupConfig');
    
    const keys = Object.keys(localStorage).filter(k => k.startsWith('stockApp_') && k !== 'stockApp_apiUrl' && k !== 'stockApp_theme' && k !== 'stockApp_mode');
    keys.forEach(k => localStorage.removeItem(k));
  };

  // ─── Draft Management (sync กับ Google Sheet) ───
  const saveDraft = async (formData: any, type: 'income' | 'expense', name?: string, existingId?: string): Promise<string> => {
    const draftId = existingId || ('draft-' + Date.now());
    const draftName = name || (type === 'income' ? 'ร่างรายรับ ' : 'ร่างรายจ่าย ') + new Date().toLocaleString('th-TH');
    const localKey = type === 'income' ? 'income_draft_v1' : 'expense_draft_v1';
    
    // บันทึก localStorage ก่อนเพื่อความเร็ว
    localStorage.setItem(localKey, JSON.stringify({ __draftId: draftId, __draftName: draftName, ...formData }));
    
    // Sync ไป Google Sheet
    const apiUrl = getGoogleScriptUrl();
    if (apiUrl) {
      fetch(apiUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ action: 'SAVE_DRAFT', data: { id: draftId, name: draftName, type, formData } })
      }).catch(err => console.error('Save Draft Sync Error:', err));
    }
    return draftId;
  };

  const deleteDraft = async (id: string, type: 'income' | 'expense'): Promise<void> => {
    const localKey = type === 'income' ? 'income_draft_v1' : 'expense_draft_v1';
    localStorage.removeItem(localKey);
    
    const apiUrl = getGoogleScriptUrl();
    if (apiUrl) {
      fetch(apiUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ action: 'DELETE_DRAFT', data: { id, type } })
      }).catch(err => console.error('Delete Draft Sync Error:', err));
    }
  };

  const fetchDrafts = async (type: 'income' | 'expense'): Promise<Array<{ id: string; name: string; savedAt: string; formData: any }>> => {
    const apiUrl = getGoogleScriptUrl();
    if (!apiUrl) return [];
    try {
      const res = await fetch(`${apiUrl}?action=GET_DRAFTS&type=${type}`);
      const json = await res.json();
      if (json.status === 'success' && Array.isArray(json.drafts)) return json.drafts;
    } catch (err) {
      console.error('Fetch Drafts Error:', err);
    }
    return [];
  };


  return (
    <AppContext.Provider value={{
      transactions, addTransaction, updateTransaction, deleteTransaction,
      stocks, updateStock, updateStockItemDetails, addStockItem, deleteStockItem,
      employeeStats, addEmployeeStat, updateEmployeeStat, deleteEmployeeStat,
      employees, addEmployee, updateEmployee, deleteEmployee,
      trash, restoreFromTrash, permanentDeleteFromTrash, emptyTrash,
      transportCompanies, addTransportCompany, updateTransportCompany, deleteTransportCompany,
      licensePlates, addLicensePlate, updateLicensePlate, deleteLicensePlate,
      quotas, addQuota, updateQuota, deleteQuota,
      qualityCutReasons, addQualityCutReason, updateQualityCutReason, deleteQualityCutReason,
      stockMovements, addStockMovement, updateStockMovement, deleteStockMovement,
      themeColor, setThemeColor,
      colorMode, setColorMode,
      syncData, resetLocalData,
      latestApiUrl, setLatestApiUrl,
      setupConfig, updateSetupConfig,
      saveDraft, deleteDraft, fetchDrafts
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
};
