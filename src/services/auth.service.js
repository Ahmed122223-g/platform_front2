import { apiCall } from './api.js';

/**
 * تسجيل دخول المستخدم.
 */
export async function loginUser(email, password, deviceId) {
    const data = { email, password, device_id: deviceId };
    return apiCall('/login', 'POST', data);
}

/**
 * تسجيل مستخدم جديد.
 */
export async function registerUser(userData, deviceId) {
    const data = { ...userData, device_id: deviceId };
    return apiCall('/register', 'POST', data);
}

/**
 * حفظ جلسة المستخدم في التخزين المحلي.
 */
export function setUserSession(token, user) {
    localStorage.setItem('access_token', token);
    localStorage.setItem('currentUser', JSON.stringify(user));
}

/**
 * الحصول على بيانات المستخدم الحالي.
 */
export function getCurrentUser() {
    const userSession = localStorage.getItem('currentUser');
    if (!userSession || userSession === 'undefined') return null;
    try {
        return JSON.parse(userSession);
    } catch (e) {
        clearUserSession();
        return null;
    }
}

/**
 * الحصول على التوكن الخاص بالمستخدم.
 */
export function getToken() {
    return localStorage.getItem('access_token');
}

/**
 * حذف جلسة المستخدم.
 */
export function clearUserSession() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('currentUser');
}
