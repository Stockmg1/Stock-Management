// Default Google Apps Script URL (ใส่ไว้เป็นค่าเริ่มต้น)
export const DEFAULT_URL = "https://script.google.com/macros/s/AKfycbxe8Wu6a7oQVE651YktiF9QhlNvEhEab0GX06oCn-8OXx59qngbvtFK4KoPN_hlElif/exec";

// อ่านจาก localStorage ก่อน ถ้าไม่มีใช้ค่าเริ่มต้น หรือผู้ใช้ตั้งค่าให้ใช้ค่าเริ่มต้น
export function getGoogleScriptUrl(): string {
  if (localStorage.getItem('stockApp_useDefaultUrl') === 'true') {
    return DEFAULT_URL;
  }
  return localStorage.getItem('stockApp_apiUrl') || DEFAULT_URL;
}

export function setGoogleScriptUrl(url: string): void {
  localStorage.setItem('stockApp_apiUrl', url);
}

// สำหรับ backward compatibility
export const GOOGLE_SCRIPT_URL = getGoogleScriptUrl();
