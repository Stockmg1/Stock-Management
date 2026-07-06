import openpyxl
import sys

def inspect_excel(filepath):
    print(f"\n--- Inspecting: {filepath} ---")
    try:
        wb = openpyxl.load_workbook(filepath, data_only=True)
        # Just pick the last sheet as it's likely the most recent data
        sheet_name = wb.sheetnames[-1]
        print(f"Sheet: {sheet_name}")
        sheet = wb[sheet_name]
        
        for i, row in enumerate(sheet.iter_rows(values_only=True)):
            if i > 15:
                break
            # print non-empty rows
            if any(cell is not None for cell in row):
                print(f"Row {i}: {row}")
    except Exception as e:
        print(f"Error: {e}")

inspect_excel("/Users/ohmega/Documents/WebApps/Stock Management/68.xlsx")
inspect_excel("/Users/ohmega/Documents/WebApps/Stock Management/สถิติวันทำงาน.xlsx")
