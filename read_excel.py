import openpyxl

def process_file(filepath):
    print(f"\n--- Reading {filepath} ---")
    wb = openpyxl.load_workbook(filepath, data_only=True)
    for sheet_name in wb.sheetnames:
        print(f"\nSheet: {sheet_name}")
        sheet = wb[sheet_name]
        
        # Read the first few rows
        rows = []
        for i, row in enumerate(sheet.iter_rows(values_only=True)):
            if i > 5:
                break
            rows.append(row)
            
        if not rows:
            print("Empty sheet")
            continue
            
        print("Columns:", rows[0])
        print("First 5 data rows:")
        for row in rows[1:]:
            print(row)

try:
    process_file("/Users/ohmega/Documents/WebApps/Stock Management/68.xlsx")
    process_file("/Users/ohmega/Documents/WebApps/Stock Management/สถิติวันทำงาน.xlsx")
except Exception as e:
    print(e)
