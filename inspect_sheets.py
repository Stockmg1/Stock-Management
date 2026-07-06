import openpyxl

def get_sheets(filepath):
    try:
        wb = openpyxl.load_workbook(filepath, data_only=True)
        print(f"Sheets in {filepath}: {wb.sheetnames}")
    except Exception as e:
        print(e)
        
get_sheets("/Users/ohmega/Documents/WebApps/Stock Management/68.xlsx")
