import openpyxl
import json

def inspect_sheet(filepath):
    try:
        wb = openpyxl.load_workbook(filepath, data_only=True)
        print("Sheets:", wb.sheetnames)
        for sheet_name in wb.sheetnames:
            print(f"\n--- {sheet_name} ---")
            sheet = wb[sheet_name]
            for i, row in enumerate(sheet.iter_rows(values_only=True)):
                if i > 5:
                    break
                if any(cell is not None for cell in row):
                    print(f"Row {i}: {row}")
    except Exception as e:
        print(f"Error: {e}")

filepath = "/Users/ohmega/Documents/WebApps/Stock Management/สถิติวันทำงาน.xlsx"
inspect_sheet(filepath)
