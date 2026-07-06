import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, Database, CheckCircle, Loader, Save, RefreshCw, ExternalLink, 
  Wifi, WifiOff, FileSpreadsheet, AlertTriangle, ShieldCheck, Info, X, Trash2,
  Package, Store, Truck, Factory, Layers, Boxes, Shield, HardHat, Trees, Activity, TrendingUp
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { getGoogleScriptUrl, setGoogleScriptUrl, DEFAULT_URL } from '../config/api';

const AVAILABLE_ICONS = [
  { key: 'Package', label: 'สต๊อกสินค้า', icon: Package },
  { key: 'Store', label: 'ร้านค้า', icon: Store },
  { key: 'Truck', label: 'ขนส่ง/ลาน', icon: Truck },
  { key: 'Factory', label: 'โรงงาน', icon: Factory },
  { key: 'Layers', label: 'ชั้นสินค้า', icon: Layers },
  { key: 'Boxes', label: 'กล่องรวม', icon: Boxes },
  { key: 'Shield', label: 'ความปลอดภัย', icon: Shield },
  { key: 'HardHat', label: 'ก่อสร้าง/งานช่าง', icon: HardHat },
  { key: 'Trees', label: 'ไม้แปรรูป', icon: Trees },
  { key: 'Activity', label: 'การเคลื่อนไหว', icon: Activity },
  { key: 'TrendingUp', label: 'ยอดขาย/การเติบโต', icon: TrendingUp }
];

const GOOGLE_SHEET_URL = "https://docs.google.com/spreadsheets/d/1U_Wuc728Oxn8SfywXlWMMlBG39OS0G8uXe1jwojR9Qw/edit?gid=0#gid=0";


type ConnectionStatus = 'idle' | 'checking' | 'connected' | 'error';

export default function Settings() {
    const [useDefault, setUseDefault] = useState(localStorage.getItem('stockApp_useDefaultUrl') === 'true');
    const [url, setUrl] = useState('');
    const [savedUrl, setSavedUrl] = useState('');
    const [status, setStatus] = useState<ConnectionStatus>('idle');
    const [statusMessage, setStatusMessage] = useState('');
    const [statusDetail, setStatusDetail] = useState('');
    const [lastChecked, setLastChecked] = useState('');
    const [showSaveSuccess, setShowSaveSuccess] = useState(false);
    
    // Password protection state
    const [isAuthorized, setIsAuthorized] = useState(false);
    const [passwordInput, setPasswordInput] = useState('');
    const [passwordError, setPasswordError] = useState(false);
    
    // Audit result state
    const [auditResults, setAuditResults] = useState<any[] | null>(null);
    const [isAuditing, setIsAuditing] = useState(false);

    const { syncData, resetLocalData, latestApiUrl, setupConfig, updateSetupConfig } = useAppContext();

    // Company logo config state
    const [companyName, setCompanyName] = useState('');
    const [logoTextMain, setLogoTextMain] = useState('');
    const [logoTextSub1, setLogoTextSub1] = useState('');
    const [logoTextSub2, setLogoTextSub2] = useState('');
    const [logoIcon, setLogoIcon] = useState('Package');
    const [isSavingConfig, setIsSavingConfig] = useState(false);
    const [showConfigSuccess, setShowConfigSuccess] = useState(false);

    useEffect(() => {
        if (setupConfig) {
            setCompanyName(setupConfig.companyName || '');
            setLogoTextMain(setupConfig.logoTextMain || '');
            setLogoTextSub1(setupConfig.logoTextSub1 || '');
            setLogoTextSub2(setupConfig.logoTextSub2 || '');
            setLogoIcon(setupConfig.logoIcon || 'Package');
        }
    }, [setupConfig]);

    const handlePasswordSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (passwordInput === '1111') {
            setIsAuthorized(true);
            setPasswordError(false);
        } else {
            setPasswordError(true);
            setPasswordInput('');
        }
    };

    useEffect(() => {
        const currentUrl = getGoogleScriptUrl();
        setUrl(currentUrl);
        setSavedUrl(currentUrl);
    }, []);

    const handleSave = async () => {
        let finalUrl = DEFAULT_URL;

        localStorage.setItem('stockApp_useDefaultUrl', useDefault ? 'true' : 'false');
        if (useDefault) {
            finalUrl = DEFAULT_URL;
        } else {
            const trimmed = url.trim();
            if (!trimmed) { alert('กรุณาใส่ URL ก่อนบันทึก'); return; }
            finalUrl = trimmed;
        }

        setGoogleScriptUrl(finalUrl);
        setSavedUrl(finalUrl);
        setUrl(finalUrl);

        try {
            await fetch(finalUrl, {
                method: 'POST',
                body: JSON.stringify({ action: 'UPDATE_API_URL', data: { url: finalUrl } })
            });
        } catch (e) {
            console.error('Failed to update URL to Google Sheet', e);
        }

        setShowSaveSuccess(true);
        setTimeout(() => setShowSaveSuccess(false), 3000);
    };

    const handleCheckConnection = async () => {
        const currentUrl = getGoogleScriptUrl();
        if (!currentUrl) { setStatus('error'); setStatusMessage('ยังไม่ได้ตั้งค่า URL'); return; }
        setStatus('checking');
        setStatusMessage('กำลังตรวจสอบการเชื่อมต่อ...');
        setStatusDetail('');
        try {
            const response = await fetch(currentUrl);
            const data = await response.json();
            if (data.status === 'success') {
                setStatus('connected');
                setStatusMessage('เชื่อมต่อสำเร็จ ✓');
                setStatusDetail(data.message || 'Google Apps Script API ทำงานปกติ');
            } else {
                setStatus('error');
                setStatusMessage('เชื่อมต่อไม่สำเร็จ');
                setStatusDetail(JSON.stringify(data));
            }
        } catch (error: any) {
            setStatus('error');
            setStatusMessage('เชื่อมต่อไม่สำเร็จ');
            setStatusDetail(error.message || 'ไม่สามารถติดต่อ Google Apps Script ได้');
        }
        setLastChecked(new Date().toLocaleString('th-TH'));
    };


    const handleRepairDatabase = async () => {
        if (!confirm('🛠️ ยืนยัน: ต้องการสั่ง "ซ่อมแซมโครงสร้างและข้อมูล"?\n\nระบบจะทำการ:\n1. ตรวจสอบความสมบูรณ์ของคอลัมน์\n2. คำนวณยอดสต๊อกคงเหลือใหม่ทั้งหมดจากประวัติการรับเข้า/จ่ายออก\n\n(ข้อมูลประวัติการทำงานและบัญชีจะไม่หาย)')) return;
        setStatus('checking');
        setStatusMessage('กำลังซ่อมแซมและปรับปรุงฐานข้อมูล...');
        setStatusDetail('');
        try {
            const res = await fetch(getGoogleScriptUrl(), {
                method: 'POST',
                body: JSON.stringify({ action: 'REPAIR_DATABASE' })
            });
            const data = await res.json();
            if (data.success) {
                setStatus('connected');
                setStatusMessage('ซ่อมแซมและปรับปรุงสำเร็จ ✓');
                setStatusDetail(data.message);
                await syncData(); // Sync local data
                alert('สำเร็จ! โครงสร้างตารางและยอดสต๊อกถูกซ่อมแซมแล้ว');
            } else {
                setStatus('error');
                setStatusMessage('ซ่อมแซมไม่สำเร็จ');
                setStatusDetail(data.message || JSON.stringify(data));
            }
        } catch (e: any) {
            setStatus('error');
            setStatusMessage('ซ่อมแซมไม่สำเร็จ');
            setStatusDetail(e.message);
        }
        setLastChecked(new Date().toLocaleString('th-TH'));
    };

    const handleAuditDatabase = async () => {
        setIsAuditing(true);
        setStatus('checking');
        setStatusMessage('กำลังตรวจสอบความถูกต้องของข้อมูล (Audit)...');
        try {
            const res = await fetch(getGoogleScriptUrl(), {
                method: 'POST',
                body: JSON.stringify({ action: 'AUDIT_DATABASE' })
            });
            const data = await res.json();
            if (data.success) {
                setAuditResults(data.issues);
                setStatus('connected');
                setStatusMessage('ตรวจสอบข้อมูลสำเร็จ ✓');
                setStatusDetail(`พบความไม่สอดคล้องของข้อมูล ${data.count} รายการ`);
            }
        } catch (e: any) {
            alert('เกิดข้อผิดพลาดในการ Audit: ' + e.message);
            setStatus('error');
        } finally {
            setIsAuditing(false);
        }
    };

    const handleResetAllData = async () => {
        if (!confirm('🚨 คำเตือนสูงสุด: คุณแน่ใจหรือไม่ว่าต้องการ "รีเซ็ตระบบทั้งหมด"?\n\nรายการที่จะถูกลบถาวร:\n- ประวัติรับเข้า/จ่ายออก ทั้งหมด\n- บันทึกรายรับ/รายจ่าย ทั้งหมด\n- สถิติพนักงาน ทั้งหมด\n- ยอดสต๊อกคงเหลือจะถูกเซ็ตเป็น 0\n\n(รายชื่อสินค้าและรายชื่อพนักงานหลักจะยังคงอยู่)')) return;
        
        const verification = prompt('กรุณาพิมพ์คำว่า "RESET" เพื่อยืนยันการลบข้อมูลถาวร');
        if (verification !== 'RESET') {
            alert('ยกเลิกการรีเซ็ต');
            return;
        }

        setStatus('checking');
        setStatusMessage('กำลังรีเซ็ตข้อมูลทั้งหมด...');
        try {
            const res = await fetch(getGoogleScriptUrl(), {
                method: 'POST',
                body: JSON.stringify({ action: 'RESET_DATABASE' })
            });
            const data = await res.json();
            if (data.success) {
                resetLocalData(); // Clear state + localStorage
                setStatus('connected');
                setStatusMessage('รีเซ็ตระบบสำเร็จ ✓');
                setStatusDetail(data.message);
                alert('ระบบถูกรีเซ็ตเป็นค่าเริ่มต้นเรียบร้อยแล้ว');
                window.location.reload(); // Refresh to clean everything
            }
        } catch (e: any) {
            setStatus('error');
            setStatusMessage('รีเซ็ตไม่สำเร็จ');
            setStatusDetail(e.message);
        }
    };

    const handleResetForNewCustomer = async () => {
        if (!confirm('🧹 คำเตือนสูงสุด: คุณต้องการทำการ "รีเซ็ตข้อมูลสำหรับลูกค้าใหม่"?\n\nการดำเนินการนี้จะลบข้อมูลต่อไปนี้โดยถาวร:\n- ประวัติสินค้าเข้า/ออก และ รายรับ/รายจ่าย ทั้งหมด\n- ข้อมูลสต๊อกสินค้าทั้งหมด (ลบรายการสินค้า)\n- รายชื่อพนักงาน และ รายละเอียดพนักงานทั้งหมด\n- สถิติการทำงาน\n- ข้อมูลขนส่ง ทะเบียนรถ โควต้า และสาเหตุตัดคุณภาพ ทั้งหมด\n- ข้อมูลในถังขยะ และร่างบันทึกทั้งหมด\n- รีเซ็ตค่าโลโก้และการตั้งค่าต่างๆ ในตาราง Setup\n\n(หากต้องการเก็บข้อมูลเดิม กรุณาสำเนา Google Sheet ไว้ก่อนเสมอ!)')) return;
        
        const verification = prompt('กรุณาพิมพ์คำว่า "NEW_CUSTOMER" เพื่อยืนยันการล้างข้อมูลทั้งหมดสำหรับลูกค้าใหม่');
        if (verification !== 'NEW_CUSTOMER') {
            alert('ยกเลิกการรีเซ็ต');
            return;
        }

        setStatus('checking');
        setStatusMessage('กำลังรีเซ็ตโครงสร้างฐานข้อมูลและล้างข้อมูลสำหรับลูกค้าใหม่...');
        setStatusDetail('');
        try {
            const res = await fetch(getGoogleScriptUrl(), {
                method: 'POST',
                body: JSON.stringify({ action: 'RESET_TO_EMPTY_DATABASE' })
            });
            const data = await res.json();
            if (data.success) {
                resetLocalData(); // Clear state + localStorage
                setStatus('connected');
                setStatusMessage('รีเซ็ตระบบสำหรับลูกค้าใหม่สำเร็จ ✓');
                setStatusDetail(data.message);
                alert('ระบบถูกรีเซ็ตสำหรับลูกค้าใหม่เรียบร้อยแล้ว ทุกอย่างว่างเปล่าพร้อมใช้งาน');
                window.location.reload(); // Refresh to clean everything
            } else {
                setStatus('error');
                setStatusMessage('รีเซ็ตไม่สำเร็จ');
                setStatusDetail(data.message || JSON.stringify(data));
            }
        } catch (e: any) {
            setStatus('error');
            setStatusMessage('รีเซ็ตไม่สำเร็จ');
            setStatusDetail(e.message);
        }
    };

    const handleSaveConfig = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSavingConfig(true);
        try {
            await updateSetupConfig({
                companyName,
                logoTextMain,
                logoTextSub1,
                logoTextSub2,
                logoIcon
            });
            setShowConfigSuccess(true);
            setTimeout(() => setShowConfigSuccess(false), 3000);
        } catch (err) {
            alert('เกิดข้อผิดพลาดในการบันทึกข้อมูลบริษัท');
        } finally {
            setIsSavingConfig(false);
        }
    };

    const handleClearLocalStorage = () => {
        if (!confirm('⚠️ ยืนยัน: ล้างข้อมูลชั่วคราวใน Browser?\n\n(เพื่อแก้ไขปัญหาการแสดงผลผิดพลาด โดยข้อมูลใน Google Sheet จะไม่หาย)')) return;
        resetLocalData();
        alert('ล้างข้อมูล Browser สำเร็จ! ระบบจะโหลดข้อมูลใหม่จาก Google Sheet');
        window.location.reload();
    };

    const savedUseDefault = localStorage.getItem('stockApp_useDefaultUrl') === 'true';
    const isUrlChanged = (useDefault !== savedUseDefault) || (!useDefault && url.trim() !== savedUrl);
    const btnStyle = { padding: '0.75rem 1.5rem', display: 'flex' as const, alignItems: 'center' as const, gap: '0.5rem', background: 'var(--btn-alt-bg)', color: 'var(--text-main)', border: '1px solid var(--glass-border)', cursor: status === 'checking' ? 'wait' as const : 'pointer' as const, borderRadius: '12px', fontSize: '0.95rem' };

    if (!isAuthorized) {
        return (
            <div className="animate-fade-in" style={{ 
                height: 'calc(100vh - 200px)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center' 
            }}>
                <div className="glass glass-panel" style={{ 
                    padding: '2.5rem', 
                    maxWidth: '400px', 
                    width: '100%', 
                    textAlign: 'center',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.3)'
                }}>
                    <div style={{ 
                        width: '64px', 
                        height: '64px', 
                        background: 'rgba(99, 102, 241, 0.1)', 
                        borderRadius: '20px', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        margin: '0 auto 1.5rem',
                        color: 'var(--primary)'
                    }}>
                        <SettingsIcon size={32} />
                    </div>
                    <h2 style={{ marginBottom: '0.5rem' }}>เข้าถึงการตั้งค่า</h2>
                    <p style={{ marginBottom: '2rem', fontSize: '0.9rem' }}>กรุณาระบุรหัสผ่านเพื่อจัดการระบบ</p>
                    
                    <form onSubmit={handlePasswordSubmit}>
                        <div style={{ marginBottom: '1.5rem' }}>
                            <input 
                                type="password" 
                                className="input-field" 
                                value={passwordInput}
                                onChange={(e) => {
                                    setPasswordInput(e.target.value);
                                    if (passwordError) setPasswordError(false);
                                }}
                                placeholder="ระบุรหัสผ่าน"
                                autoFocus
                                style={{ 
                                    textAlign: 'center', 
                                    fontSize: '1.3rem', 
                                    letterSpacing: passwordInput ? '0.5rem' : 'normal',
                                    border: passwordError ? '1px solid var(--danger)' : undefined,
                                    width: '100%',
                                    maxWidth: '280px',
                                    margin: '0 auto'
                                }}
                            />
                            {passwordError && (
                                <p style={{ color: 'var(--danger)', fontSize: '0.8rem', marginTop: '0.5rem' }}>
                                    รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่
                                </p>
                            )}
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                            ยืนยัน
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="animate-slide-in">
            <header className="page-header">
                <div>
                    <h2><SettingsIcon size={24} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }} />ตั้งค่าระบบ</h2>
                    <p>ตั้งค่าการเชื่อมต่อ Google Sheet Database และจัดการข้อมูลในระบบ</p>
                </div>
            </header>

            {/* Database Connection */}
            <div className="glass glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    <Database size={22} color="var(--primary)" />
                    <h3 style={{ margin: 0, fontSize: '1.2rem' }}>การเชื่อมต่อฐานข้อมูล (Google Sheet)</h3>
                </div>

                <div style={{ padding: '1rem', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '12px', border: '1px solid rgba(99, 102, 241, 0.3)', marginBottom: '1.5rem' }}>
                    <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary)', fontSize: '0.95rem' }}>🔗 URL ที่ใช้งานปัจจุบัน:</h4>
                    <div style={{ fontFamily: 'monospace', fontSize: '0.85rem', color: 'var(--text-main)', wordBreak: 'break-all', userSelect: 'all' }}>
                        {savedUrl || DEFAULT_URL}
                    </div>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                            <input 
                                type="radio" 
                                name="urlSource" 
                                checked={useDefault} 
                                onChange={() => {
                                    setUseDefault(true);
                                    setUrl(DEFAULT_URL);
                                }} 
                                style={{ accentColor: 'var(--primary-color)' }}
                            />
                            <span>ใช้ URL เริ่มต้น (ฝังมากับระบบ)</span>
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                            <input 
                                type="radio" 
                                name="urlSource" 
                                checked={!useDefault} 
                                onChange={() => {
                                    setUseDefault(false);
                                    setUrl(savedUseDefault ? '' : savedUrl);
                                }} 
                                style={{ accentColor: 'var(--primary-color)' }}
                            />
                            <span>กำหนด URL เอง</span>
                        </label>
                    </div>

                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'stretch', opacity: useDefault ? 0.7 : 1 }}>
                        <input 
                            type="url" 
                            className="input-field" 
                            value={useDefault ? DEFAULT_URL : url} 
                            onChange={e => !useDefault && setUrl(e.target.value)} 
                            placeholder="https://script.google.com/macros/s/XXXXX/exec" 
                            style={{ flex: 1, fontFamily: 'monospace', fontSize: '0.85rem' }} 
                            disabled={useDefault}
                        />
                        <button className="btn btn-primary" onClick={handleSave} disabled={!isUrlChanged} style={{ padding: '0.5rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', whiteSpace: 'nowrap' }}>
                            <Save size={16} /> บันทึก
                        </button>
                    </div>
                    {showSaveSuccess && (
                        <div style={{ marginTop: '0.5rem', color: 'var(--success)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <CheckCircle size={14} /> บันทึก URL สำเร็จ!
                        </div>
                    )}
                    <p style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        * เลือก "ใช้ URL เริ่มต้น" หากต้องการใช้ Script ที่มากับระบบ หรือเลือก "กำหนด URL เอง" แล้วกรอก URL ที่ได้จากการ Deploy Google Apps Script เข้าไป
                    </p>
                </div>

                {/* Update Available Banner */}
                {(latestApiUrl && latestApiUrl !== url && latestApiUrl.trim() !== '') ? (
                    <div style={{
                        padding: '1rem',
                        background: 'rgba(234, 88, 12, 0.1)',
                        border: '1px solid #ea580c',
                        borderRadius: '12px',
                        marginBottom: '1.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '1rem'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <AlertTriangle size={24} color="#ea580c" />
                            <div>
                                <h4 style={{ margin: 0, color: '#ea580c', fontSize: '1rem' }}>มีอัปเดตเวอร์ชันฐานข้อมูลใหม่!</h4>
                                <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                    พบการอัปเดต Google Apps Script URL ล่าสุดจากระบบ (หากมีคนปรับปรุงสคริปต์ใหม่)
                                </p>
                            </div>
                        </div>
                        <button 
                            className="btn"
                            onClick={() => {
                                setGoogleScriptUrl(latestApiUrl);
                                setUrl(latestApiUrl);
                                setSavedUrl(latestApiUrl);
                                setUseDefault(false);
                                localStorage.setItem('stockApp_useDefaultUrl', 'false');
                                setShowSaveSuccess(true);
                                setTimeout(() => setShowSaveSuccess(false), 3000);
                                window.location.reload();
                            }}
                            style={{ background: 'linear-gradient(135deg, #f59e0b, #ea580c)', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
                        >
                            อัปเดต URL ทันที
                        </button>
                    </div>
                ) : (latestApiUrl && latestApiUrl === url) ? (
                    <div style={{
                        padding: '1rem',
                        background: 'rgba(16, 185, 129, 0.1)',
                        border: '1px solid var(--success)',
                        borderRadius: '12px',
                        marginBottom: '1.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem'
                    }}>
                        <CheckCircle size={24} color="var(--success)" />
                        <div>
                            <h4 style={{ margin: 0, color: 'var(--success)', fontSize: '1rem' }}>เวอร์ชันฐานข้อมูลล่าสุดแล้ว</h4>
                            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                URL ที่คุณกำลังใช้งานตรงกับฐานข้อมูลหลักใน Google Sheet แล้ว
                            </p>
                        </div>
                    </div>
                ) : null}

                {/* Status Card */}
                {status !== 'idle' && (
                    <div style={{
                        padding: '1.25rem 1.5rem', borderRadius: '16px', marginBottom: '1.5rem',
                        border: `2px solid ${status === 'connected' ? 'var(--success)' : status === 'error' ? 'var(--danger)' : 'var(--glass-border)'}`,
                        background: status === 'connected' ? 'rgba(16, 185, 129, 0.08)' : status === 'error' ? 'rgba(239, 68, 68, 0.08)' : 'rgba(99, 102, 241, 0.08)',
                        transition: 'all 0.3s ease'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                            {status === 'checking' && <Loader size={22} color="var(--primary)" className="spin" />}
                            {status === 'connected' && <Wifi size={22} color="var(--success)" />}
                            {status === 'error' && <WifiOff size={22} color="var(--danger)" />}
                            <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: status === 'connected' ? 'var(--success)' : status === 'error' ? 'var(--danger)' : 'var(--primary)' }}>
                                {statusMessage}
                            </span>
                        </div>
                        {statusDetail && <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: '1.5' }}>{statusDetail}</p>}
                        {lastChecked && <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>ตรวจสอบเมื่อ: {lastChecked}</p>}
                    </div>
                )}

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <button className="btn" onClick={handleCheckConnection} disabled={status === 'checking'} style={btnStyle}>
                        {status === 'checking' ? <Loader size={18} className="spin" /> : <RefreshCw size={18} />}
                        เช็คสถานะการเชื่อมต่อ
                    </button>
                    {savedUrl && (
                        <a href={savedUrl} target="_blank" rel="noopener noreferrer" className="btn" style={{ ...btnStyle, textDecoration: 'none', cursor: 'pointer' }}>
                            <ExternalLink size={18} /> เปิด API ในแท็บใหม่
                        </a>
                    )}
                    <a
                        href={GOOGLE_SHEET_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn"
                        style={{ ...btnStyle, background: 'rgba(16,185,129,0.12)', color: 'var(--success)', border: '1px solid var(--success)', textDecoration: 'none', cursor: 'pointer' }}
                    >
                        <FileSpreadsheet size={18} /> เปิด Google Sheet
                    </a>
                </div>
            </div>

                </div>
            </div>

            {/* Company Info & Logo Settings */}
            <div className="glass glass-panel animate-fade-in" style={{ padding: '2rem', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    <Store size={22} color="var(--primary)" />
                    <h3 style={{ margin: 0, fontSize: '1.2rem' }}>ข้อมูลบริษัทและออกแบบโลโก้ (Company Info & Logo Design)</h3>
                </div>

                <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap-reverse', alignItems: 'stretch' }}>
                    {/* Form Controls */}
                    <form onSubmit={handleSaveConfig} style={{ flex: 2, minWidth: '320px', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                            <label style={{ fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
                                ชื่อบริษัทเต็ม (Company Name / Subtext)
                            </label>
                            <input 
                                type="text" 
                                className="input-field"
                                value={companyName}
                                onChange={e => setCompanyName(e.target.value)}
                                placeholder="เช่น หจก.นางค้ำ นางคูณ"
                                required
                            />
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                * จะแสดงในรูปแบบตัวย่อใต้โลโก้ หรือกรณีที่ไม่ตั้งค่าตัวอักษรโลโก้หลัก จะใช้ชื่อนี้แสดงเป็นโลโก้เดี่ยวๆ
                            </span>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '1rem' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                <label style={{ fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
                                    ตัวอักษรหลัก (Main Logo Text)
                                </label>
                                <input 
                                    type="text" 
                                    className="input-field"
                                    value={logoTextMain}
                                    onChange={e => setLogoTextMain(e.target.value.toUpperCase())}
                                    placeholder="เช่น NANG"
                                    maxLength={10}
                                />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                <label style={{ fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
                                    ตัวอักษรย่อย 1 (Logo Sub 1)
                                </label>
                                <input 
                                    type="text" 
                                    className="input-field"
                                    value={logoTextSub1}
                                    onChange={e => setLogoTextSub1(e.target.value.toUpperCase())}
                                    placeholder="เช่น KUM"
                                    maxLength={6}
                                />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                <label style={{ fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
                                    ตัวอักษรย่อย 2 (Logo Sub 2)
                                </label>
                                <input 
                                    type="text" 
                                    className="input-field"
                                    value={logoTextSub2}
                                    onChange={e => setLogoTextSub2(e.target.value.toUpperCase())}
                                    placeholder="เช่น KOON"
                                    maxLength={6}
                                />
                            </div>
                        </div>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--text-main)', marginBottom: '0.2rem' }}>
                                เลือกไอคอนแบรนด์ (Logo Icon)
                            </label>
                            
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '0.5rem' }}>
                                {AVAILABLE_ICONS.map(item => {
                                    const IconComp = item.icon;
                                    const isSelected = logoIcon === item.key;
                                    return (
                                        <button
                                            key={item.key}
                                            type="button"
                                            onClick={() => setLogoIcon(item.key)}
                                            style={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                alignItems: 'center',
                                                gap: '0.4rem',
                                                padding: '0.75rem 0.5rem',
                                                background: isSelected ? 'rgba(99, 102, 241, 0.12)' : 'var(--btn-alt-bg)',
                                                border: isSelected ? '2px solid var(--primary)' : '1px solid var(--glass-border)',
                                                borderRadius: '12px',
                                                cursor: 'pointer',
                                                color: isSelected ? 'var(--text-main)' : 'var(--text-muted)',
                                                transition: 'all 0.2s ease',
                                            }}
                                        >
                                            <IconComp size={20} color={isSelected ? 'var(--primary)' : 'var(--text-muted)'} />
                                            <span style={{ fontSize: '0.7rem', fontWeight: isSelected ? 'bold' : 'normal', whiteSpace: 'nowrap' }}>{item.label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                            <button 
                                type="submit" 
                                className="btn btn-primary" 
                                disabled={isSavingConfig}
                                style={{ padding: '0.65rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                            >
                                {isSavingConfig ? <Loader size={16} className="spin" /> : <Save size={16} />}
                                บันทึกข้อมูลบริษัท
                            </button>
                            
                            {showConfigSuccess && (
                                <span style={{ color: 'var(--success)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                    <CheckCircle size={16} /> บันทึกการออกแบบสำเร็จ!
                                </span>
                            )}
                        </div>
                    </form>

                    {/* Live Preview Card */}
                    <div style={{
                        flex: 1,
                        minWidth: '280px',
                        background: 'rgba(0,0,0,0.15)',
                        border: '1px solid var(--glass-border)',
                        borderRadius: '16px',
                        padding: '1.5rem',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        gap: '1rem',
                        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.1)'
                    }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '-0.25rem' }}>
                            🔍 ตัวอย่างการแสดงผลจริง (Live Preview)
                        </div>
                        
                        {/* Desktop Preview */}
                        <div style={{ background: '#111827', borderRadius: '12px', padding: '1rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>หน้าจอคอมพิวเตอร์ (Sidebar)</div>
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', padding: '0.5rem' }}>
                                {(() => {
                                    const PreviewIcon = (AVAILABLE_ICONS.find(i => i.key === logoIcon)?.icon) || Package;
                                    return <PreviewIcon size={32} color="#6366f1" style={{ marginTop: '2px' }} />;
                                })()}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
                                    {logoTextMain ? (
                                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px' }}>
                                            <span style={{ fontSize: '1.5rem', fontWeight: '950', color: 'white', lineHeight: '0.9', letterSpacing: '-0.04em' }}>
                                                {logoTextMain}
                                            </span>
                                            {(logoTextSub1 || logoTextSub2) && (
                                                <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.0', paddingBottom: '2px' }}>
                                                    {logoTextSub1 && <span style={{ fontSize: '0.65rem', fontWeight: '900', color: '#a5b4fc' }}>{logoTextSub1}</span>}
                                                    {logoTextSub2 && <span style={{ fontSize: '0.65rem', fontWeight: '900', color: '#818cf8' }}>{logoTextSub2}</span>}
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <span style={{ fontSize: '1.1rem', fontWeight: '950', color: 'white', lineHeight: '1.1' }}>
                                            {companyName || 'Stock Management'}
                                        </span>
                                    )}
                                    {logoTextMain && companyName && (
                                        <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.5)', marginTop: '1px' }}>
                                            {companyName}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Mobile Preview */}
                        <div style={{ background: '#111827', borderRadius: '12px', padding: '1rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>หน้าจอมือถือ (Header Bar)</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '0.4rem' }}>
                                {(() => {
                                    const PreviewIcon = (AVAILABLE_ICONS.find(i => i.key === logoIcon)?.icon) || Package;
                                    return <PreviewIcon size={24} color="#6366f1" />;
                                })()}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                                    {logoTextMain ? (
                                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '3px' }}>
                                            <span style={{ fontSize: '1rem', fontWeight: '900', color: 'white', lineHeight: '1', letterSpacing: '-0.02em' }}>
                                                {logoTextMain}
                                            </span>
                                            {(logoTextSub1 || logoTextSub2) && (
                                                <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.0', paddingBottom: '1px' }}>
                                                    {logoTextSub1 && <span style={{ fontSize: '0.5rem', fontWeight: '800', color: '#a5b4fc' }}>{logoTextSub1}</span>}
                                                    {logoTextSub2 && <span style={{ fontSize: '0.5rem', fontWeight: '800', color: '#818cf8' }}>{logoTextSub2}</span>}
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <span style={{ fontSize: '0.85rem', fontWeight: '900', color: 'white' }}>
                                            {companyName || 'Stock Management'}
                                        </span>
                                    )}
                                    {logoTextMain && companyName && (
                                        <span style={{ fontSize: '0.5rem', color: 'rgba(255,255,255,0.6)', marginTop: '-1px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '150px' }}>
                                            {companyName}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Advanced Management */}
            <div className="glass glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    <ShieldCheck size={22} color="var(--primary)" />
                    <h3 style={{ margin: 0, fontSize: '1.2rem' }}>เครื่องมือดูแลฐานข้อมูล (Maintenance Tools)</h3>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                    <button className="btn" onClick={handleRepairDatabase} disabled={status === 'checking'} style={{ ...btnStyle, background: 'rgba(99, 102, 241, 0.12)', color: 'var(--primary)', border: '1px solid var(--primary)' }}>
                        <RefreshCw size={18} className={status === 'checking' ? 'spin' : ''} /> ตรวจสอบ/ซ่อมแซมโครงสร้างและข้อมูล (Repair)
                    </button>
                    <button className="btn" onClick={handleAuditDatabase} disabled={isAuditing} style={{ ...btnStyle, background: 'rgba(16, 185, 129, 0.12)', color: 'var(--success)', border: '1px solid var(--success)' }}>
                        <ShieldCheck size={18} /> ตรวจสอบความสอดคล้อง (Audit Data)
                    </button>
                    <button className="btn" onClick={handleClearLocalStorage} style={{ ...btnStyle, background: 'rgba(245, 158, 11, 0.12)', color: '#f59e0b', border: '1px solid #f59e0b' }}>
                        <RefreshCw size={18} /> ล้างข้อมูล Browser (Fix Display)
                    </button>
                    <button className="btn" onClick={handleResetAllData} style={{ ...btnStyle, background: 'rgba(239, 68, 68, 0.12)', color: 'var(--danger)', border: '1px solid var(--danger)' }}>
                        <AlertTriangle size={18} /> รีเซ็ตระบบเริ่มต้น (Factory Reset)
                    </button>
                    <button className="btn" onClick={handleResetForNewCustomer} style={{ ...btnStyle, background: 'rgba(239, 68, 68, 0.2)', color: 'var(--danger)', border: '1px solid var(--danger)', fontWeight: 'bold' }}>
                        <Trash2 size={18} /> 🧹 รีเซ็ตข้อมูลทั้งหมดสำหรับลูกค้าใหม่ (New Customer Reset)
                    </button>
                </div>
                
                <div className="glass" style={{ padding: '1.25rem', borderRadius: '12px', background: 'rgba(255,255,255,0.03)' }}>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0 0 0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Info size={16} /> <strong>คำแนะนำการใช้งาน:</strong>
                    </p>
                    <ul style={{ fontSize: '0.8rem', color: 'var(--text-muted)', paddingLeft: '1.2rem', margin: 0 }}>
                        <li style={{ marginBottom: '0.4rem' }}><strong>Repair:</strong> ใช้เมื่อตัวเลขคงเหลือไม่ตรงกับประวัติ หรือเพิ่มคอลัมน์ใหม่ใน Google Sheet (ไม่ลบข้อมูลเดิม)</li>
                        <li style={{ marginBottom: '0.4rem' }}><strong>Audit:</strong> ตรวจสอบว่า รายการรับเข้า/จ่ายออก มีบันทึกบัญชี (Transaction) ครบถ้วนหรือไม่</li>
                        <li style={{ marginBottom: '0.4rem' }}><strong>Fix Display:</strong> ลบ Cache ในเครื่องเพื่อให้โหลดข้อมูลล่าสุดจาก Google Sheet (ข้อมูลไม่หาย)</li>
                        <li style={{ marginBottom: '0.4rem' }}><strong>Factory Reset:</strong> <span style={{ color: 'var(--danger)' }}>ล้างข้อมูลธุรกรรมและประวัติทั้งหมดให้เป็น 0 (ยกเว้นรายชื่อสินค้าและพนักงาน)</span></li>
                        <li><strong>New Customer Reset:</strong> <span style={{ color: 'var(--danger)' }}>ล้างและรีเซ็ตทุกตารางรวมถึงสินค้า พนักงาน การตั้งค่าแบรนด์ และประวัติธุรกรรมให้ว่างเปล่า พร้อมสำหรับเริ่มต้นลูกค้าใหม่</span></li>
                    </ul>
                </div>
            </div>

            {/* Audit Results Modal */}
            {auditResults !== null && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 1000, padding: '2rem', backdropFilter: 'blur(8px)'
                }}>
                    <div className="glass glass-panel animate-zoom-in" style={{ width: '100%', maxWidth: '850px', maxHeight: '85vh', display: 'flex', flexDirection: 'column', border: '1px solid var(--glass-border)', boxShadow: '0 25px 50px rgba(0,0,0,0.5)' }}>
                        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <ShieldCheck size={24} color="var(--success)" />
                                <h3 style={{ margin: 0 }}>รายงานการตรวจสอบข้อมูล (Audit Report)</h3>
                            </div>
                            <button onClick={() => setAuditResults(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                                <X size={24} />
                            </button>
                        </div>
                        
                        <div style={{ padding: '1.5rem', overflowY: 'auto', flex: 1 }}>
                            {auditResults.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '3rem' }}>
                                    <div style={{ width: '80px', height: '80px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                                        <CheckCircle size={48} color="var(--success)" />
                                    </div>
                                    <h4 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>ยอดเยี่ยม! ข้อมูลทั้งหมดสอดคล้องกัน</h4>
                                    <p style={{ color: 'var(--text-muted)' }}>ไม่พบข้อผิดพลาดในระบบบัญชีและยอดสต๊อกคงเหลือ</p>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    <div style={{ padding: '0.75rem 1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '10px', color: 'var(--danger)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <AlertTriangle size={18} /> พบจุดที่ข้อมูลไม่สมเหตุสมผล {auditResults.length} รายการ
                                    </div>
                                    {auditResults.map((issue, idx) => (
                                        <div key={idx} style={{ 
                                            padding: '1.25rem', background: 'rgba(239, 68, 68, 0.03)', 
                                            border: '1px solid rgba(239, 68, 68, 0.15)', borderRadius: '12px',
                                            display: 'flex', gap: '1rem'
                                        }}>
                                            <div style={{ color: 'var(--danger)', marginTop: '2px' }}><AlertTriangle size={20} /></div>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontWeight: 'bold', fontSize: '1.05rem', marginBottom: '0.35rem', color: 'var(--text-main)' }}>
                                                    {issue.type === 'STOCK_MISMATCH' ? `สต๊อกไม่ตรง: ${issue.item}` : 
                                                     issue.type === 'LINK_MISSING' ? `ขาดบันทึกบัญชี: ${issue.location}` : 
                                                     `พบข้อมูลค้าง: ${issue.location}`}
                                                </div>
                                                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.8rem', lineHeight: '1.5' }}>{issue.message}</p>
                                                
                                                {issue.data && (
                                                    <div style={{ fontSize: '0.8rem', background: 'rgba(0,0,0,0.3)', padding: '0.75rem', borderRadius: '8px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                                                        <div style={{ marginBottom: '0.2rem' }}><strong>ID:</strong> {issue.id}</div>
                                                        <div><strong>รายละเอียด:</strong> {issue.data['ชื่อสินค้า'] || issue.data['รายละเอียด/ร้านค้า'] || '-'}</div>
                                                    </div>
                                                )}
                                                
                                                <div style={{ marginTop: '1rem', padding: '0.6rem 0.8rem', background: 'rgba(99, 102, 241, 0.08)', borderRadius: '8px', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    <Info size={14} color="var(--primary)" />
                                                    <span style={{ fontSize: '0.85rem', color: 'var(--primary)' }}>
                                                        <strong>แนะนำ:</strong> {issue.type === 'STOCK_MISMATCH' ? 'กดปุ่ม Repair ด้านล่างเพื่อปรับยอดให้ตรงกับประวัติ' : 'ตรวจสอบรายการเพื่อลบออก หรือเพิ่มรายการบัญชีให้สัมพันธ์กัน'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        
                        <div style={{ padding: '1.5rem', borderTop: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                            <button className="btn btn-secondary" onClick={() => setAuditResults(null)}>ปิดหน้าต่าง</button>
                            {auditResults.length > 0 && auditResults.some(i => i.type === 'STOCK_MISMATCH') && (
                                <button className="btn btn-primary" onClick={() => { setAuditResults(null); handleRepairDatabase(); }}>
                                    ซ่อมแซมยอดสต๊อกทันที (Repair)
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Info Section */}
            <div className="glass glass-panel" style={{ padding: '2rem' }}>
                <h3 style={{ margin: '0 0 1.25rem 0', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Info size={20} color="var(--primary)" /> ขั้นตอนการอัปเดตระบบ Apps Script
                </h3>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.8' }}>
                    <ol style={{ paddingLeft: '1.25rem', margin: 0 }}>
                        <li style={{ marginBottom: '0.5rem' }}>เปิด <strong>Google Sheet</strong> → ส่วนขยาย (Extensions) → <strong>Apps Script</strong></li>
                        <li style={{ marginBottom: '0.5rem' }}>คัดลอกโค้ดจากไฟล์ <code>Code.gs</code> หรือ <code>Code.js</code> ตัวล่าสุดไปวางทับตัวเดิม</li>
                        <li style={{ marginBottom: '0.5rem' }}>กดปุ่มบันทึก (Save)</li>
                        <li style={{ marginBottom: '0.5rem' }}>กดปุ่ม <strong>"ทำให้ใช้งานได้" (Deploy)</strong> → เลือก <strong>"จัดการการนำไปใช้งาน" (Manage deployments)</strong></li>
                        <li style={{ marginBottom: '0.5rem' }}>กดที่ไอคอน "ดินสอ" เพื่อแก้ไข → เลือกเวอร์ชันเป็น <strong>"เวอร์ชันใหม่" (New version)</strong></li>
                        <li>กด <strong>Deploy</strong> อีกครั้งเพื่อให้มีผลบังคับใช้ (ไม่ต้องเปลี่ยน URL ในหน้านี้)</li>
                    </ol>
                </div>
            </div>
        </div>
    );
}
