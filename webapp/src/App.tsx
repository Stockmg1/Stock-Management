import { useState } from 'react';
import { 
  LayoutDashboard, Package, DollarSign, Users, Trash2, Menu, X, Settings as SettingsIcon,
  Sun, Moon, Store, Truck, Factory, Layers, Boxes, Shield, HardHat, Trees, Activity, TrendingUp
} from 'lucide-react';
import Dashboard from './pages/Dashboard';
import StockIn from './pages/StockIn';
import StockOut from './pages/StockOut';
import Income from './pages/Income';
import Expense from './pages/Expense';
import EmployeeReport from './pages/EmployeeReport';
import MasterProducts from './pages/MasterProducts';
import MasterEmployees from './pages/MasterEmployees';
import MasterTransport from './pages/MasterTransport';
import RecycleBin from './pages/RecycleBin';
import Settings from './pages/Settings';
import { useAppContext } from './context/AppContext';
import { getGoogleScriptUrl, setGoogleScriptUrl } from './config/api';

const ICON_MAP: Record<string, React.ComponentType<any>> = {
  Package,
  Store,
  Truck,
  Factory,
  Layers,
  Boxes,
  Shield,
  HardHat,
  Trees,
  Activity,
  TrendingUp
};

function App() {
  const { themeColor, setThemeColor, colorMode, setColorMode, latestApiUrl, setupConfig } = useAppContext();
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem('stockApp_activeTab') || 'dashboard';
  });
  
  const LogoIcon = ICON_MAP[setupConfig.logoIcon || 'Package'] || Package;
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const currentApiUrl = getGoogleScriptUrl();
  const isUrlOutdated = latestApiUrl && currentApiUrl !== latestApiUrl && latestApiUrl.trim() !== "";

  const handleUpdateDatabaseVersion = () => {
    if (latestApiUrl) {
      setGoogleScriptUrl(latestApiUrl);
      localStorage.setItem('stockApp_useDefaultUrl', 'false');
      window.location.reload();
    }
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    localStorage.setItem('stockApp_activeTab', tab);
    setIsMobileMenuOpen(false);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'products': return <MasterProducts />;
      case 'stockIn': return <StockIn />;
      case 'stockOut': return <StockOut />;
      case 'income': return <Income />;
      case 'expense': return <Expense />;
      case 'employeesList': return <MasterEmployees />;
      case 'transport': return <MasterTransport />;
      case 'employees': return <EmployeeReport />;
      case 'recycleBin': return <RecycleBin />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="app-container">
      {/* Mobile Header */}
      <div className="mobile-header">
        <div className="mobile-logo" style={{ gap: '0.5rem' }}>
          <LogoIcon size={32} color="#6366f1" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
            {setupConfig.logoTextMain ? (
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px' }}>
                <span style={{ fontSize: '1.3rem', fontWeight: '900', lineHeight: '1', color: 'white', letterSpacing: '-0.03em' }}>
                  {setupConfig.logoTextMain}
                </span>
                {(setupConfig.logoTextSub1 || setupConfig.logoTextSub2) && (
                  <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.0', paddingBottom: '2px' }}>
                    {setupConfig.logoTextSub1 && <span style={{ fontSize: '0.6rem', fontWeight: '800', color: '#a5b4fc' }}>{setupConfig.logoTextSub1}</span>}
                    {setupConfig.logoTextSub2 && <span style={{ fontSize: '0.6rem', fontWeight: '800', color: '#818cf8' }}>{setupConfig.logoTextSub2}</span>}
                  </div>
                )}
              </div>
            ) : (
              <span style={{ fontSize: '1.1rem', fontWeight: '900', color: 'white' }}>
                {setupConfig.companyName || 'Stock Management'}
              </span>
            )}
            {setupConfig.logoTextMain && setupConfig.companyName && (
              <span style={{ fontSize: '0.5rem', opacity: 0.8, color: 'white', marginTop: '-2px', whiteSpace: 'nowrap' }}>
                {setupConfig.companyName}
              </span>
            )}
          </div>
        </div>
        <button className="menu-toggle-btn" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Overlay */}
      <div
        className={`sidebar-overlay ${isMobileMenuOpen ? 'mobile-open' : ''}`}
        onClick={() => setIsMobileMenuOpen(false)}
      ></div>

      {/* Sidebar Sidebar */}
      <aside className={`sidebar ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-logo" style={{ marginBottom: '3rem', alignItems: 'flex-start' }}>
          <LogoIcon size={42} color="#6366f1" style={{ marginTop: '4px' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {setupConfig.logoTextMain ? (
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px' }}>
                <span style={{ 
                  fontSize: '2.1rem', 
                  fontWeight: '950',
                  lineHeight: '0.9',
                  background: 'linear-gradient(135deg, #fff, #c7d2fe)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  letterSpacing: '-0.06em'
                }}>
                  {setupConfig.logoTextMain}
                </span>
                {(setupConfig.logoTextSub1 || setupConfig.logoTextSub2) && (
                  <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.0', paddingBottom: '3px' }}>
                    {setupConfig.logoTextSub1 && (
                      <span style={{ 
                        fontSize: '0.9rem', 
                        fontWeight: '900',
                        color: '#a5b4fc',
                        letterSpacing: '0.05em'
                      }}>
                        {setupConfig.logoTextSub1}
                      </span>
                    )}
                    {setupConfig.logoTextSub2 && (
                      <span style={{ 
                        fontSize: '0.9rem', 
                        fontWeight: '900',
                        color: '#818cf8',
                        letterSpacing: '0.05em'
                      }}>
                        {setupConfig.logoTextSub2}
                      </span>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <span style={{ 
                fontSize: '1.5rem', 
                fontWeight: '950',
                lineHeight: '1.1',
                background: 'linear-gradient(135deg, #fff, #c7d2fe)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                letterSpacing: '-0.03em'
              }}>
                {setupConfig.companyName || 'Stock Management'}
              </span>
            )}
            {setupConfig.logoTextMain && setupConfig.companyName && (
              <span style={{ 
                fontSize: '0.8rem', 
                fontWeight: '500',
                color: 'rgba(255,255,255,0.6)',
                marginTop: '-2px',
                letterSpacing: '0.02em'
              }}>
                {setupConfig.companyName}
              </span>
            )}
          </div>
        </div>

        {isUrlOutdated && (
          <div style={{ padding: '0 1.5rem', marginBottom: '1.5rem' }}>
            <button 
              onClick={handleUpdateDatabaseVersion}
              style={{
                width: '100%',
                padding: '0.5rem',
                background: 'linear-gradient(135deg, #f59e0b, #ea580c)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 'bold',
                cursor: 'pointer',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                boxShadow: '0 4px 6px rgba(234, 88, 12, 0.2)'
              }}
              title="เชื่อมต่อฐานข้อมูลเวอร์ชันล่าสุด"
            >
              🔄 อัปเดตฐานข้อมูล
            </button>
          </div>
        )}

        <nav className="nav-links">
          <div className="nav-group-title">เมนูหลัก</div>
          <button
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => handleTabChange('dashboard')}
            style={{ background: 'transparent', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', fontSize: '1rem' }}
          >
            <LayoutDashboard size={20} /> ภาพรวม (Dashboard)
          </button>

          <div className="nav-group-title">การจัดการ (Master Data)</div>
          <button
            className={`nav-item ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => handleTabChange('products')}
            style={{ background: 'transparent', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', fontSize: '1rem' }}
          >
            <Package size={20} /> จัดการรายการสินค้า
          </button>
          <button
            className={`nav-item ${activeTab === 'employeesList' ? 'active' : ''}`}
            onClick={() => handleTabChange('employeesList')}
            style={{ background: 'transparent', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', fontSize: '1rem' }}
          >
            <Users size={20} /> จัดการรายชื่อพนักงาน
          </button>
          <button
            className={`nav-item ${activeTab === 'transport' ? 'active' : ''}`}
            onClick={() => handleTabChange('transport')}
            style={{ background: 'transparent', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', fontSize: '1rem' }}
          >
            <Package size={20} /> จัดการข้อมูลขนส่ง
          </button>

          <div className="nav-group-title">การบันทึกข้อมูล (Transactions)</div>
          <button
            className={`nav-item ${activeTab === 'stockIn' ? 'active' : ''}`}
            onClick={() => handleTabChange('stockIn')}
            style={{ background: 'transparent', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', fontSize: '1rem' }}
          >
            <Package size={20} /> ประวัติการรับสินค้าเข้า
          </button>
          <button
            className={`nav-item ${activeTab === 'stockOut' ? 'active' : ''}`}
            onClick={() => handleTabChange('stockOut')}
            style={{ background: 'transparent', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', fontSize: '1rem' }}
          >
            <Package size={20} /> ประวัติการเบิกสินค้าออก
          </button>
          <button
            className={`nav-item ${activeTab === 'income' ? 'active' : ''}`}
            onClick={() => handleTabChange('income')}
            style={{ background: 'transparent', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', fontSize: '1rem' }}
          >
            <DollarSign size={20} /> บันทึกรายรับ
          </button>
          <button
            className={`nav-item ${activeTab === 'expense' ? 'active' : ''}`}
            onClick={() => handleTabChange('expense')}
            style={{ background: 'transparent', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', fontSize: '1rem' }}
          >
            <DollarSign size={20} /> บันทึกรายจ่าย
          </button>
          <button
            className={`nav-item ${activeTab === 'employees' ? 'active' : ''}`}
            onClick={() => handleTabChange('employees')}
            style={{ background: 'transparent', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', fontSize: '1rem' }}
          >
            <Users size={20} /> สถิติพนักงาน
          </button>

          <div className="nav-group-title">ระบบ (System)</div>
          <button
            className={`nav-item ${activeTab === 'recycleBin' ? 'active' : ''}`}
            onClick={() => handleTabChange('recycleBin')}
            style={{ background: 'transparent', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', fontSize: '1rem' }}
          >
            <Trash2 size={20} /> ถังขยะ (Recycle Bin)
          </button>
          <button
            className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => handleTabChange('settings')}
            style={{ background: 'transparent', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', fontSize: '1rem' }}
          >
            <SettingsIcon size={20} /> ตั้งค่าระบบ (Settings)
          </button>

          <div className="nav-group-title">รูปแบบการแสดงผล (Theme)</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '0 1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                className="btn"
                style={{ flex: 1, padding: '0.5rem', background: colorMode === 'light' ? 'var(--primary)' : 'var(--btn-alt-bg)', color: colorMode === 'light' ? '#fff' : 'var(--text-main)', border: colorMode === 'light' ? '1px solid var(--primary)' : '1px solid var(--glass-border)' }}
                onClick={() => setColorMode('light')}
                title="สว่าง (Light Mode)"
              >
                <Sun size={18} /> สว่าง
              </button>
              <button
                className="btn"
                style={{ flex: 1, padding: '0.5rem', background: colorMode === 'dark' ? 'var(--primary)' : 'var(--btn-alt-bg)', color: colorMode === 'dark' ? '#fff' : 'var(--text-main)', border: colorMode === 'dark' ? '1px solid var(--primary)' : '1px solid var(--glass-border)' }}
                onClick={() => setColorMode('dark')}
                title="มืด (Dark Mode)"
              >
                <Moon size={18} /> มืด
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              <button
                style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #ec4899)', border: themeColor === 'default' ? '2px solid white' : '2px solid transparent', cursor: 'pointer', transition: 'all 0.2s', boxShadow: themeColor === 'default' ? '0 0 0 2px var(--primary)' : 'none' }}
                onClick={() => setThemeColor('default')}
                title="โทนตั้งต้น (Indigo/Pink)"
              />
              <button
                style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, #3b82f6, #0ea5e9)', border: themeColor === 'blue' ? '2px solid white' : '2px solid transparent', cursor: 'pointer', transition: 'all 0.2s', boxShadow: themeColor === 'blue' ? '0 0 0 2px var(--primary)' : 'none' }}
                onClick={() => setThemeColor('blue')}
                title="โทนฟ้า (Blue)"
              />
              <button
                style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, #10b981, #84cc16)', border: themeColor === 'green' ? '2px solid white' : '2px solid transparent', cursor: 'pointer', transition: 'all 0.2s', boxShadow: themeColor === 'green' ? '0 0 0 2px var(--primary)' : 'none' }}
                onClick={() => setThemeColor('green')}
                title="โทนเขียว (Green)"
              />
              <button
                style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, #f97316, #f59e0b)', border: themeColor === 'orange' ? '2px solid white' : '2px solid transparent', cursor: 'pointer', transition: 'all 0.2s', boxShadow: themeColor === 'orange' ? '0 0 0 2px var(--primary)' : 'none' }}
                onClick={() => setThemeColor('orange')}
                title="โทนส้ม (Orange)"
              />
            </div>
          </div>

        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;
