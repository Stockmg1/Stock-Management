/**
 * ไฟล์นี้ใช้สำหรับเก็บส่วนของ Google Apps Script (ระบบ Data Base บน Google Sheet)
 * 1. ไปที่ Google Sheet เปล่า -> ส่วนขยาย (Extensions) -> Apps Script
 * 2. คัดลอกโค้ดทั้งหมดนี้ไปวางทับในไฟล์ Code.gs แล้วกดบันทึก
 * 3. เมื่อรันฟังก์ชัน `setupDatabase` ระบบจะสร้างฟอร์มตารางแบบ 68.xlsx ให้โดยอัตโนมัติ
 * 4. เมื่อพร้อมใช้งาน ให้กด "ทำให้ใช้งานได้" (Deploy) -> เลือกแบบ "แอปเว็บ" (Web App)
 * 5. อนุญาตการเข้าถึงเป็น "ทุกคน" (Anyone) -> แล้วจะได้รับ URL ยาวๆ มาคัดลอกไปทำ API ต่อ
 */

function setupDatabase() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // ============================
  // 1. ชีต "สินค้าเข้า"
  // ============================
  let sheetIn = ss.getSheetByName('สินค้าเข้า');
  if (!sheetIn) {
    sheetIn = ss.insertSheet('สินค้าเข้า');
  }

  // หัวข้อ (Row 1)
  sheetIn.getRange('A1').setValue('ข้อมูลรับเข้าสินค้า').setFontSize(20).setFontWeight('bold');
  sheetIn.getRange('A1:C1').merge();

  // คอลัมน์ (Row 4 ตามตัวอย่างไฟล์เดิม)
  const inHeaders = [
    'ลำดับที่', 'วันเดือนปี', 'ชื่อสินค้า', 'หมวดหมู่สินค้า',
    'เลขที่บิล', 'ทะเบียน', 'ลาน', 'เป็นเงิน (บาท)',
    'ราคารับซื้อ', 'น้ำหนักเข้า', 'น้ำหนักออก', 'น้ำหนักสุทธิ', 'หมายเหตุ', 'ID'
  ];
  const inRange = sheetIn.getRange(4, 1, 1, inHeaders.length);
  inRange.setValues([inHeaders])
    .setFontWeight('bold')
    .setBackground('#e2f0d9') // สีเขียวอ่อนแบบตารางรับเข้า
    .setBorder(true, true, true, true, true, true);

  sheetIn.setFrozenRows(4);

  // ============================
  // 2. ชีต "สินค้าออก"
  // ============================
  let sheetOut = ss.getSheetByName('สินค้าออก');
  if (!sheetOut) {
    sheetOut = ss.insertSheet('สินค้าออก');
  }

  // หัวข้อ (Row 1)
  sheetOut.getRange('A1').setValue('ข้อมูลการขายสินค้า').setFontSize(20).setFontWeight('bold');
  sheetOut.getRange('A1:C1').merge();

  // คอลัมน์ (Row 4)
  const outHeaders = [
    'ลำดับที่', 'วันเดือนปี', 'ชื่อสินค้า', 'หมวดหมู่สินค้า',
    'เลขที่บิล', 'ทะเบียน', 'ลาน (ลูกค้า)', 'เป็นเงิน (บาท)',
    'ราคาขาย', 'ชั่งหลังขึ้น (Gross)', 'ชั่งก่อนขึ้น (Tare)', 'น้ำหนักออกสุทธิ', 'หมายเหตุ', 'ID',
    'ส่วนลด', 'VAT 7%', 'ยอดสุทธิ (฿)', 'ช่องทางการรับเงิน'
  ];
  const outRange = sheetOut.getRange(4, 1, 1, outHeaders.length);
  outRange.setValues([outHeaders])
    .setFontWeight('bold')
    .setBackground('#fce4d6') // สีส้มอ่อนแบบตารางจ่ายออก
    .setBorder(true, true, true, true, true, true);

  sheetOut.setFrozenRows(4);

  // ============================
  // 3. ชีต "สินค้าคงเหลือ" (สต๊อก)
  // ============================
  let sheetStock = ss.getSheetByName('สินค้าคงเหลือ');
  if (!sheetStock) {
    sheetStock = ss.insertSheet('สินค้าคงเหลือ');
  }

  // หัวข้อ (Row 1)
  sheetStock.getRange('A1').setValue('สต๊อกสินค้า').setFontSize(20).setFontWeight('bold');
  sheetStock.getRange('A1:C1').merge();

  // คอลัมน์ (Row 4)
  const stockHeaders = [
    'ชื่อสินค้า', 'หมวดหมู่สินค้า', 'หน่วย', 'ยกมาเดือนก่อน',
    'รับ', 'จ่าย', 'คงเหลือ', 'สต๊อกขั้นต่ำ', 'คำเตือน', 'อัปเดตล่าสุด', 'ID'
  ];
  const stockRange = sheetStock.getRange(4, 1, 1, stockHeaders.length);
  stockRange.setValues([stockHeaders])
    .setFontWeight('bold')
    .setBackground('#ddebf7') // สีฟ้าอ่อน
    .setBorder(true, true, true, true, true, true);

  sheetStock.setFrozenRows(4);

  // === ใส่ข้อมูล Master Products โดยพยายามรักษาข้อมูลเดิมถ้ามี ===
  const existingLastRow = sheetStock.getLastRow();
  const existingLastCol = sheetStock.getLastColumn();
  let existingData = [];
  if (existingLastRow >= 5) {
    existingData = sheetStock.getRange(5, 1, existingLastRow - 4, existingLastCol).getValues();
  }

  const masterProducts = [
    ['ไม้เบญจพรรณ',           'ไม้สับเชื้อเพลิง', 'กก.', 0, 0, 0, 0, 1, 'สินค้าหมด', '', 'stock-0'],
    ['ไม้สับเชื้อเพลิง',       'ไม้สับเชื้อเพลิง', 'กก.', 0, 0, 0, 0, 1, 'สินค้าหมด', '', 'stock-1'],
    ['ขี้เลื่อย,ขี้กบ',         'ไม้สับเชื้อเพลิง', 'กก.', 0, 0, 0, 0, 1, 'สินค้าหมด', '', 'stock-2'],
    ['ไม้ยางพารา',            'ไม้สับเชื้อเพลิง', 'กก.', 0, 0, 0, 0, 1, 'สินค้าหมด', '', 'stock-3'],
    ['ไม้ยูคาลิปตัส',          'ไม้สับเชื้อเพลิง', 'กก.', 0, 0, 0, 0, 1, 'สินค้าหมด', '', 'stock-4'],
    ['ไม้ยาว 3 เมตร',         'ไม้แบบ',          'กก.', 0, 0, 0, 0, 1, 'สินค้าหมด', '', 'stock-5'],
    ['ไม้มะพร้าว',            'ไม้สับเชื้อเพลิง', 'กก.', 0, 0, 0, 0, 1, 'สินค้าหมด', '', 'stock-6'],
    ['ไม้ท่อนใหญ่ (เกินขนาด)', 'ไม้สับเชื้อเพลิง', 'กก.', 0, 0, 0, 0, 1, 'สินค้าหมด', '', 'stock-7'],
    ['ปีกไม้',                'ไม้สับเชื้อเพลิง', 'กก.', 0, 0, 0, 0, 1, 'สินค้าหมด', '', 'stock-8'],
    ['ไม้มะขาม',             'ไม้สับเชื้อเพลิง', 'กก.', 0, 0, 0, 0, 1, 'สินค้าหมด', '', 'stock-9'],
    ['เปลือกยูคาหยาบ',       'ไม้สับเชื้อเพลิง', 'กก.', 0, 0, 0, 0, 1, 'สินค้าหมด', '', 'stock-10'],
    ['ไม้ยูคาลิปตัส (เกินขนาด)', 'ไม้สับเชื้อเพลิง', 'กก.', 0, 0, 0, 0, 1, 'สินค้าหมด', '', 'stock-11'],
    ['ไม้ยูคาสับ',             'ไม้สับเชื้อเพลิง',  'กก.', 0, 0, 0, 0, 1, 'สินค้าหมด', '', 'stock-12']
  ];

  if (existingData.length > 0) {
    // พิมพ์ข้อมูลเดิมทับลงไป แต่ขยายขนาดแถวให้รองรับ Header ใหม่
    const updatedRows = existingData.map((row, idx) => {
      const newRow = new Array(stockHeaders.length).fill("");
      // ก๊อปปี้ข้อมูลเดิม (ค้นหาโดยใช้หัวตารางเดิมถ้าเป็นไปได้ แต่เบื้องต้นใช้ index ไปก่อน)
      for(let i=0; i<Math.min(row.length, stockHeaders.length); i++) {
        newRow[i] = row[i];
      }
      
      // ตรวจสอบคอลัมน์ ID (ต้องเป็นคอลัมน์สุดท้ายของ stockHeaders)
      const idColIdx = stockHeaders.length - 1;
      const currentIdVal = String(newRow[idColIdx] || "");
      const isReserved = ['สินค้าหมด', 'ปกติ', 'ใกล้หมด', ''].includes(currentIdVal);
      
      if (isReserved || !currentIdVal.includes('stock-')) {
        const matchMaster = masterProducts.find(m => m[0] === row[0]);
        newRow[idColIdx] = matchMaster ? matchMaster[matchMaster.length - 1] : ("item-" + idx);
      }
      return newRow;
    });
    sheetStock.getRange(5, 1, updatedRows.length, stockHeaders.length).setValues(updatedRows);
  } else {
    sheetStock.getRange(5, 1, masterProducts.length, stockHeaders.length).setValues(masterProducts);
  }
  sheetStock.getRange(5, 1, Math.max(existingData.length, masterProducts.length, 5), stockHeaders.length).setBorder(true, true, true, true, true, true);

  // ============================
  // 4. ชีต "สถิติวันทำงาน" (พนักงาน)
  // ============================
  let sheetEmp = ss.getSheetByName('สถิติวันทำงาน');
  if (!sheetEmp) {
    sheetEmp = ss.insertSheet('สถิติวันทำงาน');
  }

  sheetEmp.getRange('A1').setValue('สรุปยอดการทำงาน/OT และเงินเดือน').setFontSize(20).setFontWeight('bold');
  sheetEmp.getRange('A1:D1').merge();

  const empHeaders = [
    'ลำดับที่', 'เดือน/ปี', 'ชื่อพนักงาน', 'ทำงาน (วัน)',
    'ค่าล่วงเวลา OT (บาท)', 'ประสิทธิภาพ', 'ยอดรับสุทธิ (บาท)', 'ID'
  ];
  const empRange = sheetEmp.getRange(4, 1, 1, empHeaders.length);
  empRange.setValues([empHeaders])
    .setFontWeight('bold')
    .setBackground('#fff2cc') // สีเหลืองอ่อน
    .setBorder(true, true, true, true, true, true);

  sheetEmp.setFrozenRows(4);

  // ============================
  // 3.1 ชีต "รายรับ" (Income)
  // ============================
  let sheetInc = ss.getSheetByName('รายรับ');
  if (!sheetInc) {
    sheetInc = ss.insertSheet('รายรับ');
  }
  sheetInc.getRange('A1').setValue('บันทึกรายรับสุทธิ (Income)').setFontSize(20).setFontWeight('bold');
  sheetInc.getRange('A1:D1').merge();

  const incHeaders = [
    'ลำดับที่', 'วันที่', 'หมวดหมู่', 'รายละเอียด/ร้านค้า', 'ลูกค้า/คู่ค้า', 'เอกสาร', 'เลขที่เอกสาร', 'ยอดเงิน (฿)', 'VAT 7%', 'ยอดสุทธิ (฿)', 'หมายเหตุ', 'ID', 'ส่วนลด', 'หัก ณ ที่จ่าย %', 'หัก ณ ที่จ่าย (฿)', 'รายการย่อย (JSON)', 'ช่องทางการรับเงิน', 'ประเภท VAT'
  ];
  sheetInc.getRange(4, 1, 1, incHeaders.length).setValues([incHeaders])
    .setFontWeight('bold')
    .setBackground('#d9ead3')
    .setBorder(true, true, true, true, true, true);
  sheetInc.setFrozenRows(4);

  // ============================
  // 3.2 ชีต "รายจ่าย" (Expense)
  // ============================
  let sheetExp = ss.getSheetByName('รายจ่าย');
  if (!sheetExp) {
    sheetExp = ss.insertSheet('รายจ่าย');
  }
  sheetExp.getRange('A1').setValue('บันทึกรายจ่ายบริษัท (Expense)').setFontSize(20).setFontWeight('bold');
  sheetExp.getRange('A1:D1').merge();

  const expHeaders = [
    'ลำดับที่', 'วันที่', 'หมวดหมู่', 'รายละเอียด/อ้างอิง', 'ร้านค้า/คู่ค้า', 'เอกสาร', 'เลขที่เอกสาร', 'ยอดเงิน (฿)', 'VAT 7%', 'ยอดสุทธิ (฿)', 'หมายเหตุ', 'ID', 'ส่วนลด', 'หัก ณ ที่จ่าย %', 'หัก ณ ที่จ่าย (฿)', 'รายการย่อย (JSON)', 'ช่องทางการชำระเงิน', 'ประเภท VAT'
  ];
  sheetExp.getRange(4, 1, 1, expHeaders.length).setValues([expHeaders])
    .setFontWeight('bold')
    .setBackground('#f4cccc')
    .setBorder(true, true, true, true, true, true);
  sheetExp.setFrozenRows(4);

  // ============================
  // 3.3 ชีต "ร่างรายรับ" (Income Drafts)
  // ============================
  let sheetIncDraft = ss.getSheetByName("ร่างรายรับ");
  if (!sheetIncDraft) {
    sheetIncDraft = ss.insertSheet("ร่างรายรับ");
    sheetIncDraft.getRange("A1:E1").setValues([["ID", "ชื่อร่าง", "วันที่บันทึก", "ผู้บันทึก", "ข้อมูล (JSON)"]])
      .setFontWeight("bold").setBackground("#d9ead3")
      .setBorder(true, true, true, true, true, true);
    sheetIncDraft.setFrozenRows(1);
  }

  // ============================
  // 3.4 ชีต "ร่างรายจ่าย" (Expense Drafts)
  // ============================
  let sheetExpDraft = ss.getSheetByName("ร่างรายจ่าย");
  if (!sheetExpDraft) {
    sheetExpDraft = ss.insertSheet("ร่างรายจ่าย");
    sheetExpDraft.getRange("A1:E1").setValues([["ID", "ชื่อร่าง", "วันที่บันทึก", "ผู้บันทึก", "ข้อมูล (JSON)"]])
      .setFontWeight("bold").setBackground("#fff2cc")
      .setBorder(true, true, true, true, true, true);
    sheetExpDraft.setFrozenRows(1);
  }

  // ============================
  // 5. ชีต "Data" (ข้อมูลเบื้องหลัง)
  // ============================
  let sheetData = ss.getSheetByName('Data');
  if (!sheetData) {
    sheetData = ss.insertSheet('Data');
  }
  
  // คอลัมน์ A: พนักงาน
  sheetData.getRange('A1').setValue('รายชื่อพนักงาน').setFontWeight('bold').setFontSize(14).setBackground('#fff2cc');
  const employeeNames = [
    'นายเกรียงไกร  ขาวกา',
    'นายทิตย์   โอรส',
    'นายภูวดล ติ่งรุ่งเรือง',
    'นายอนุชา  โมรา',
    'นายประเสริฐ  ใจสุข',
    'นายศรัญญู  ขาวกา',
    'นายอุเทน  มาบุญ',
    'นายอุเทน  จันแดง',
    'นายวันชัย  ไกลโหล',
    'นายศรายุทธ   มั่นหมาย',
    'นายประสิทธิ เบ็ญจกุล',
    'ไม่ระบุ',
    'นายบุญหลาย  ทองวิธิ',
    'นายประเทียง   ทวีค้ำคูณ',
    'นายวิโรจน์  เกตุผักหวาน',
    'นางยวง  ชาดวง',
    'นายวีระ  ดาจันทร์พันธ์',
    'นายค้ำ  ท้าวมะลิ',
    'นายบุญนำ วันทา',
    'นายชาญชัย',
    'พ่อหนึ่ง',
    'นายธวัชชัย',
    'นายสุระศักดิ์   สีสวย',
    'นายไพรวรรณ   อุ้ยแสนสี',
    'นางนุชรินทร์   มาบุญ'
  ];
  const empListData = employeeNames.map(name => [name]);
  sheetData.getRange(2, 1, empListData.length, 1).setValues(empListData)
    .setBorder(true, true, true, true, true, true);

  // คอลัมน์ B: รายชื่อสินค้า
  sheetData.getRange('B1').setValue('รายชื่อสินค้า').setFontWeight('bold').setFontSize(14).setBackground('#e2f0d9');
  const productNames = masterProducts.map(p => [p[0]]);
  sheetData.getRange(2, 2, productNames.length, 1).setValues(productNames)
    .setBorder(true, true, true, true, true, true);

  // คอลัมน์ C, D, E, F (อื่นๆ)
  sheetData.getRange('C1').setValue('บริษัทขนส่ง').setFontWeight('bold').setFontSize(14).setBackground('#fce4d6');
  sheetData.getRange('D1').setValue('ทะเบียนรถ').setFontWeight('bold').setFontSize(14).setBackground('#d9e2f3');
  sheetData.getRange('E1').setValue('โควต้า').setFontWeight('bold').setFontSize(14).setBackground('#e2efda');
  sheetData.getRange('F1').setValue('สาเหตุการตัดคุณภาพ').setFontWeight('bold').setFontSize(14).setBackground('#f8d7da');

  // สร้าง/อัปเดต Sheet 'Setup' สำหรับเก็บค่าคอนฟิก
  let sheetSetup = ss.getSheetByName('Setup');
  if (!sheetSetup) {
    sheetSetup = ss.insertSheet('Setup');
  }
  sheetSetup.clear();
  sheetSetup.getRange('A1:B1').setValues([['Key', 'Value']]).setFontWeight('bold').setBackground('#f3f3f3');
  sheetSetup.getRange('A2:B9').setValues([
    ['APP_NAME', 'NANG-KUM-NANG-KOON Stock Management'],
    ['API_URL', 'https://script.google.com/macros/s/AKfycbzXPYEAqycWFp_H1iFY8LuFGHtbNBt4kE0tIG25g84IlnqVJlrWLrP7-eu2Y0sx-FLW/exec'],
    ['COMPANY_NAME', 'หจก.นางค้ำ นางคูณ'],
    ['LOGO_TEXT_MAIN', 'NANG'],
    ['LOGO_TEXT_SUB1', 'KUM'],
    ['LOGO_TEXT_SUB2', 'KOON'],
    ['LOGO_ICON', 'Package'],
    ['LAST_SETUP', new Date().toLocaleString('th-TH')]
  ]);
  sheetSetup.setColumnWidth(1, 150);
  sheetSetup.setColumnWidth(2, 600);
  sheetSetup.hideSheet(); // ซ่อน Sheet Setup ตามที่ผู้ใช้ต้องการ

  // ลบ Sheet1 ถ้ามี
  const sheet1 = ss.getSheetByName('Sheet1');
  if (sheet1 && ss.getSheets().length > 1) {
    ss.deleteSheet(sheet1);
  }

  console.log('สำเร็จ! ปรับปรุงโครงสร้าง Database และ Setup Sheet เรียบร้อยแล้ว');

  // ============================
  // 6. ชีต "ถังขยะ" (Recycle Bin)
  // ============================
  let sheetTrash = ss.getSheetByName('ถังขยะ');
  if (!sheetTrash) {
    sheetTrash = ss.insertSheet('ถังขยะ');
  }
  sheetTrash.getRange('A1').setValue('ประวัติการลบข้อมูล (Recycle Bin)').setFontSize(20).setFontWeight('bold');
  sheetTrash.getRange('A1:D1').merge();
  const trashHeaders = ['วันที่ลบ', 'ประเภทข้อมูล', 'ID', 'ชื่อรายการ/รายละเอียด', 'จำนวนเงิน/น้ำหนัก', 'ข้อมูลดิบ (JSON)', 'ชีตเดิม'];
  sheetTrash.getRange(4, 1, 1, trashHeaders.length).setValues([trashHeaders])
    .setFontWeight('bold')
    .setBackground('#efefef')
    .setBorder(true, true, true, true, true, true);
  // ============================
  // 7. ชีต "รายละเอียดพนักงาน" (Employee Details)
  // ============================
  let sheetEmpDetail = ss.getSheetByName('รายละเอียดพนักงาน');
  if (!sheetEmpDetail) {
    sheetEmpDetail = ss.insertSheet('รายละเอียดพนักงาน');
    const empDetailHeaders = ['ชื่อ-นามสกุล', 'รหัสพนักงาน', 'ชื่อเล่น', 'ตำแหน่ง', 'เบอร์โทร', 'เริ่มงานเมื่อ', 'ที่อยู่'];
    sheetEmpDetail.getRange(1, 1, 1, empDetailHeaders.length).setValues([empDetailHeaders])
      .setFontWeight('bold')
      .setBackground('#e2f0d9')
      .setBorder(true, true, true, true, true, true);
    sheetEmpDetail.setFrozenRows(1);
    console.log('สร้าง sheet รายละเอียดพนักงาน สำเร็จ');
  }

  console.log('สำเร็จ! ปรับปรุงโครงสร้าง Database และ Setup Sheet เรียบร้อยแล้ว (รวม sheet รายละเอียดพนักงาน)');
}

// Helper function to log deletion to Trash sheet
function logDeletion(type, id, displayName, value, rawData, originalSheet) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName('ถังขยะ');
  if (!sheet) return;
  sheet.appendRow([new Date(), type, String(id), displayName, value, JSON.stringify(rawData), originalSheet]);
}

function doGet(e) {
  const action = e ? e.parameter.action : null;

  if (action === 'GET_STOCKS') {
    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      data: getStocksData()
    })).setMimeType(ContentService.MimeType.JSON);
  }

function getApiUrlFromSetup(ss) {
  const sheet = ss.getSheetByName('Setup');
  if (!sheet) return "";
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return "";
  const data = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
  for (let i = 0; i < data.length; i++) {
    if (data[i][0] === 'API_URL') {
      return data[i][1];
    }
  }
  return "";
}

function getSetupConfig(ss) {
  const sheet = ss.getSheetByName('Setup');
  if (!sheet) return {};
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return {};
  const data = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
  const config = {};
  data.forEach(row => {
    if (row[0]) {
      config[String(row[0]).trim()] = String(row[1] || '').trim();
    }
  });
  return config;
}

  if (action === 'GET_ALL_DATA') {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const result = {
      status: "success",
      apiUrl: getApiUrlFromSetup(ss),
      setupConfig: getSetupConfig(ss),
      stocks: getStocksData(),
      employees: getColumnData(ss, 'Data', 1),
      employeeDetails: getEmployeeDetails(ss), // รายละเอียดพนักงานแบบ full object
      products: getColumnData(ss, 'Data', 2),
      transportCompanies: getColumnData(ss, 'Data', 3),
      licensePlates: getColumnData(ss, 'Data', 4),
      quotas: getColumnData(ss, 'Data', 5),
      qualityCutReasons: getColumnData(ss, 'Data', 6),
      stockInHistory: getSheetRows(ss, 'สินค้าเข้า'),
      stockOutHistory: getSheetRows(ss, 'สินค้าออก'),
      employeeStats: getSheetRows(ss, 'สถิติวันทำงาน'),
      incomes: getSheetRows(ss, 'รายรับ'),
      expenses: getSheetRows(ss, 'รายจ่าย'),
      trash: getSheetRows(ss, 'ถังขยะ'),
      timestamp: new Date().toISOString()
    };
    return ContentService.createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
  }

  if (action === 'GET_DRAFTS') {
    const type = e.parameter.type === 'income' ? 'income' : 'expense';
    const drafts = fetchDraftsHelper(type);
    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      drafts: drafts
    })).setMimeType(ContentService.MimeType.JSON);
  }

  return ContentService.createTextOutput(JSON.stringify({
    status: "success",
    message: "Stock Management API is running.",
    timestamp: new Date().toISOString()
  })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let response = { success: false, message: "No action specified" };
  
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000); // wait up to 30 seconds for lock
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "System busy, please try again." })).setMimeType(ContentService.MimeType.JSON);
  }

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return ContentService.createTextOutput(JSON.stringify({ success: false, message: "No post data" })).setMimeType(ContentService.MimeType.JSON);
    }
    const postData = JSON.parse(e.postData.contents);
    const action = postData.action;
    const data = postData.data;
    
    console.log("Action: " + action + ", ID: " + (data ? data.id : "no-id"));

    if (action === "ADD_STOCK_IN") {
      const sheet = ss.getSheetByName("สินค้าเข้า");
      const lastRow = sheet.getLastRow();
      // ใช้ MAX(sequence)+1 เพื่อไม่เกิด sequence ซ้ำหลังลบข้อมูล
      let nextSequence = 1;
      if (lastRow >= 5) {
        const seqCol = sheet.getRange(5, 1, lastRow - 4, 1).getValues();
        const maxSeq = Math.max(0, ...seqCol.map(r => Number(r[0]) || 0));
        nextSequence = maxSeq + 1;
      }
      
      const row = [
        nextSequence,
        data.date || "",
        data.itemName || "",
        data.category || "",
        data.billNumber || "",
        data.licensePlate || "",
        data.transportCompany || "",
        data.totalPrice || 0,
        data.pricePerKg || 0,
        data.grossWeight || 0,
        data.tareWeight || 0,
        data.netWeight || 0,
        data.description || "",
        data.id || String(Date.now())
      ];
      sheet.appendRow(row);
      updateStockBalance(data.itemName, data.netWeight, 0);
      autoAddToDataSheet(ss, data.itemName, 2);
      autoAddToDataSheet(ss, data.licensePlate, 4);
      autoAddToDataSheet(ss, data.transportCompany, 3);

      response = { success: true, message: "บันทึกสินค้าเข้าสำเร็จ", id: data.id };
    }

    else if (action === "ADD_STOCK_OUT") {
      const sheet = ss.getSheetByName("สินค้าออก");
      const lastRow = sheet.getLastRow();
      let nextSequence = 1;
      if (lastRow >= 5) {
        const seqCol = sheet.getRange(5, 1, lastRow - 4, 1).getValues();
        const maxSeq = Math.max(0, ...seqCol.map(r => Number(r[0]) || 0));
        nextSequence = maxSeq + 1;
      }
      
      const row = [
        nextSequence,
        data.date || "",
        data.itemName || "",
        data.category || "",
        data.billNumber || "",
        data.licensePlate || "",
        data.transportCompany || "",
        data.amountExcludingVat !== undefined ? data.amountExcludingVat : (data.totalPrice || 0),
        data.pricePerKg || 0,
        data.grossWeight || 0,
        data.tareWeight || 0,
        data.netWeight || 0,
        data.description || "",
        data.id || String(Date.now()),
        data.discount || 0,
        data.vatAmount || 0,
        data.totalPrice || 0,
        data.paymentMethod || ""
      ];
      sheet.appendRow(row);
      updateStockBalance(data.itemName, 0, data.netWeight);
      autoAddToDataSheet(ss, data.itemName, 2);
      autoAddToDataSheet(ss, data.licensePlate, 4);
      autoAddToDataSheet(ss, data.transportCompany, 3);

      response = { success: true, message: "บันทึกสินค้าออกสำเร็จ", id: data.id };
    }

    else if (action === "UPDATE_STOCK_IN" || action === "UPDATE_STOCK_OUT") {
      const isOut = action === "UPDATE_STOCK_OUT";
      const sheetName = isOut ? "สินค้าออก" : "สินค้าเข้า";
      const sheet = ss.getSheetByName(sheetName);
      const lastRow = sheet.getLastRow();
      
      if (lastRow >= 5 && data.id) {
        const dataRows = sheet.getRange(5, 1, lastRow - 4, sheet.getLastColumn()).getValues();
        const headers = sheet.getRange(4, 1, 1, sheet.getLastColumn()).getValues()[0];
        
        const colMap = {};
        headers.forEach((h, i) => colMap[String(h).trim()] = i);
        
        const idIdx = colMap['ID'] !== undefined ? colMap['ID'] : 13;
        
        for (let i = 0; i < dataRows.length; i++) {
          if (String(dataRows[i][idIdx]) === String(data.id)) {
            const rowNum = i + 5;
            
            // Revert old stock balance
            const oldItemName = dataRows[i][colMap['ชื่อสินค้า'] || 2];
            const oldNetWeight = Number(dataRows[i][colMap['น้ำหนักสุทธิ'] || colMap['น้ำหนักออกสุทธิ'] || 11]) || 0;
            
            if (isOut) {
              updateStockBalance(oldItemName, 0, -oldNetWeight);
            } else {
              updateStockBalance(oldItemName, -oldNetWeight, 0);
            }

            // Update row fields
            if (data.date) sheet.getRange(rowNum, (colMap['วันเดือนปี'] || 1) + 1).setValue(data.date);
            if (data.itemName) sheet.getRange(rowNum, (colMap['ชื่อสินค้า'] || 2) + 1).setValue(data.itemName);
            if (data.billNumber !== undefined) sheet.getRange(rowNum, (colMap['เลขที่บิล'] || 4) + 1).setValue(data.billNumber);
            if (data.licensePlate !== undefined) sheet.getRange(rowNum, (colMap['ทะเบียน'] || 5) + 1).setValue(data.licensePlate);
            if (data.transportCompany !== undefined) sheet.getRange(rowNum, (colMap['ลาน (ลูกค้า)'] || colMap['ลาน'] || 6) + 1).setValue(data.transportCompany);
            
            const costCol = colMap['เป็นเงิน (บาท)'] !== undefined ? colMap['เป็นเงิน (บาท)'] : 7;
            if (action === "UPDATE_STOCK_OUT" && data.amountExcludingVat !== undefined) {
              sheet.getRange(rowNum, costCol + 1).setValue(data.amountExcludingVat);
            } else if (data.totalPrice !== undefined) {
              sheet.getRange(rowNum, costCol + 1).setValue(data.totalPrice);
            }
            
            const priceCol = isOut ? colMap['ราคาขาย'] : colMap['ราคารับซื้อ'];
            if (priceCol !== undefined && data.pricePerKg !== undefined) sheet.getRange(rowNum, priceCol + 1).setValue(data.pricePerKg);
            
            const grossCol = isOut ? colMap['ชั่งหลังขึ้น (Gross)'] : colMap['น้ำหนักเข้า'];
            if (grossCol !== undefined && data.grossWeight !== undefined) sheet.getRange(rowNum, grossCol + 1).setValue(data.grossWeight);
            
            const tareCol = isOut ? colMap['ชั่งก่อนขึ้น (Tare)'] : colMap['น้ำหนักออก'];
            if (tareCol !== undefined && data.tareWeight !== undefined) sheet.getRange(rowNum, tareCol + 1).setValue(data.tareWeight);
            
            const netCol = isOut ? colMap['น้ำหนักออกสุทธิ'] : colMap['น้ำหนักสุทธิ'];
            if (netCol !== undefined && data.netWeight !== undefined) sheet.getRange(rowNum, netCol + 1).setValue(data.netWeight);
            
            if (colMap['หมายเหตุ'] !== undefined && data.description !== undefined) sheet.getRange(rowNum, colMap['หมายเหตุ'] + 1).setValue(data.description);
            
            // Income fields for Stock Out
            if (isOut) {
               if (colMap['ส่วนลด'] !== undefined && data.discount !== undefined) sheet.getRange(rowNum, colMap['ส่วนลด'] + 1).setValue(data.discount);
               if (colMap['VAT 7%'] !== undefined && data.vatAmount !== undefined) sheet.getRange(rowNum, colMap['VAT 7%'] + 1).setValue(data.vatAmount);
               if (colMap['ยอดสุทธิ (฿)'] !== undefined && data.totalPrice !== undefined) sheet.getRange(rowNum, colMap['ยอดสุทธิ (฿)'] + 1).setValue(data.totalPrice);
               if (colMap['ช่องทางการรับเงิน'] !== undefined && data.paymentMethod !== undefined) sheet.getRange(rowNum, colMap['ช่องทางการรับเงิน'] + 1).setValue(data.paymentMethod);
            }

            // Apply new stock balance
            if (isOut) {
              updateStockBalance(data.itemName || oldItemName, 0, data.netWeight !== undefined ? data.netWeight : oldNetWeight);
            } else {
              updateStockBalance(data.itemName || oldItemName, data.netWeight !== undefined ? data.netWeight : oldNetWeight, 0);
            }

            break;
          }
        }
      }
      response = { success: true, message: "อัปเดตข้อมูลสำเร็จ" };
    }

    else if (action === "DELETE_STOCK_IN" || action === "DELETE_STOCK_OUT") {
      const isOut = action === "DELETE_STOCK_OUT";
      const sheetName = isOut ? "สินค้าออก" : "สินค้าเข้า";
      const sheet = ss.getSheetByName(sheetName);
      const lastRow = sheet.getLastRow();
      
      if (lastRow >= 5 && data.id) {
        const dataRows = sheet.getRange(5, 1, lastRow - 4, sheet.getLastColumn()).getValues();
        const headers = sheet.getRange(4, 1, 1, sheet.getLastColumn()).getValues()[0];
        
        const colMap = {};
        headers.forEach((h, i) => colMap[String(h).trim()] = i);
        const idIdx = colMap['ID'] !== undefined ? colMap['ID'] : 13;
        
        for (let i = dataRows.length - 1; i >= 0; i--) {
          if (String(dataRows[i][idIdx]) === String(data.id)) {
            const rowData = dataRows[i];
            const oldItemName = rowData[colMap['ชื่อสินค้า'] || 2];
            const oldNetWeight = Number(rowData[colMap['น้ำหนักสุทธิ'] || colMap['น้ำหนักออกสุทธิ'] || 11]) || 0;
            
            // Revert stock balance
            if (isOut) {
              updateStockBalance(oldItemName, 0, -oldNetWeight);
            } else {
              updateStockBalance(oldItemName, -oldNetWeight, 0);
            }

            const rowObj = {};
            headers.forEach((h, idx) => rowObj[h] = rowData[idx]);
            logDeletion(sheetName, data.id, oldItemName, oldNetWeight, rowObj, sheetName);
            sheet.deleteRow(i + 5);
            
            // Renumber remaining sequences
            const remainingRows = sheet.getRange(5, 1, sheet.getLastRow() - 4, 1);
            const sequences = remainingRows.getValues();
            for (let j = 0; j < sequences.length; j++) {
              sequences[j][0] = j + 1;
            }
            remainingRows.setValues(sequences);
            break;
          }
        }
      }
      response = { success: true, message: "ลบข้อมูลสำเร็จ" };
    }

    else if (action === "ADD_MASTER_DATA") {
      const colIndex = Number(data.colIndex); // 3=ขนส่ง, 4=ทะเบียน, 5=โควต้า, 6=สาเหตุ
      if (colIndex >= 1 && data.value) {
        autoAddToDataSheet(ss, data.value, colIndex);
        response = { success: true, message: "เพิ่มข้อมูลสำเร็จ" };
      }
    }

    else if (action === "UPDATE_MASTER_DATA") {
      const colIndex = Number(data.colIndex);
      const oldValue = data.oldValue;
      const newValue = data.newValue;
      const sheet = ss.getSheetByName("Data");
      if (sheet && colIndex >= 1 && oldValue && newValue) {
        const lastRow = sheet.getLastRow();
        if (lastRow >= 2) {
          const vals = sheet.getRange(2, colIndex, lastRow - 1, 1).getValues();
          for (let i = 0; i < vals.length; i++) {
            if (String(vals[i][0]) === String(oldValue)) {
              sheet.getRange(i + 2, colIndex).setValue(newValue);
              break;
            }
          }
        }
        response = { success: true, message: "แก้ไขข้อมูลสำเร็จ" };
      }
    }

    else if (action === "DELETE_MASTER_DATA") {
      const colIndex = Number(data.colIndex);
      const value = data.value;
      const sheet = ss.getSheetByName("Data");
      if (sheet && colIndex >= 1 && value) {
        const lastRow = sheet.getLastRow();
        if (lastRow >= 2) {
          const vals = sheet.getRange(2, colIndex, lastRow - 1, 1).getValues();
          for (let i = vals.length - 1; i >= 0; i--) {
            if (String(vals[i][0]) === String(value)) {
              sheet.getRange(i + 2, colIndex).clear();
              // ดันแถวที่ว่างขึ้นมา (ถ้าต้องการ) หรือแค่เคลียร์ค่า
              break;
            }
          }
        }
        response = { success: true, message: "ลบข้อมูลสำเร็จ" };
      }
    }

    else if (action === "ADD_EMPLOYEE") {
      autoAddToDataSheet(ss, data.name, 1);
      // เก็บ details เพิ่มเติมใน sheet รายละเอียดพนักงาน
      saveEmployeeDetails(ss, data);
      response = { success: true, message: "เพิ่มพนักงานสำเร็จ" };
    }

    else if (action === "UPDATE_EMPLOYEE") {
      const sheet = ss.getSheetByName("Data");
      if (sheet && data.oldName && data.newName) {
        const vals = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues();
        for (let i = 0; i < vals.length; i++) {
          if (String(vals[i][0]) === String(data.oldName)) {
            sheet.getRange(i + 2, 1).setValue(data.newName);
            break;
          }
        }
        // อัปเดต details (key = newName)
        saveEmployeeDetails(ss, { ...data, name: data.newName });
        response = { success: true, message: "แก้ไขชื่อพนักงานสำเร็จ" };
      }
    }

    else if (action === "DELETE_EMPLOYEE") {
      const sheet = ss.getSheetByName("Data");
      if (sheet && data.name) {
        const lastRow = sheet.getLastRow();
        if (lastRow >= 2) {
          const vals = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
          for (let i = vals.length - 1; i >= 0; i--) {
            if (String(vals[i][0]) === String(data.name)) {
              // ลบแถวออกเลย (ไม่ใช่แค่ clear) เพื่อไม่ให้เกิดแถวว่างที่ทำให้นับจำนวนพนักงานผิด
              sheet.deleteRow(i + 2);
              break;
            }
          }
        }
        response = { success: true, message: "ลบชื่อพนักงานสำเร็จ" };
      }
    }

    else if (action === "ADD_EMPLOYEE_STAT") {
      const sheet = ss.getSheetByName("สถิติวันทำงาน");
      const lastRow = sheet.getLastRow();
      let nextSequence = 1;
      if (lastRow >= 5) {
        const seqCol = sheet.getRange(5, 1, lastRow - 4, 1).getValues();
        const maxSeq = Math.max(0, ...seqCol.map(r => Number(r[0]) || 0));
        nextSequence = maxSeq + 1;
      }
      
      const row = [
        nextSequence,
        data.month || "",
        data.employeeName || "",
        data.daysWorked || 0,
        data.otPay || 0,
        data.performance || "",
        data.totalPay || 0,
        data.id || ("empstat-" + Date.now())
      ];
      sheet.appendRow(row);
      response = { success: true, message: "บันทึกสถิติพนักงานสำเร็จ" };
    }

    else if (action === "UPDATE_EMPLOYEE_STAT") {
      const sheet = ss.getSheetByName("สถิติวันทำงาน");
      const lastRow = sheet.getLastRow();
      if (lastRow >= 5 && data.id) {
        const dataRows = sheet.getRange(5, 1, lastRow - 4, sheet.getLastColumn()).getValues();
        const idIdx = 7; // คอลัมน์ H
        for (let i = 0; i < dataRows.length; i++) {
          if (String(dataRows[i][idIdx]) === String(data.id)) {
            const rowNum = i + 5;
            sheet.getRange(rowNum, 2).setValue(data.month);
            sheet.getRange(rowNum, 3).setValue(data.employeeName);
            sheet.getRange(rowNum, 4).setValue(data.daysWorked);
            sheet.getRange(rowNum, 5).setValue(data.otPay);
            sheet.getRange(rowNum, 6).setValue(data.performance);
            sheet.getRange(rowNum, 7).setValue(data.totalPay);
            break;
          }
        }
      }
      response = { success: true, message: "อัปเดตสถิติสำเร็จ" };
    }

    else if (action === "DELETE_EMPLOYEE_STAT") {
      const sheet = ss.getSheetByName("สถิติวันทำงาน");
      const lastRow = sheet.getLastRow();
      if (lastRow >= 5 && data.id) {
        const dataRows = sheet.getRange(5, 1, lastRow - 4, sheet.getLastColumn()).getValues();
        const headers = sheet.getRange(4, 1, 1, sheet.getLastColumn()).getValues()[0];
        const idIdx = 7; // ID
        for (let i = dataRows.length - 1; i >= 0; i--) {
          if (String(dataRows[i][idIdx]) === String(data.id)) {
            const rowData = dataRows[i];
            const rowObj = {};
            headers.forEach((h, idx) => rowObj[h] = rowData[idx]);
            logDeletion('สถิติวันทำงาน', data.id, rowData[2], rowData[6], rowObj, 'สถิติวันทำงาน');
            sheet.deleteRow(i + 5);
            // Renumber remaining sequences
            if (sheet.getLastRow() >= 5) {
              const remRange = sheet.getRange(5, 1, sheet.getLastRow() - 4, 1);
              const seqs = remRange.getValues();
              for (let j = 0; j < seqs.length; j++) { seqs[j][0] = j + 1; }
              remRange.setValues(seqs);
            }
            break;
          }
        }
      }
      response = { success: true, message: "ลบสถิติสำเร็จ" };
    }

    else if (action === "UPDATE_API_URL") {
      const sheet = ss.getSheetByName("Setup");
      if (sheet && data.url) {
        let found = false;
        const lastRow = sheet.getLastRow();
        if (lastRow >= 2) {
          const vals = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
          for (let i = 0; i < vals.length; i++) {
            if (String(vals[i][0]) === 'API_URL') {
              sheet.getRange(i + 2, 2).setValue(data.url);
              found = true;
              break;
            }
          }
        }
        if (!found) {
          sheet.appendRow(['API_URL', data.url]);
        }
        response = { success: true, message: "อัปเดต API URL สำเร็จ" };
      }
    }

    else if (action === "UPDATE_SETUP_CONFIG") {
      const sheet = ss.getSheetByName("Setup");
      if (sheet && data && typeof data === 'object') {
        const lastRow = sheet.getLastRow();
        const existingKeys = {};
        if (lastRow >= 2) {
          const vals = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
          for (let i = 0; i < vals.length; i++) {
            const key = String(vals[i][0]).trim();
            existingKeys[key] = i + 2;
          }
        }
        
        Object.keys(data).forEach(key => {
          const val = String(data[key]);
          if (existingKeys[key]) {
            sheet.getRange(existingKeys[key], 2).setValue(val);
          } else {
            sheet.appendRow([key, val]);
          }
        });
        response = { success: true, message: "อัปเดตการตั้งค่าระบบสำเร็จ" };
      }
    }

    else if (action === "RESET_TO_EMPTY_DATABASE") {
      resetToEmptyDatabase();
      response = { success: true, message: "รีเซ็ตตารางข้อมูลทั้งหมดสำหรับลูกค้าใหม่สำเร็จ" };
    }

    else if (action === "EMPTY_TRASH") {
      const sheet = ss.getSheetByName("ถังขยะ");
      if (sheet) {
        const lastRow = sheet.getLastRow();
        if (lastRow >= 5) {
          sheet.deleteRows(5, lastRow - 4);
        }
        response = { success: true, message: "ล้างถังขยะเรียบร้อยแล้ว" };
      }
    }

    else if (action === "PERMANENT_DELETE_TRASH_RECORD") {
      const sheet = ss.getSheetByName("ถังขยะ");
      if (sheet && data.id) {
        const lastRow = sheet.getLastRow();
        if (lastRow >= 5) {
          const vals = sheet.getRange(5, 3, lastRow - 4, 1).getValues(); // ID is col 3
          for (let i = vals.length - 1; i >= 0; i--) {
            if (String(vals[i][0]) === String(data.id)) {
              sheet.deleteRow(i + 5);
              break;
            }
          }
        }
        response = { success: true, message: "ลบข้อมูลถาวรสำเร็จ" };
      }
    }

    else if (action === "UPDATE_STOCK_ITEM_DETAILS") {
      const sheet = ss.getSheetByName("สินค้าคงเหลือ");
      const uuid = String(data.id);
      const lastRow = sheet.getLastRow();
      const lastCol = sheet.getLastColumn();
      
      if (lastRow >= 5) {
        const headers = sheet.getRange(4, 1, 1, lastCol).getValues()[0];
        const colMap = {};
        headers.forEach((h, i) => colMap[String(h).trim()] = i);
        
        const nameIdx = colMap['ชื่อสินค้า'] !== undefined ? colMap['ชื่อสินค้า'] : 0;
        const catIdx = colMap['หมวดหมู่สินค้า'] !== undefined ? colMap['หมวดหมู่สินค้า'] : 1;
        const unitIdx = colMap['หน่วย'] !== undefined ? colMap['หน่วย'] : -1;
        const prevIdx = colMap['ยกมาเดือนก่อน'] !== undefined ? colMap['ยกมาเดือนก่อน'] : 2;
        const inIdx = colMap['รับ'] !== undefined ? colMap['รับ'] : 3;
        const outIdx = colMap['จ่าย'] !== undefined ? colMap['จ่าย'] : 4;
        const balanceIdx = colMap['คงเหลือ'] !== undefined ? colMap['คงเหลือ'] : 5;
        const minIdx = colMap['สต๊อกขั้นต่ำ'] !== undefined ? colMap['สต๊อกขั้นต่ำ'] : 6;
        const statusIdx = colMap['คำเตือน'] !== undefined ? colMap['คำเตือน'] : 7;
        const updateIdx = colMap['อัปเดตล่าสุด'] !== undefined ? colMap['อัปเดตล่าสุด'] : -1;
        const idIdx = colMap['ID'] !== undefined ? colMap['ID'] : (lastCol - 1);
        
        const dataRows = sheet.getRange(5, 1, lastRow - 4, lastCol).getValues();
        let foundRow = -1;

        for (let i = 0; i < dataRows.length; i++) {
          const rowId = String(dataRows[i][idIdx]);
          if (rowId === uuid || ("item-" + i) === uuid) {
            foundRow = i + 5;
            break;
          }
        }
        
        if (foundRow !== -1) {
          const rowData = dataRows[foundRow - 5];
          const newName = data.name || rowData[nameIdx];
          const newCat = data.category || rowData[catIdx];
          const newUnit = data.unit || (unitIdx !== -1 ? rowData[unitIdx] : "กก.");
          const newMin = data.minStock !== undefined ? Number(data.minStock) : Number(rowData[minIdx]);
          const newPrev = data.prevBalance !== undefined ? Number(data.prevBalance) : Number(rowData[prevIdx]);
          
          const totalIn = Number(rowData[inIdx]) || 0;
          const totalOut = Number(rowData[outIdx]) || 0;
          const currentBalance = newPrev + totalIn - totalOut;
          const status = currentBalance <= 0 ? 'สินค้าหมด' : (currentBalance <= newMin ? 'ใกล้หมด' : 'ปกติ');
          
          sheet.getRange(foundRow, nameIdx + 1).setValue(newName);
          sheet.getRange(foundRow, catIdx + 1).setValue(newCat);
          if (unitIdx !== -1) sheet.getRange(foundRow, unitIdx + 1).setValue(newUnit);
          sheet.getRange(foundRow, prevIdx + 1).setValue(newPrev);
          sheet.getRange(foundRow, balanceIdx + 1).setValue(currentBalance);
          sheet.getRange(foundRow, minIdx + 1).setValue(newMin);
          sheet.getRange(foundRow, statusIdx + 1).setValue(status);
          if (updateIdx !== -1) {
            const now = Utilities.formatDate(new Date(), "GMT+7", "dd/MM/yyyy | HH:mm:ss");
            sheet.getRange(foundRow, updateIdx + 1).setValue(now);
          }
          
          const finalId = data.newId ? data.newId : uuid;
          if (String(rowData[idIdx]).includes('สินค้าหมด') || String(rowData[idIdx]) === '' || uuid.startsWith('item-') || data.newId) {
             sheet.getRange(foundRow, idIdx + 1).setValue(finalId.startsWith('item-') ? `stock-${finalId.split('-')[1]}` : finalId);
          }
          response = { success: true, message: `อัปเดตข้อมูล ${newName} สำเร็จ` };
        } else {
          response = { success: false, message: "ไม่พบสินค้าที่จะแก้ไข" };
        }
      }
    }

    else if (action === "ADD_STOCK_ITEM") {
      const sheet = ss.getSheetByName("สินค้าคงเหลือ");
      if (sheet) {
        let exists = false;
        const lastRow = sheet.getLastRow();
        const lastCol = sheet.getLastColumn();
        const headers = sheet.getRange(4, 1, 1, lastCol).getValues()[0];
        const colMap = {};
        headers.forEach((h, i) => colMap[String(h).trim()] = i);
        
        if (lastRow >= 5) {
          const nameIdx = colMap['ชื่อสินค้า'] !== undefined ? colMap['ชื่อสินค้า'] : 0;
          const dataVals = sheet.getRange(5, nameIdx + 1, lastRow - 4, 1).getValues();
          for (let i = 0; i < dataVals.length; i++) {
            if (String(dataVals[i][0]).toLowerCase() === String(data.name).toLowerCase()) {
              exists = true;
              // If it already exists (maybe created implicitly by updateStockBalance), update its ID just in case
              const idIdx = colMap['ID'] !== undefined ? colMap['ID'] : (lastCol - 1);
              const currentId = sheet.getRange(i + 5, idIdx + 1).getValue();
              if (!currentId || currentId.toString().startsWith("stock-")) {
                 sheet.getRange(i + 5, idIdx + 1).setValue(data.id || ("stock-" + Date.now()));
              }
              break;
            }
          }
        }

        if (!exists) {
          const newRow = new Array(lastCol).fill("");
          newRow[colMap['ชื่อสินค้า'] || 0] = data.name || "";
          newRow[colMap['หมวดหมู่สินค้า'] || 1] = data.category || "";
          newRow[colMap['หน่วย'] !== -1 ? colMap['หน่วย'] : 2] = data.unit || "กก.";
          newRow[colMap['ยกมาเดือนก่อน'] || 2] = data.prevBalance || 0;
          newRow[colMap['รับ'] || 3] = 0;
          newRow[colMap['จ่าย'] || 4] = 0;
          newRow[colMap['คงเหลือ'] || 5] = data.prevBalance || 0;
          newRow[colMap['สต๊อกขั้นต่ำ'] || 6] = data.minStock || 1;
          newRow[colMap['คำเตือน'] || 7] = (data.prevBalance || 0) <= 0 ? 'สินค้าหมด' : 'ปกติ';
          newRow[colMap['ID'] || (lastCol - 1)] = data.id || ("stock-" + Date.now());
          
          sheet.appendRow(newRow);
        }
        response = { success: true, message: `เพิ่มสินค้า ${data.name} สำเร็จ` };
      }
    }

    else if (action === "DELETE_STOCK_ITEM") {
      const sheet = ss.getSheetByName("สินค้าคงเหลือ");
      if (sheet && data.id) {
        const lastRow = sheet.getLastRow();
        const lastCol = sheet.getLastColumn();
        if (lastRow >= 5) {
          const headers = sheet.getRange(4, 1, 1, lastCol).getValues()[0];
          const colMap = {};
          headers.forEach((h, i) => colMap[String(h).trim()] = i);
          const idIdx = colMap['ID'] !== undefined ? colMap['ID'] : (lastCol - 1);
          
          const vals = sheet.getRange(5, idIdx + 1, lastRow - 4, 1).getValues();
          for (let i = vals.length - 1; i >= 0; i--) {
            if (String(vals[i][0]) === String(data.id)) {
              const rowData = sheet.getRange(i + 5, 1, 1, lastCol).getValues()[0];
              const rowObj = {};
              headers.forEach((h, idx) => rowObj[h] = rowData[idx]);
              logDeletion('สินค้าคงเหลือ', data.id, rowData[0], rowData[6], rowObj, 'สินค้าคงเหลือ');
              sheet.deleteRow(i + 5);
              break;
            }
          }
        }
        response = { success: true, message: "ลบสินค้าสำเร็จ" };
      }
    }

    else if (action === "INITIALIZE_DATABASE") {
      setupDatabase();
      response = { success: true, message: "สร้าง/อัปเดตโครงสร้างตารางสำเร็จ" };
    }

    else if (action === "CLEAR_ALL_DATA") {
      const sheetNames = ["สินค้าเข้า", "สินค้าออก", "สถิติวันทำงาน", "รายรับ", "รายจ่าย"];
      sheetNames.forEach(name => {
        const sheet = ss.getSheetByName(name);
        if (sheet && sheet.getLastRow() > 4) {
          sheet.deleteRows(5, sheet.getLastRow() - 4);
        }
      });
      response = { success: true, message: "ล้างข้อมูลทั้งหมดสำเร็จ" };
    }

    else if (action === "ADD_TRANSACTION") {
      const sheetName = data.type === 'income' ? 'รายรับ' : 'รายจ่าย';
      const sheet = ss.getSheetByName(sheetName);
      const lastRow = sheet.getLastRow();
      let nextSequence = 1;
      if (lastRow >= 5) {
        const seqCol = sheet.getRange(5, 1, lastRow - 4, 1).getValues();
        const maxSeq = Math.max(0, ...seqCol.map(r => Number(r[0]) || 0));
        nextSequence = maxSeq + 1;
      }
      
      const row = [
        nextSequence,
        data.date || "",
        data.category || "",
        data.description || "",
        data.supplier || "",
        data.documentType || "",
        data.documentNumber || "",
        data.amountExcludingVat || data.amount,
        data.vatAmount || 0,
        data.amount || 0,
        data.note || "", // หมายเหตุ
        data.id || String(Date.now()),
        data.discount || 0,
        data.withholdingTaxPercent || 0,
        data.withholdingTaxAmount || 0,
        data.items ? JSON.stringify(data.items) : "[]",
        data.paymentMethod || "",
        data.isVatInclusive ? "รวม VAT" : (data.hasVat ? "แยก VAT" : "ไม่มี VAT")
      ];
      sheet.appendRow(row);
      response = { success: true, message: "บันทึกรายการสำเร็จ" };
    }

    else if (action === "UPDATE_TRANSACTION") {
      const sheetName = data.type === 'income' ? 'รายรับ' : 'รายจ่าย';
      const sheet = ss.getSheetByName(sheetName);
      const lastRow = sheet.getLastRow();
      if (lastRow >= 5 && data.id) {
        const dataRows = sheet.getRange(5, 1, lastRow - 4, sheet.getLastColumn()).getValues();
        const idIdx = 11; // คอลัมน์ L
        for (let i = 0; i < dataRows.length; i++) {
          if (String(dataRows[i][idIdx]) === String(data.id)) {
            const rowNum = i + 5;
            sheet.getRange(rowNum, 2).setValue(data.date);
            sheet.getRange(rowNum, 3).setValue(data.category);
            sheet.getRange(rowNum, 4).setValue(data.description);
            sheet.getRange(rowNum, 5).setValue(data.supplier);
            sheet.getRange(rowNum, 6).setValue(data.documentType);
            sheet.getRange(rowNum, 7).setValue(data.documentNumber);
            sheet.getRange(rowNum, 8).setValue(data.amountExcludingVat || data.amount);
            sheet.getRange(rowNum, 9).setValue(data.vatAmount || 0);
            sheet.getRange(rowNum, 10).setValue(data.amount);
            sheet.getRange(rowNum, 11).setValue(data.note || "");
            // rowNum 12 is ID, skipping that
            sheet.getRange(rowNum, 13).setValue(data.discount || 0);
            sheet.getRange(rowNum, 14).setValue(data.withholdingTaxPercent || 0);
            sheet.getRange(rowNum, 15).setValue(data.withholdingTaxAmount || 0);
            sheet.getRange(rowNum, 16).setValue(data.items ? JSON.stringify(data.items) : "[]");
            sheet.getRange(rowNum, 17).setValue(data.paymentMethod || "");
            sheet.getRange(rowNum, 18).setValue(data.isVatInclusive ? "รวม VAT" : (data.hasVat ? "แยก VAT" : "ไม่มี VAT"));
            break;
          }
        }
      }
      response = { success: true, message: "อัปเดตรายการสำเร็จ" };
    }

    else if (action === "REPAIR_DATABASE") {
      repairDatabase();
      response = { success: true, message: "ปรับปรุงและซ่อมแซมโครงสร้างตารางสำเร็จ" };
    }

    else if (action === "RESET_DATABASE") {
      resetAllData();
      response = { success: true, message: "รีเซ็ตข้อมูลทั้งหมดเรียบร้อยแล้ว ทุกอย่างกลับเป็นค่าเริ่มต้น" };
    }

    else if (action === "AUDIT_DATABASE") {
      const issues = auditDatabaseConsistency();
      response = { success: true, issues: issues, count: issues.length };
    }

    else if (action === "DELETE_TRANSACTION") {
      const sheetName = data.type === 'income' ? 'รายรับ' : 'รายจ่าย';
      const sheet = ss.getSheetByName(sheetName);
      const lastRow = sheet.getLastRow();
      let deleted = false;
      
      if (lastRow >= 5 && data.id) {
        const dataRows = sheet.getRange(5, 1, lastRow - 4, sheet.getLastColumn()).getValues();
        const headers = sheet.getRange(4, 1, 1, sheet.getLastColumn()).getValues()[0];
        const idIdx = 11; // Column L
        
        for (let i = dataRows.length - 1; i >= 0; i--) {
          if (String(dataRows[i][idIdx]) === String(data.id)) {
            const rowData = dataRows[i];
            const rowObj = {};
            headers.forEach((h, idx) => rowObj[h] = rowData[idx]);
            
            // Log to Trash
            logDeletion(
              data.type === 'income' ? 'รายรับ' : 'รายจ่าย',
              data.id,
              rowObj['รายละเอียด/อ้างอิง'] || rowObj['รายละเอียด/ร้านค้า'] || "",
              rowObj['ยอดสุทธิ (฿)'] || 0,
              rowObj,
              sheetName
            );
            
            sheet.deleteRow(i + 5);
            deleted = true;
            // Renumber remaining sequences
            if (sheet.getLastRow() >= 5) {
              const remRange = sheet.getRange(5, 1, sheet.getLastRow() - 4, 1);
              const seqs = remRange.getValues();
              for (let j = 0; j < seqs.length; j++) { seqs[j][0] = j + 1; }
              remRange.setValues(seqs);
            }
            break;
          }
        }
      }
      
      // Linked Deletion: If we delete a transaction, try to delete linked stock record if any
      if (data.id) {
        // Try 'สินค้าเข้า'
        const sheetIn = ss.getSheetByName('สินค้าเข้า');
        if (sheetIn) {
          const lRowIn = sheetIn.getLastRow();
          if (lRowIn >= 5) {
            const valsIn = sheetIn.getRange(5, 14, lRowIn - 4, 1).getValues(); // Col N
            for (let i = valsIn.length - 1; i >= 0; i--) {
              if (String(valsIn[i][0]) === String(data.id)) {
                // Get data to revert balance before deleting
                const rData = sheetIn.getRange(i+5, 1, 1, sheetIn.getLastColumn()).getValues()[0];
                updateStockBalance(rData[2], -rData[11], 0); // Revert In (Col L)
                
                logDeletion('สินค้าเข้า (Linked)', data.id, rData[2], rData[11], rData, 'สินค้าเข้า');
                sheetIn.deleteRow(i + 5);
                break;
              }
            }
          }
        }
        // Try 'สินค้าออก'
        const sheetOut = ss.getSheetByName('สินค้าออก');
        if (sheetOut) {
          const lRowOut = sheetOut.getLastRow();
          if (lRowOut >= 5) {
            const valsOut = sheetOut.getRange(5, 12, lRowOut - 4, 1).getValues(); // Col L
            for (let i = valsOut.length - 1; i >= 0; i--) {
              if (String(valsOut[i][0]) === String(data.id)) {
                const rData = sheetOut.getRange(i+5, 1, 1, sheetOut.getLastColumn()).getValues()[0];
                updateStockBalance(rData[2], 0, -rData[9]); // Revert Out (Col J)
                
                logDeletion('สินค้าออก (Linked)', data.id, rData[2], rData[9], rData, 'สินค้าออก');
                sheetOut.deleteRow(i + 5);
                break;
              }
            }
          }
        }
      }
      
      response = { success: true, message: "ลบรายการและข้อมูลที่เกี่ยวข้องสำเร็จ" };
    }

    else if (action === "SAVE_DRAFT") {
      const type = data.type === 'income' ? 'income' : 'expense';
      const sheetName = type === 'income' ? "ร่างรายรับ" : "ร่างรายจ่าย";
      
      let sheetDraft = ss.getSheetByName(sheetName);
      if (!sheetDraft) {
        sheetDraft = ss.insertSheet(sheetName);
        sheetDraft.getRange("A1:E1").setValues([["ID", "ชื่อร่าง", "วันที่บันทึก", "ผู้บันทึก", "ข้อมูล (JSON)"]])
          .setFontWeight("bold").setBackground(type === 'income' ? "#d9ead3" : "#fff2cc")
          .setBorder(true, true, true, true, true, true);
        sheetDraft.setFrozenRows(1);
      }
      const draftId = data.id || ("draft-" + Date.now());
      const draftName = data.name || (type === 'income' ? "ร่างรายรับ" : "ร่างรายจ่าย");
      const savedAt = Utilities.formatDate(new Date(), "GMT+7", "dd/MM/yyyy HH:mm:ss");
      const draftJson = JSON.stringify(data.formData || {});

      // ถ้ามี ID เดิม ให้อัปเดต ไม่งั้นเพิ่มแถวใหม่
      const lastRow = sheetDraft.getLastRow();
      let found = false;
      if (lastRow >= 2) {
        const ids = sheetDraft.getRange(2, 1, lastRow - 1, 1).getValues();
        for (let i = 0; i < ids.length; i++) {
          if (String(ids[i][0]) === String(draftId)) {
            sheetDraft.getRange(i + 2, 2).setValue(draftName);
            sheetDraft.getRange(i + 2, 3).setValue(savedAt);
            sheetDraft.getRange(i + 2, 5).setValue(draftJson);
            found = true;
            break;
          }
        }
      }
      if (!found) {
        sheetDraft.appendRow([draftId, draftName, savedAt, data.savedBy || "", draftJson]);
      }
      response = { success: true, message: "บันทึกร่างสำเร็จ", id: draftId };
    }

    else if (action === "GET_DRAFTS") {
      const type = data.type === 'income' ? 'income' : 'expense';
      const drafts = fetchDraftsHelper(type);
      response = { success: true, drafts };
    }

    else if (action === "DELETE_DRAFT") {
      const type = data.type === 'income' ? 'income' : 'expense';
      const sheetName = type === 'income' ? "ร่างรายรับ" : "ร่างรายจ่าย";
      const sheetDraft = ss.getSheetByName(sheetName);
      if (sheetDraft && data.id) {
        const lastRow = sheetDraft.getLastRow();
        if (lastRow >= 2) {
          const ids = sheetDraft.getRange(2, 1, lastRow - 1, 1).getValues();
          for (let i = ids.length - 1; i >= 0; i--) {
            if (String(ids[i][0]) === String(data.id)) {
              sheetDraft.deleteRow(i + 2);
              break;
            }
          }
        }
      }
      response = { success: true, message: "ลบร่างสำเร็จ" };
    }


    else if (action === "UPDATE_STOCK_RECORD") {
      const sheetName = data.type === 'in' ? 'สินค้าเข้า' : 'สินค้าออก';
      const sheet = ss.getSheetByName(sheetName);
      const lastRow = sheet.getLastRow();
      
      if (lastRow >= 5 && data.id) {
        const idColIdx = data.type === 'in' ? 14 : 12; // Column N or L
        const vals = sheet.getRange(5, idColIdx, lastRow - 4, 1).getValues();
        let foundRow = -1;
        for (let i = 0; i < vals.length; i++) {
          if (String(vals[i][0]) === String(data.id)) {
            foundRow = i + 5;
            break;
          }
        }
        
        if (foundRow !== -1) {
          // Get old data for balance reversal
          const oldData = sheet.getRange(foundRow, 1, 1, sheet.getLastColumn()).getValues()[0];
          const oldItemName = oldData[2]; // Column C
          const oldNetWeight = oldData[data.type === 'in' ? 11 : 9]; // Column L or J
          
          // Revert old balance
          if (data.type === 'in') updateStockBalance(oldItemName, -oldNetWeight, 0);
          else updateStockBalance(oldItemName, 0, -oldNetWeight);
          
          // Update record
          sheet.getRange(foundRow, 2).setValue(data.date || data.loadDate);
          sheet.getRange(foundRow, 3).setValue(data.itemName);
          sheet.getRange(foundRow, 5).setValue(data.billNumber || "");
          sheet.getRange(foundRow, 6).setValue(data.licensePlate || "");
          sheet.getRange(foundRow, 7).setValue(data.transportCompany || "");
          
          if (data.type === 'in') {
            sheet.getRange(foundRow, 8).setValue(data.totalPrice || 0);
            sheet.getRange(foundRow, 9).setValue(data.pricePerKg || 0);
            sheet.getRange(foundRow, 10).setValue(data.grossWeight || 0);
            sheet.getRange(foundRow, 11).setValue(data.tareWeight || 0);
            sheet.getRange(foundRow, 12).setValue(data.netWeight || 0);
            sheet.getRange(foundRow, 13).setValue(data.description || "");
            // Apply new balance
            updateStockBalance(data.itemName, data.netWeight, 0);
          } else {
            sheet.getRange(foundRow, 8).setValue(data.totalPrice || 0);
            sheet.getRange(foundRow, 9).setValue(data.pricePerKg || 0);
            sheet.getRange(foundRow, 10).setValue(data.netWeight || 0);
            sheet.getRange(foundRow, 11).setValue(data.description || "");
            // Apply new balance
            updateStockBalance(data.itemName, 0, data.netWeight);
          }
          
          response = { success: true, message: "อัปเดตประวัติสำเร็จ" };
        }
      }
    }

    else if (action === "DELETE_STOCK_RECORD") {
      const sheetName = data.type === 'in' ? 'สินค้าเข้า' : 'สินค้าออก';
      const sheet = ss.getSheetByName(sheetName);
      const lastRow = sheet.getLastRow();
      
      if (lastRow >= 5 && data.id) {
        const idColIdx = data.type === 'in' ? 14 : 12; // Column N or L
        const vals = sheet.getRange(5, idColIdx, lastRow - 4, 1).getValues();
        const headers = sheet.getRange(4, 1, 1, sheet.getLastColumn()).getValues()[0];
        let foundRow = -1;
        
        for (let i = vals.length - 1; i >= 0; i--) {
          if (String(vals[i][0]) === String(data.id)) {
            foundRow = i + 5;
            break;
          }
        }
        
        if (foundRow !== -1) {
          const rowData = sheet.getRange(foundRow, 1, 1, sheet.getLastColumn()).getValues()[0];
          const rowObj = {};
          headers.forEach((h, idx) => rowObj[h] = rowData[idx]);
          
          const itemName = rowData[2];
          const netWeight = rowData[data.type === 'in' ? 11 : 9]; // Column L or J
          
          // Revert balance
          if (data.type === 'in') updateStockBalance(itemName, -netWeight, 0);
          else updateStockBalance(itemName, 0, -netWeight);
          
          // Log to Trash
          logDeletion(
            data.type === 'in' ? 'สินค้าเข้า' : 'สินค้าออก',
            data.id,
            itemName,
            netWeight,
            rowObj,
            sheetName
          );
          
          // Delete row
          sheet.deleteRow(foundRow);
          
          // Linked Deletion: If we delete a stock record, also delete linked transaction
          const linkedSheetName = data.type === 'in' ? 'รายจ่าย' : 'รายรับ';
          const lSheet = ss.getSheetByName(linkedSheetName);
          if (lSheet) {
            const lLastRow = lSheet.getLastRow();
            if (lLastRow >= 5) {
              const lVals = lSheet.getRange(5, 12, lLastRow - 4, 1).getValues(); // Col L is ID
              for (let j = lVals.length - 1; j >= 0; j--) {
                if (String(lVals[j][0]) === String(data.id)) {
                  const lData = lSheet.getRange(j+5, 1, 1, lSheet.getLastColumn()).getValues()[0];
                  logDeletion(linkedSheetName + ' (Linked)', data.id, lData[3], lData[9], lData, linkedSheetName);
                  lSheet.deleteRow(j + 5);
                  break;
                }
              }
            }
          }
        }
      }
      response = { success: true, message: "ลบรายการและข้อมูลการเงินที่เกี่ยวข้องสำเร็จ" };
    }

  } catch (e) {
    response = { success: false, message: e.toString() };
  } finally {
    lock.releaseLock();
  }

  return ContentService.createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);
}

function getStocksData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('สินค้าคงเหลือ');
  if (!sheet) return [];

  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  if (lastRow < 5) return [];

  const headers = sheet.getRange(4, 1, 1, lastCol).getValues()[0];
  const colMap = {};
  headers.forEach((h, i) => colMap[String(h).trim()] = i);

  const data = sheet.getRange(5, 1, lastRow - 4, lastCol).getValues();
  const stocks = [];

  data.forEach((row, index) => {
    const idIdx = colMap['ID'] !== undefined ? colMap['ID'] : (lastCol - 1);
    const nameIdx = colMap['ชื่อสินค้า'] !== undefined ? colMap['ชื่อสินค้า'] : 0;
    const catIdx = colMap['หมวดหมู่สินค้า'] !== undefined ? colMap['หมวดหมู่สินค้า'] : 1;
    const unitIdx = colMap['หน่วย'] !== undefined ? colMap['หน่วย'] : -1;
    const qtyIdx = colMap['คงเหลือ'] !== undefined ? colMap['คงเหลือ'] : 5;
    const minIdx = colMap['สต๊อกขั้นต่ำ'] !== undefined ? colMap['สต๊อกขั้นต่ำ'] : 6;
    const statusIdx = colMap['คำเตือน'] !== undefined ? colMap['คำเตือน'] : 7;
    const updateIdx = colMap['อัปเดตล่าสุด'] !== undefined ? colMap['อัปเดตล่าสุด'] : -1;
    const prevIdx = colMap['ยกมาเดือนก่อน'] !== undefined ? colMap['ยกมาเดือนก่อน'] : 2;
    const inIdx = colMap['รับ'] !== undefined ? colMap['รับ'] : 3;
    const outIdx = colMap['จ่าย'] !== undefined ? colMap['จ่าย'] : 4;

    let id = String(row[idIdx] || "");
    const reserved = ['สินค้าหมด', 'ปกติ', 'ใกล้หมด'];
    if (!id || reserved.includes(id)) {
      id = "item-" + index;
    }

    stocks.push({
      id: id,
      name: String(row[nameIdx] || ""),
      category: String(row[catIdx] || ""),
      unit: unitIdx !== -1 ? String(row[unitIdx] || "กก.") : "กก.",
      prevBalance: Number(row[prevIdx]) || 0,
      in: Number(row[inIdx]) || 0,
      out: Number(row[outIdx]) || 0,
      quantity: Number(row[qtyIdx]) || 0,
      minStock: Number(row[minIdx]) || 0,
      status: String(row[statusIdx] || ""),
      lastUpdated: updateIdx !== -1 && row[updateIdx] ? String(row[updateIdx]) : ""
    });
  });

  return stocks;
}

function getColumnData(ss, sheetName, colIndex) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  const data = sheet.getRange(2, colIndex, lastRow - 1, 1).getValues();
  return data.map(r => r[0]).filter(v => v !== "");
}

function getSheetRows(ss, sheetName) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];
  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  if (lastRow < 5) return [];
  const headers = sheet.getRange(4, 1, 1, lastCol).getValues()[0];
  const data = sheet.getRange(5, 1, lastRow - 4, lastCol).getValues();
  return data.map(row => {
    const obj = {};
    headers.forEach((h, i) => {
      let val = row[i];
      // แปลง JavaScript Date Object (ที่มาจาก Google Sheets) ให้เป็น YYYY-MM-DD string
      // เพื่อป้องกันปัญหาวันที่เลื่อน/แสดงผิดใน Frontend
      if (val instanceof Date) {
        const tzOffset = 7 * 60; // GMT+7
        const localMs = val.getTime() + tzOffset * 60 * 1000;
        const d = new Date(localMs);
        const yyyy = d.getUTCFullYear();
        const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
        const dd = String(d.getUTCDate()).padStart(2, '0');
        val = `${yyyy}-${mm}-${dd}`;
      }
      obj[h] = val;
    });
    return obj;
  });
}

function updateStockBalance(itemName, inQty, outQty) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('สินค้าคงเหลือ');
  if (!sheet) return;
  const lastRow = sheet.getLastRow();
  if (lastRow < 5) return;
  
  const headers = sheet.getRange(4, 1, 1, sheet.getLastColumn()).getValues()[0];
  const colMap = {};
  headers.forEach((h, i) => colMap[String(h).trim()] = i);
  
  const nameIdx = colMap['ชื่อสินค้า'] !== undefined ? colMap['ชื่อสินค้า'] : 0;
  const inIdx = colMap['รับ'] !== undefined ? colMap['รับ'] : 3;
  const outIdx = colMap['จ่าย'] !== undefined ? colMap['จ่าย'] : 4;
  const prevIdx = colMap['ยกมาเดือนก่อน'] !== undefined ? colMap['ยกมาเดือนก่อน'] : 2;
  const balanceIdx = colMap['คงเหลือ'] !== undefined ? colMap['คงเหลือ'] : 5;
  const minIdx = colMap['สต๊อกขั้นต่ำ'] !== undefined ? colMap['สต๊อกขั้นต่ำ'] : 6;
  const statusIdx = colMap['คำเตือน'] !== undefined ? colMap['คำเตือน'] : 7;

  const data = lastRow >= 5 ? sheet.getRange(5, 1, lastRow - 4, sheet.getLastColumn()).getValues() : [];
  let found = false;
  for (let i = 0; i < data.length; i++) {
    if (String(data[i][nameIdx]) === itemName) {
      found = true;
      const rowNum = i + 5;
      const newIn = Number(data[i][inIdx] || 0) + (inQty || 0);
      const newOut = Number(data[i][outIdx] || 0) + (outQty || 0);
      const prev = Number(data[i][prevIdx] || 0);
      const minStock = Number(data[i][minIdx] || 1);
      const newBalance = prev + newIn - newOut;
      const status = newBalance <= 0 ? 'สินค้าหมด' : (newBalance <= minStock ? 'ใกล้หมด' : 'ปกติ');
      
      sheet.getRange(rowNum, inIdx + 1).setValue(newIn);
      sheet.getRange(rowNum, outIdx + 1).setValue(newOut);
      sheet.getRange(rowNum, balanceIdx + 1).setValue(newBalance);
      sheet.getRange(rowNum, statusIdx + 1).setValue(status);
      
      const updateIdx = colMap['อัปเดตล่าสุด'];
      if (updateIdx !== undefined) {
        const now = Utilities.formatDate(new Date(), "GMT+7", "dd/MM/yyyy | HH:mm:ss");
        sheet.getRange(rowNum, updateIdx + 1).setValue(now);
      }
      break;
    }
  }

  if (!found && itemName) {
    const lastCol = sheet.getLastColumn();
    const newRow = new Array(lastCol).fill("");
    const now = Utilities.formatDate(new Date(), "GMT+7", "dd/MM/yyyy | HH:mm:ss");
    const balance = (inQty || 0) - (outQty || 0);
    const minStock = 1;
    const status = balance <= 0 ? 'สินค้าหมด' : (balance <= minStock ? 'ใกล้หมด' : 'ปกติ');
    const idIdx = colMap['ID'];

    newRow[nameIdx] = itemName;
    newRow[inIdx] = inQty || 0;
    newRow[outIdx] = outQty || 0;
    newRow[prevIdx] = 0;
    newRow[balanceIdx] = balance;
    newRow[minIdx] = minStock;
    newRow[statusIdx] = status;
    if (colMap['อัปเดตล่าสุด'] !== undefined) newRow[colMap['อัปเดตล่าสุด']] = now;
    if (idIdx !== undefined) newRow[idIdx] = "stock-" + Date.now();
    
    sheet.appendRow(newRow);
  }
}

function autoAddToDataSheet(ss, value, colIndex) {
  if (!value) return;
  const dataSheet = ss.getSheetByName('Data');
  if (!dataSheet) return;
  const lastRow = dataSheet.getLastRow();
  
  // 1. ตรวจสอบว่ามีข้อมูลนี้อยู่แล้วหรือไม่ในคอลัมน์นี้
  if (lastRow >= 2) {
    const existing = dataSheet.getRange(2, colIndex, lastRow - 1, 1).getValues();
    if (existing.some(r => String(r[0]) === String(value))) return;
  }
  
  // 2. แทรกเซลล์ใหม่ที่แถวที่ 2 (บนสุดต่อจากหัวตาราง) เฉพาะในคอลัมน์นี้
  // เพื่อให้ข้อมูลที่เพิ่มใหม่ไปอยู่ด้านบนเสมอตามคำขอ
  dataSheet.getRange(2, colIndex).insertCells(SpreadsheetApp.Dimension.ROWS);
  dataSheet.getRange(2, colIndex).setValue(value);
}

/**
 * ซ่อมแซมตาราง: คำนวณยอดคงเหลือใหม่ทั้งหมดจากประวัติการรับเข้าและจ่ายออก
 */
function repairDatabase() {
  setupDatabase();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheetStock = ss.getSheetByName('สินค้าคงเหลือ');
  const sheetIn = ss.getSheetByName('สินค้าเข้า');
  const sheetOut = ss.getSheetByName('สินค้าออก');
  
  if (!sheetStock) return;
  
  // 1. ดึงข้อมูลประวัติ
  const inData = sheetIn ? (sheetIn.getLastRow() >= 5 ? sheetIn.getRange(5, 3, sheetIn.getLastRow() - 4, 10).getValues() : []) : []; // Column C(3) to L(12)
  const outData = sheetOut ? (sheetOut.getLastRow() >= 5 ? sheetOut.getRange(5, 3, sheetOut.getLastRow() - 4, 8).getValues() : []) : []; // Column C(3) to J(10)
  
  // 2. สรุปยอดตามชื่อสินค้า
  const summary = {};
  inData.forEach(row => {
    const name = String(row[0]);
    const qty = Number(row[9]) || 0;
    if (!summary[name]) summary[name] = { in: 0, out: 0 };
    summary[name].in += qty;
  });
  outData.forEach(row => {
    const name = String(row[0]);
    const qty = Number(row[7]) || 0;
    if (!summary[name]) summary[name] = { in: 0, out: 0 };
    summary[name].out += qty;
  });
  
  // 3. อัปเดตตารางคงเหลือ
  const lastRow = sheetStock.getLastRow();
  if (lastRow < 5) return;
  
  const headers = sheetStock.getRange(4, 1, 1, sheetStock.getLastColumn()).getValues()[0];
  const colMap = {};
  headers.forEach((h, i) => colMap[String(h).trim()] = i);
  
  const nameIdx = colMap['ชื่อสินค้า'];
  const inIdx = colMap['รับ'];
  const outIdx = colMap['จ่าย'];
  const prevIdx = colMap['ยกมาเดือนก่อน'];
  const balanceIdx = colMap['คงเหลือ'];
  const statusIdx = colMap['คำเตือน'];
  const minIdx = colMap['สต๊อกขั้นต่ำ'];
  
  const stockRows = sheetStock.getRange(5, 1, lastRow - 4, headers.length).getValues();
  for (let i = 0; i < stockRows.length; i++) {
    const name = String(stockRows[i][nameIdx]);
    const s = summary[name] || { in: 0, out: 0 };
    const prev = Number(stockRows[i][prevIdx]) || 0;
    const balance = prev + s.in - s.out;
    const minStock = Number(stockRows[i][minIdx]) || 1;
    const status = balance <= 0 ? 'สินค้าหมด' : (balance <= minStock ? 'ใกล้หมด' : 'ปกติ');
    
    sheetStock.getRange(i + 5, inIdx + 1).setValue(s.in);
    sheetStock.getRange(i + 5, outIdx + 1).setValue(s.out);
    sheetStock.getRange(i + 5, balanceIdx + 1).setValue(balance);
    sheetStock.getRange(i + 5, statusIdx + 1).setValue(status);
  }
  
  // 4. เพิ่มสินค้าใหม่ที่ไม่มีในตาราง (ถ้ามีในประวัติแต่ไม่มีในสต๊อก)
  Object.keys(summary).forEach(name => {
    const exists = stockRows.some(r => String(r[nameIdx]) === name);
    if (!exists && name) {
      updateStockBalance(name, summary[name].in, summary[name].out);
    }
  });
}

/**
 * ล้างข้อมูลทั้งหมดในชีตประวัติและรายรับรายจ่าย แต่ยังคงโครงสร้างไว้
 */
function resetAllData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheetsToClear = ['สินค้าเข้า', 'สินค้าออก', 'รายรับ', 'รายจ่าย', 'สถิติวันทำงาน'];
  
  sheetsToClear.forEach(name => {
    const sheet = ss.getSheetByName(name);
    if (sheet && sheet.getLastRow() >= 5) {
      sheet.deleteRows(5, sheet.getLastRow() - 4);
    }
  });
  
  // รีเซตยอดสต๊อก
  const sheetStock = ss.getSheetByName('สินค้าคงเหลือ');
  if (sheetStock && sheetStock.getLastRow() >= 5) {
    const lastRow = sheetStock.getLastRow();
    const headers = sheetStock.getRange(4, 1, 1, sheetStock.getLastColumn()).getValues()[0];
    const colMap = {};
    headers.forEach((h, i) => colMap[String(h).trim()] = i);
    
    // ตั้งค่า รับ, จ่าย, ยกมา, คงเหลือ เป็น 0
    sheetStock.getRange(5, colMap['ยกมาเดือนก่อน'] + 1, lastRow - 4, 1).setValue(0);
    sheetStock.getRange(5, colMap['รับ'] + 1, lastRow - 4, 1).setValue(0);
    sheetStock.getRange(5, colMap['จ่าย'] + 1, lastRow - 4, 1).setValue(0);
    sheetStock.getRange(5, colMap['คงเหลือ'] + 1, lastRow - 4, 1).setValue(0);
    sheetStock.getRange(5, colMap['คำเตือน'] + 1, lastRow - 4, 1).setValue('สินค้าหมด');
    sheetStock.getRange(5, colMap['อัปเดตล่าสุด'] + 1, lastRow - 4, 1).setValue('');
  }
}

/**
 * ตรวจสอบความถูกต้องสมเหตุสมผลของข้อมูล
 */
function auditDatabaseConsistency() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const issues = [];
  
  const inData = getSheetRows(ss, 'สินค้าเข้า');
  const outData = getSheetRows(ss, 'สินค้าออก');
  const stockData = getStocksData();
  const incomes = getSheetRows(ss, 'รายรับ');
  const expenses = getSheetRows(ss, 'รายจ่าย');
  
  // 1. ตรวจสอบสต๊อกคงเหลือ vs ประวัติ
  stockData.forEach(item => {
    let sumIn = 0;
    let sumOut = 0;
    
    inData.forEach(row => { if (row['ชื่อสินค้า'] === item.name) sumIn += (Number(row['น้ำหนักสุทธิ']) || 0); });
    outData.forEach(row => { if (row['ชื่อสินค้า'] === item.name) sumOut += (Number(row['น้ำหนักออก']) || 0); });
    
    const calculatedBalance = (Number(item.prevMonth) || 0) + sumIn - sumOut;
    if (Math.abs(calculatedBalance - item.quantity) > 0.1) {
      issues.push({
        type: 'STOCK_MISMATCH',
        item: item.name,
        message: `ยอดคงเหลือไม่ตรงกัน: ในตาราง ${item.quantity} แต่คำนวณจากประวัติได้ ${calculatedBalance}`,
        expected: calculatedBalance,
        actual: item.quantity
      });
    }
  });
  
  // 2. ตรวจสอบ ความเชื่อมโยง สินค้าเข้า -> รายจ่าย
  inData.forEach(row => {
    const id = row['ID'];
    const matched = expenses.some(exp => exp['ID'] === id);
    if (!matched) {
      issues.push({
        type: 'LINK_MISSING',
        location: 'สินค้าเข้า',
        id: id,
        message: `มีรายการรับเข้า "${row['ชื่อสินค้า']}" (${row['น้ำหนักสุทธิ']} กก.) แต่ไม่มีข้อมูลรายจ่ายที่สัมพันธ์กัน`,
        data: row
      });
    }
  });
  
  // 3. ตรวจสอบ ความเชื่อมโยง สินค้าออก -> รายรับ
  outData.forEach(row => {
    const id = row['ID'];
    const matched = incomes.some(inc => inc['ID'] === id);
    if (!matched) {
      issues.push({
        type: 'LINK_MISSING',
        location: 'สินค้าออก',
        id: id,
        message: `มีรายการขายออก "${row['ชื่อสินค้า']}" (${row['น้ำหนักออก']} กก.) แต่ไม่มีข้อมูลรายรับที่สัมพันธ์กัน`,
        data: row
      });
    }
  });
  
  // 4. ตรวจสอบ รายรับ/รายจ่าย 'สินค้าเข้า-ออก' -> ประวัติ In/Out
  expenses.filter(e => e['หมวดหมู่'] === 'สินค้าเข้า-ออก').forEach(row => {
    const id = row['ID'];
    const matched = inData.some(din => din['ID'] === id);
    if (!matched) {
      issues.push({
        type: 'STRAY_TRANSACTION',
        location: 'รายจ่าย',
        id: id,
        message: `มีรายการร่ายจ่ายหมวดสินค้าเข้า-ออก แต่ไม่มีข้อมูลตัวสินค้าในชีตสินค้าเข้า`,
        data: row
      });
    }
  });
  
  incomes.filter(inc => inc['หมวดหมู่'] === 'สินค้าเข้า-ออก').forEach(row => {
    const id = row['ID'];
    const matched = outData.some(dout => dout['ID'] === id);
    if (!matched) {
      issues.push({
        type: 'STRAY_TRANSACTION',
        location: 'รายรับ',
        id: id,
        message: `มีรายการรายรับหมวดสินค้าเข้า-ออก แต่ไม่มีข้อมูลตัวสินค้าในชีตสินค้าออก`,
        data: row
      });
    }
  });

  return issues;
}

function fetchDraftsHelper(type) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheetName = type === 'income' ? "ร่างรายรับ" : "ร่างรายจ่าย";
  const sheetDraft = ss.getSheetByName(sheetName);
  
  if (!sheetDraft || sheetDraft.getLastRow() < 2) {
    return [];
  }
  
  const lastRow = sheetDraft.getLastRow();
  const rows = sheetDraft.getRange(2, 1, lastRow - 1, 5).getValues();
  return rows
    .filter(r => r[0] !== "")
    .map(r => {
      let formData = {};
      try { formData = JSON.parse(r[4] || "{}"); } catch(e2) {}
      return { id: String(r[0]), name: String(r[1]), savedAt: String(r[2]), savedBy: String(r[3]), formData };
    });
}

/**
 * ซิงค์ข้อมูลรายรับเก่า ไปยังตารางสินค้าออก
 * (สคริปต์เสริมสำหรับอัปเดตข้อมูลย้อนหลังตาม ID ที่คอลัมน์ตรงกัน)
 */
function syncOldIncomeDataToStockOut() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheetInc = ss.getSheetByName("รายรับ");
  const sheetOut = ss.getSheetByName("สินค้าออก");

  if (!sheetInc || !sheetOut) {
    console.log("ไม่พบชีตรายรับ หรือ สินค้าออก");
    return;
  }

  const incLastRow = sheetInc.getLastRow();
  const outLastRow = sheetOut.getLastRow();

  if (incLastRow < 5 || outLastRow < 5) return;

  const incData = sheetInc.getRange(5, 1, incLastRow - 4, sheetInc.getLastColumn()).getValues();
  const incHeaders = sheetInc.getRange(4, 1, 1, sheetInc.getLastColumn()).getValues()[0];
  const outHeaders = sheetOut.getRange(4, 1, 1, sheetOut.getLastColumn()).getValues()[0];

  const incIdIdx = incHeaders.indexOf("ID");
  const outIdIdx = outHeaders.indexOf("ID");

  if (incIdIdx === -1 || outIdIdx === -1) return;

  const incDiscountIdx = incHeaders.indexOf("ส่วนลด");
  const incVatIdx = incHeaders.indexOf("VAT 7%");
  const incTotalIdx = incHeaders.indexOf("ยอดสุทธิ (฿)");
  const incExVatIdx = incHeaders.indexOf("ยอดเงิน (฿)");
  const incPaymentIdx = incHeaders.indexOf("ช่องทางการรับเงิน");

  const outDiscountIdx = outHeaders.indexOf("ส่วนลด");
  const outVatIdx = outHeaders.indexOf("VAT 7%");
  const outTotalIdx = outHeaders.indexOf("ยอดสุทธิ (฿)");
  const outCostCol = outHeaders.indexOf("เป็นเงิน (บาท)");
  const outPaymentIdx = outHeaders.indexOf("ช่องทางการรับเงิน");

  // Create a map for fast lookup
  const incMap = {}; 
  incData.forEach(row => {
    const id = String(row[incIdIdx]);
    if (id) {
       incMap[id] = row;
    }
  });

  const outData = sheetOut.getRange(5, 1, outLastRow - 4, sheetOut.getLastColumn()).getValues();
  let updated = false;

  for (let i = 0; i < outData.length; i++) {
    const id = String(outData[i][outIdIdx]);
    const incRow = incMap[id];
    if (incRow) {
      if (outDiscountIdx !== -1 && incDiscountIdx !== -1) outData[i][outDiscountIdx] = incRow[incDiscountIdx] || 0;
      if (outVatIdx !== -1 && incVatIdx !== -1) outData[i][outVatIdx] = incRow[incVatIdx] || 0;
      if (outTotalIdx !== -1 && incTotalIdx !== -1) outData[i][outTotalIdx] = incRow[incTotalIdx] || 0;
      if (outCostCol !== -1 && incExVatIdx !== -1) outData[i][outCostCol] = incRow[incExVatIdx] || 0;
      if (outPaymentIdx !== -1 && incPaymentIdx !== -1) outData[i][outPaymentIdx] = incRow[incPaymentIdx] || "";
      updated = true;
    }
  }

  // Write back to sheet out if any match found
  if (updated) {
    sheetOut.getRange(5, 1, outData.length, outData[0].length).setValues(outData);
    console.log("ซิงค์ข้อมูลเรียบร้อยแล้ว");
  }
}

/**
 * อ่านรายละเอียดพนักงานทั้งหมดจาก sheet "รายละเอียดพนักงาน"
 * คืนค่าเป็น array ของ { name, empCode, nickname, position, phone, startDate, address }
 */
function getEmployeeDetails(ss) {
  let sheet = ss.getSheetByName("รายละเอียดพนักงาน");
  if (!sheet) return [];
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  const data = sheet.getRange(2, 1, lastRow - 1, 7).getValues();
  return data
    .filter(r => r[0] !== "")
    .map(r => ({
      name: String(r[0] || ""),
      empCode: String(r[1] || ""),
      nickname: String(r[2] || ""),
      position: String(r[3] || ""),
      phone: String(r[4] || ""),
      startDate: r[5] instanceof Date ? (() => {
        const d = r[5];
        return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      })() : String(r[5] || ""),
      address: String(r[6] || "")
    }));
}

/**
 * บันทึก/อัปเดตรายละเอียดพนักงาน (upsert) ใน sheet "รายละเอียดพนักงาน"
 * data = { name, empCode?, nickname?, position?, phone?, startDate?, address? }
 */
function saveEmployeeDetails(ss, data) {
  if (!data || !data.name) return;
  
  // สร้าง sheet ถ้ายังไม่มี
  let sheet = ss.getSheetByName("รายละเอียดพนักงาน");
  if (!sheet) {
    sheet = ss.insertSheet("รายละเอียดพนักงาน");
    sheet.getRange(1, 1, 1, 7).setValues([["ชื่อ-นามสกุล", "รหัสพนักงาน", "ชื่อเล่น", "ตำแหน่ง", "เบอร์โทร", "เริ่มงานเมื่อ", "ที่อยู่"]]);
    sheet.getRange(1, 1, 1, 7).setFontWeight("bold");
  }

  const lastRow = sheet.getLastRow();
  const newRow = [
    data.name || "",
    data.empCode || "",
    data.nickname || "",
    data.position || "",
    data.phone || "",
    data.startDate || "",
    data.address || ""
  ];

  // ค้นหาว่ามีแถวชื่อนี้อยู่แล้วหรือไม่ (upsert)
  if (lastRow >= 2) {
    const names = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (let i = 0; i < names.length; i++) {
      if (String(names[i][0]) === String(data.name)) {
        sheet.getRange(i + 2, 1, 1, 7).setValues([newRow]);
        return;
      }
    }
  }
  // ไม่พบ → เพิ่มแถวใหม่
  sheet.appendRow(newRow);
}

/**
 * ล้างข้อมูลทั้งหมดแบบว่างเปล่า รวมถึงข้อมูลสินค้า พนักงาน และการตั้งค่าอื่นๆ เพื่อรอรับลูกค้าใหม่
 */
function resetToEmptyDatabase() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // 1. ล้างประวัติธุรกรรม (สินค้าเข้า, สินค้าออก, รายรับ, รายจ่าย, สถิติวันทำงาน)
  const sheetsToClear = ['สินค้าเข้า', 'สินค้าออก', 'รายรับ', 'รายจ่าย', 'สถิติวันทำงาน'];
  sheetsToClear.forEach(name => {
    const sheet = ss.getSheetByName(name);
    if (sheet && sheet.getLastRow() >= 5) {
      sheet.deleteRows(5, sheet.getLastRow() - 4);
    }
  });
  
  // 2. ล้างสินค้าคงเหลือทั้งหมด (สินค้าคงเหลือ) - ให้เหลือเฉพาะแถวที่ 4 (Header)
  const sheetStock = ss.getSheetByName('สินค้าคงเหลือ');
  if (sheetStock && sheetStock.getLastRow() >= 5) {
    sheetStock.deleteRows(5, sheetStock.getLastRow() - 4);
  }
  
  // 3. ล้างรายชื่อพนักงานหลัก ขนส่ง ทะเบียนรถ โควต้า และสาเหตุตัดคุณภาพใน sheet Data (ตั้งแต่แถวที่ 2 ลงไป)
  const sheetData = ss.getSheetByName('Data');
  if (sheetData && sheetData.getLastRow() >= 2) {
    const lastRow = sheetData.getLastRow();
    sheetData.getRange(2, 1, lastRow - 1, 6).clear();
  }
  
  // 4. ล้างรายละเอียดพนักงาน (รายละเอียดพนักงาน) - ให้เหลือเฉพาะแถวที่ 1 (Header)
  const sheetEmpDetail = ss.getSheetByName('รายละเอียดพนักงาน');
  if (sheetEmpDetail && sheetEmpDetail.getLastRow() >= 2) {
    sheetEmpDetail.deleteRows(2, sheetEmpDetail.getLastRow() - 1);
  }
  
  // 5. ล้างถังขยะ
  const sheetTrash = ss.getSheetByName('ถังขยะ');
  if (sheetTrash && sheetTrash.getLastRow() >= 5) {
    sheetTrash.deleteRows(5, sheetTrash.getLastRow() - 4);
  }

  // 6. ล้างร่างบันทึก (ร่างรายรับ, ร่างรายจ่าย)
  const draftSheets = ['ร่างรายรับ', 'ร่างรายจ่าย'];
  draftSheets.forEach(name => {
    const sheet = ss.getSheetByName(name);
    if (sheet && sheet.getLastRow() >= 2) {
      sheet.deleteRows(2, sheet.getLastRow() - 1);
    }
  });
  
  // 7. รีเซตการตั้งค่า Setup เป็นแบบสำหรับลูกค้าใหม่ (แต่ยังคง API_URL เก่าไว้ถ้ามี)
  const sheetSetup = ss.getSheetByName('Setup');
  if (sheetSetup) {
    const lastRow = sheetSetup.getLastRow();
    let currentApiUrl = '';
    if (lastRow >= 2) {
      const data = sheetSetup.getRange(2, 1, lastRow - 1, 2).getValues();
      for (let i = 0; i < data.length; i++) {
        if (data[i][0] === 'API_URL') {
          currentApiUrl = data[i][1];
          break;
        }
      }
    }
    
    sheetSetup.clear();
    sheetSetup.getRange('A1:B1').setValues([['Key', 'Value']]).setFontWeight('bold').setBackground('#f3f3f3');
    
    const defaultSetup = [
      ['APP_NAME', 'Stock Management System'],
      ['API_URL', currentApiUrl || 'https://script.google.com/macros/s/AKfycbzXPYEAqycWFp_H1iFY8LuFGHtbNBt4kE0tIG25g84IlnqVJlrWLrP7-eu2Y0sx-FLW/exec'],
      ['COMPANY_NAME', 'บริษัท ของคุณ จำกัด'],
      ['LOGO_TEXT_MAIN', 'MY'],
      ['LOGO_TEXT_SUB1', 'COMP'],
      ['LOGO_TEXT_SUB2', 'ANY'],
      ['LOGO_ICON', 'Package'],
      ['LAST_SETUP', new Date().toLocaleString('th-TH')]
    ];
    
    sheetSetup.getRange(2, 1, defaultSetup.length, 2).setValues(defaultSetup);
    sheetSetup.setColumnWidth(1, 150);
    sheetSetup.setColumnWidth(2, 600);
  }
}
