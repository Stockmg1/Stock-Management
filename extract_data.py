import openpyxl
import json
import os
from datetime import datetime

def parse_date(d):
    if isinstance(d, datetime):
        return d.strftime('%Y-%m-%d')
    return str(d).split(' ')[0] if d else ''

# Extract Stocks
def extract_stocks(filepath):
    stocks = []
    try:
        wb = openpyxl.load_workbook(filepath, data_only=True)
        sheet = wb['สินค้าคงเหลือ']
        # Read from row 5
        for i, row in enumerate(sheet.iter_rows(min_row=5, values_only=True)):
            if row[0] is None:
                continue
            name = str(row[0]).strip()
            quantity = row[5] if row[5] is not None else 0
            stocks.append({
                "id": f"stock-{i}",
                "name": name,
                "quantity": float(quantity),
                "unit": "กก.", # Assume kg based on the data
                "lastUpdated": datetime.now().strftime('%Y-%m-%d')
            })
    except Exception as e:
        print(f"Error reading stocks: {e}")
    return stocks

# Extract Transactions
def extract_transactions(filepath):
    transactions = []
    try:
        wb = openpyxl.load_workbook(filepath, data_only=True)
        sheet = wb['รายงานผล']
        current_date = "2025-11-01" # Default fallback
        for i, row in enumerate(sheet.iter_rows(min_row=16, values_only=True)):
            if row[1] is not None:
                if isinstance(row[1], datetime):
                    current_date = row[1].strftime('%Y-%m-%d')
                elif isinstance(row[1], str) and '-' in row[1]:
                    current_date = row[1].split(' ')[0]
                    
            if row[2] not in ('รายรับ', 'รายจ่าย'):
                continue
                
            t_type = 'income' if row[2] == 'รายรับ' else 'expense'
            desc = str(row[3]).strip() if row[3] else ''
            category = str(row[9]).strip() if row[9] else ''
            
            try:
                amount = float(row[19])
            except:
                amount = 0.0
                
            if amount > 0:
                transactions.append({
                    "id": f"tx-{t_type}-{i}",
                    "date": current_date,
                    "type": t_type,
                    "category": category,
                    "amount": amount,
                    "description": desc
                })

    except Exception as e:
        print(f"Error reading transactions: {e}")
    # Sort by date
    transactions.sort(key=lambda x: x["date"], reverse=True)
    return transactions

# Extract Employee Stats
def extract_employee_stats(filepath):
    stats = []
    try:
        wb = openpyxl.load_workbook(filepath, data_only=True)
        # Parse all month sheets
        for sheet_name in wb.sheetnames:
            sheet = wb[sheet_name]
            month_label = ""
            for row in sheet.iter_rows(min_row=1, max_row=5, values_only=True):
                # Search for month label
                for cell in row:
                    if isinstance(cell, str) and "เดือน" in cell:
                        month_label = cell
                        break
                if month_label:
                    break
            if not month_label:
                month_label = f"เดือน {sheet_name}"
                
            for i, row in enumerate(sheet.iter_rows(min_row=10, values_only=True)):
                if row[0] is None or not str(row[0]).replace('.','',1).isdigit():
                    continue # Not an employee row
                
                emp_name = str(row[1]) if row[1] else "ไม่ระบุ"
                days = float(row[3]) if row[3] is not None else 0
                ot = float(row[8]) if row[8] is not None else 0
                total = float(row[10]) if row[10] is not None else 0
                
                stats.append({
                    "id": f"emp-{sheet_name}-{i}",
                    "month": month_label,
                    "employeeName": emp_name,
                    "daysWorked": days,
                    "otPay": ot,
                    "totalPay": total
                })
    except Exception as e:
        print(f"Error reading employee stats: {e}")
    return stats


stocks = extract_stocks("/Users/ohmega/Documents/WebApps/Stock Management/68.xlsx")
transactions = extract_transactions("/Users/ohmega/Documents/WebApps/Stock Management/68.xlsx")
employee_stats = extract_employee_stats("/Users/ohmega/Documents/WebApps/Stock Management/สถิติวันทำงาน.xlsx")

data = {
    "stocks": stocks,
    "transactions": transactions,
    "employeeStats": employee_stats
}

out_dir = "/Users/ohmega/Documents/WebApps/Stock Management/webapp/src/data"
os.makedirs(out_dir, exist_ok=True)
out_path = os.path.join(out_dir, "initialData.json")

with open(out_path, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print(f"Data extracted successfully to {out_path}")
print(f"Stocks: {len(stocks)}")
print(f"Transactions: {len(transactions)}")
print(f"Employee Stats: {len(employee_stats)}")
