import openpyxl

def inspect_sheet(filepath, sheet_name):
    print(f"\n--- {sheet_name} ---")
    try:
        wb = openpyxl.load_workbook(filepath, data_only=True)
        sheet = wb[sheet_name]
        for i, row in enumerate(sheet.iter_rows(values_only=True)):
            if i > 5:
                break
            if any(cell is not None for cell in row):
                print(f"Row {i}: {row}")
    except Exception as e:
        print(f"Error: {e}")

filepath = "/Users/ohmega/Documents/WebApps/Stock Management/68.xlsx"
for sheet in ['สินค้าเข้า', 'สินค้าออก', 'สินค้าคงเหลือ', 'BDT ประจำเดือน']:
    inspect_sheet(filepath, sheet)
