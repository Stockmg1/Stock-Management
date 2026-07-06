import re
import codecs

# 1. Update index.css
css_path = 'src/index.css'
with codecs.open(css_path, 'r', 'utf-8') as f:
    css_content = f.read()

root_vars = """:root {
  --primary: #6366f1;
  --primary-hover: #4f46e5;
  --secondary: #ec4899;
  --accent: #8b5cf6;
  --background: #0f172a;
  --surface: rgba(30, 41, 59, 0.7);
  --surface-hover: rgba(51, 65, 85, 0.8);
  --text-main: #f8fafc;
  --text-muted: #94a3b8;
  --success: #10b981;
  --danger: #ef4444;
  --warning: #f59e0b;
  --glass-border: rgba(255, 255, 255, 0.1);
  --glass-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.36);
  --radius: 16px;
  --radius-sm: 8px;
  
  --input-bg: rgba(15, 23, 42, 0.6);
  --input-focus: rgba(15, 23, 42, 0.8);
  --sidebar-bg: rgba(15, 23, 42, 0.8);
  --header-bg: rgba(15, 23, 42, 0.95);
  --th-bg: rgba(0, 0, 0, 0.2);
  --td-border: rgba(255, 255, 255, 0.05);
  --tr-hover: rgba(255, 255, 255, 0.02);
  --btn-alt-bg: rgba(255, 255, 255, 0.1);
  --btn-alt-hover: rgba(255, 255, 255, 0.15);
  --glass-panel-bg: linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.01) 100%);
  --bg-gradient-1: rgba(99, 102, 241, 0.15);
  --bg-gradient-2: rgba(236, 72, 153, 0.15);
  --overlay-bg: rgba(0, 0, 0, 0.6);
}

[data-mode="light"] {
  --background: #f8fafc;
  --surface: rgba(255, 255, 255, 0.7);
  --surface-hover: rgba(255, 255, 255, 0.9);
  --text-main: #0f172a;
  --text-muted: #475569;
  --glass-border: rgba(0, 0, 0, 0.1);
  --glass-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.05);
  --input-bg: rgba(255, 255, 255, 0.8);
  --input-focus: rgba(241, 245, 249, 1);
  --sidebar-bg: rgba(248, 250, 252, 0.85);
  --header-bg: rgba(248, 250, 252, 0.95);
  --th-bg: rgba(0, 0, 0, 0.05);
  --td-border: rgba(0, 0, 0, 0.08);
  --tr-hover: rgba(0, 0, 0, 0.04);
  --btn-alt-bg: rgba(0, 0, 0, 0.05);
  --btn-alt-hover: rgba(0, 0, 0, 0.1);
  --glass-panel-bg: linear-gradient(135deg, rgba(255, 255, 255, 1) 0%, rgba(255, 255, 255, 0.7) 100%);
  --bg-gradient-1: rgba(99, 102, 241, 0.07); 
  --bg-gradient-2: rgba(236, 72, 153, 0.07);
  --overlay-bg: rgba(255, 255, 255, 0.6);
}

[data-theme="blue"] {
  --primary: #3b82f6; --primary-hover: #2563eb; --accent: #0ea5e9; --secondary: #6366f1;
  --bg-gradient-1: rgba(59, 130, 246, 0.15); --bg-gradient-2: rgba(14, 165, 233, 0.15);
}
[data-theme="blue"][data-mode="light"] {
  --bg-gradient-1: rgba(59, 130, 246, 0.07); --bg-gradient-2: rgba(14, 165, 233, 0.07);
}

[data-theme="green"] {
  --primary: #10b981; --primary-hover: #059669; --accent: #14b8a6; --secondary: #84cc16;
  --bg-gradient-1: rgba(16, 185, 129, 0.15); --bg-gradient-2: rgba(20, 184, 166, 0.15);
}
[data-theme="green"][data-mode="light"] {
  --bg-gradient-1: rgba(16, 185, 129, 0.07); --bg-gradient-2: rgba(20, 184, 166, 0.07);
}

[data-theme="orange"] {
  --primary: #f97316; --primary-hover: #ea580c; --accent: #ef4444; --secondary: #f59e0b;
  --bg-gradient-1: rgba(249, 115, 22, 0.15); --bg-gradient-2: rgba(239, 68, 68, 0.15);
}
[data-theme="orange"][data-mode="light"] {
  --bg-gradient-1: rgba(249, 115, 22, 0.07); --bg-gradient-2: rgba(239, 68, 68, 0.07);
}
"""

css_content = re.sub(r':root\s*\{[^}]+\}', root_vars, css_content, flags=re.MULTILINE|re.DOTALL)

css_replacements = {
    "rgba(99, 102, 241, 0.15)": "var(--bg-gradient-1)",
    "rgba(236, 72, 153, 0.15)": "var(--bg-gradient-2)",
    "linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.01) 100%)": "var(--glass-panel-bg)",
    "background: rgba(255, 255, 255, 0.1);": "background: var(--btn-alt-bg);",
    "background: rgba(255, 255, 255, 0.15);": "background: var(--btn-alt-hover);",
    "color: white;\n  border: 1px solid var(--glass-border);": "color: var(--text-main);\n  border: 1px solid var(--glass-border);",
    "background: rgba(15, 23, 42, 0.6);": "background: var(--input-bg);",
    "background: rgba(15, 23, 42, 0.8);": "background: var(--input-focus);",
    "color: white;\n  font-family: inherit;": "color: var(--text-main);\n  font-family: inherit;",
    "rgba(15, 23, 42, 0.8)": "var(--sidebar-bg)",
    "background: rgba(0, 0, 0, 0.2);": "background: var(--th-bg);",
    "border-bottom: 1px solid rgba(255, 255, 255, 0.05);": "border-bottom: 1px solid var(--td-border);",
    "background: rgba(255, 255, 255, 0.02);": "background: var(--tr-hover);",
    "color: white;\n}": "color: var(--text-main);\n}",
    "rgba(15, 23, 42, 0.95)": "var(--header-bg)",
    "color: white;\n  cursor: pointer;": "color: var(--text-main);\n  cursor: pointer;",
    "background: rgba(0, 0, 0, 0.6);": "background: var(--overlay-bg);"
}
for k, v in css_replacements.items():
    css_content = css_content.replace(k, v)

with codecs.open(css_path, 'w', 'utf-8') as f:
    f.write(css_content)

# 2. Update AppContext.tsx
ctx_path = 'src/context/AppContext.tsx'
with codecs.open(ctx_path, 'r', 'utf-8') as f:
    ctx_content = f.read()

# Add types
type_insert = """  stockMovements: StockMovement[];
  addStockMovement: (sm: Omit<StockMovement, 'id' | 'timestamp'>) => void;
  deleteStockMovement: (id: string) => void;

  themeColor: string;
  setThemeColor: (t: string) => void;
  colorMode: string;
  setColorMode: (m: string) => void;
};"""
ctx_content = ctx_content.replace("  deleteStockMovement: (id: string) => void;\n};", type_insert)

# Add state
state_insert = """  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);
  const [themeColor, setThemeColor] = useState('default');
  const [colorMode, setColorMode] = useState('dark');
  const [isLoaded, setIsLoaded] = useState(false);"""
ctx_content = ctx_content.replace("""  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);""", state_insert)

# Add load
load_insert = """    const savedMovements = localStorage.getItem('stockApp_movements');
    const savedTheme = localStorage.getItem('stockApp_theme');
    const savedMode = localStorage.getItem('stockApp_mode');
    
    if (savedTheme) setThemeColor(savedTheme);
    if (savedMode) setColorMode(savedMode);"""
ctx_content = ctx_content.replace("""    const savedMovements = localStorage.getItem('stockApp_movements');""", load_insert)

# Add Save
save_insert = """      localStorage.setItem('stockApp_movements', JSON.stringify(stockMovements));
      localStorage.setItem('stockApp_theme', themeColor);
      localStorage.setItem('stockApp_mode', colorMode);"""
ctx_content = ctx_content.replace("""      localStorage.setItem('stockApp_movements', JSON.stringify(stockMovements));""", save_insert)

# Add deps
deps_old = "stockMovements, isLoaded]);"
deps_new = "stockMovements, themeColor, colorMode, isLoaded]);\n\n  useEffect(() => {\n    document.documentElement.setAttribute('data-theme', themeColor);\n    document.documentElement.setAttribute('data-mode', colorMode);\n  }, [themeColor, colorMode]);"
ctx_content = ctx_content.replace(deps_old, deps_new)

# Add provider
provider_old = "stockMovements, addStockMovement, deleteStockMovement\n    }}>"
provider_new = "stockMovements, addStockMovement, deleteStockMovement,\n      themeColor, setThemeColor,\n      colorMode, setColorMode\n    }}>"
ctx_content = ctx_content.replace(provider_old, provider_new)

with codecs.open(ctx_path, 'w', 'utf-8') as f:
    f.write(ctx_content)

print("Patch successful!")
