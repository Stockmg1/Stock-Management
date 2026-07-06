import codecs
import re

file_path = 'src/context/AppContext.tsx'
with codecs.open(file_path, 'r', 'utf-8') as f:
    content = f.read()

# 1. Update Types
type_replacements = {
    "addTransaction: (t: Omit<Transaction, 'id'>) => void;\n  deleteTransaction: (id: string) => void;": "addTransaction: (t: Omit<Transaction, 'id'>) => void;\n  updateTransaction: (id: string, t: Partial<Omit<Transaction, 'id'>>) => void;\n  deleteTransaction: (id: string) => void;",
    
    "addEmployeeStat: (stat: Omit<EmployeeStat, 'id'>) => void;\n  deleteEmployeeStat: (id: string) => void;": "addEmployeeStat: (stat: Omit<EmployeeStat, 'id'>) => void;\n  updateEmployeeStat: (id: string, stat: Partial<Omit<EmployeeStat, 'id'>>) => void;\n  deleteEmployeeStat: (id: string) => void;",
    
    "addTransportCompany: (name: string) => void;\n  deleteTransportCompany: (id: string) => void;": "addTransportCompany: (name: string) => void;\n  updateTransportCompany: (id: string, name: string) => void;\n  deleteTransportCompany: (id: string) => void;",
    
    "addLicensePlate: (name: string) => void;\n  deleteLicensePlate: (id: string) => void;": "addLicensePlate: (name: string) => void;\n  updateLicensePlate: (id: string, name: string) => void;\n  deleteLicensePlate: (id: string) => void;",
    
    "addQuota: (name: string) => void;\n  deleteQuota: (id: string) => void;": "addQuota: (name: string) => void;\n  updateQuota: (id: string, name: string) => void;\n  deleteQuota: (id: string) => void;",
    
    "addQualityCutReason: (name: string) => void;\n  deleteQualityCutReason: (id: string) => void;": "addQualityCutReason: (name: string) => void;\n  updateQualityCutReason: (id: string, name: string) => void;\n  deleteQualityCutReason: (id: string) => void;",
    
    "addStockMovement: (sm: Omit<StockMovement, 'id' | 'timestamp'>) => void;\n  deleteStockMovement: (id: string) => void;": "addStockMovement: (sm: Omit<StockMovement, 'id' | 'timestamp'>) => void;\n  updateStockMovement: (id: string, sm: Partial<Omit<StockMovement, 'id' | 'timestamp'>>) => void;\n  deleteStockMovement: (id: string) => void;"
}

for k, v in type_replacements.items():
    content = content.replace(k, v)


# 2. Add functions
funcs = """  const updateTransaction = (id: string, t: Partial<Omit<Transaction, 'id'>>) => {
    setTransactions(prev => prev.map(item => item.id === id ? { ...item, ...t } : item));
  };
"""
content = content.replace("  const deleteTransaction = (id: string) => {", funcs + "  const deleteTransaction = (id: string) => {")

funcs = """  const updateEmployeeStat = (id: string, stat: Partial<Omit<EmployeeStat, 'id'>>) => {
    setEmployeeStats(prev => prev.map(item => item.id === id ? { ...item, ...stat } : item));
  };
"""
content = content.replace("  const deleteEmployeeStat = (id: string) => {", funcs + "  const deleteEmployeeStat = (id: string) => {")


funcs = """  const updateTransportCompany = (id: string, name: string) => setTransportCompanies(prev => prev.map(i => i.id === id ? { ...i, name } : i));\n"""
content = content.replace("const deleteTransportCompany = (id: string) => setTransportCompanies(prev => prev.filter(i => i.id !== id));", "const deleteTransportCompany = (id: string) => setTransportCompanies(prev => prev.filter(i => i.id !== id));\n" + funcs)

funcs = """  const updateLicensePlate = (id: string, name: string) => setLicensePlates(prev => prev.map(i => i.id === id ? { ...i, name } : i));\n"""
content = content.replace("const deleteLicensePlate = (id: string) => setLicensePlates(prev => prev.filter(i => i.id !== id));", "const deleteLicensePlate = (id: string) => setLicensePlates(prev => prev.filter(i => i.id !== id));\n" + funcs)

funcs = """  const updateQuota = (id: string, name: string) => setQuotas(prev => prev.map(i => i.id === id ? { ...i, name } : i));\n"""
content = content.replace("const deleteQuota = (id: string) => setQuotas(prev => prev.filter(i => i.id !== id));", "const deleteQuota = (id: string) => setQuotas(prev => prev.filter(i => i.id !== id));\n" + funcs)


funcs = """  const updateQualityCutReason = (id: string, name: string) => setQualityCutReasons(prev => prev.map(i => i.id === id ? { ...i, name } : i));\n"""
content = content.replace("const deleteQualityCutReason = (id: string) => setQualityCutReasons(prev => prev.filter(i => i.id !== id));", "const deleteQualityCutReason = (id: string) => setQualityCutReasons(prev => prev.filter(i => i.id !== id));\n" + funcs)


funcs_sm = """  const updateStockMovement = (id: string, sm: Partial<Omit<StockMovement, 'id' | 'timestamp'>>) => {
    setStockMovements(prev => prev.map(item => item.id === id ? { ...item, ...sm } : item));
  };
"""
content = content.replace("  const deleteStockMovement = (id: string) => {", funcs_sm + "  const deleteStockMovement = (id: string) => {")


# 3. Add to provider
provider_replacements = {
    "transactions, addTransaction, deleteTransaction,": "transactions, addTransaction, updateTransaction, deleteTransaction,",
    "employeeStats, addEmployeeStat, deleteEmployeeStat,": "employeeStats, addEmployeeStat, updateEmployeeStat, deleteEmployeeStat,",
    "transportCompanies, addTransportCompany, deleteTransportCompany,": "transportCompanies, addTransportCompany, updateTransportCompany, deleteTransportCompany,",
    "licensePlates, addLicensePlate, deleteLicensePlate,": "licensePlates, addLicensePlate, updateLicensePlate, deleteLicensePlate,",
    "quotas, addQuota, deleteQuota,": "quotas, addQuota, updateQuota, deleteQuota,",
    "qualityCutReasons, addQualityCutReason, deleteQualityCutReason,": "qualityCutReasons, addQualityCutReason, updateQualityCutReason, deleteQualityCutReason,",
    "stockMovements, addStockMovement, deleteStockMovement,": "stockMovements, addStockMovement, updateStockMovement, deleteStockMovement,"
}
for k, v in provider_replacements.items():
    content = content.replace(k, v)


with codecs.open(file_path, 'w', 'utf-8') as f:
    f.write(content)

print("App Context Patched")
