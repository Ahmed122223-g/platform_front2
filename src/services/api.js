// يجب تغيير رابط الباك اند
const API_BASE_URL = 'https://platform-back2.vercel.app/';

export async function apiCall(endpoint, method = 'GET', data = null) {
    const token = localStorage.getItem('access_token');
    const headers = { 'Accept': 'application/json' };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const isFile = data instanceof FormData;
    if (!isFile && data) {
        headers['Content-Type'] = 'application/json';
    }

    const config = { method, headers };

    if (data) {
        config.body = isFile ? data : JSON.stringify(data);
    }
    
    let url = `${API_BASE_URL}${endpoint}`;

    if (method === 'GET') {
        url += url.includes('?') ? '&' : '?';
        url += `cache_bust=${new Date().getTime()}`;
    }

    try {
        const response = await fetch(url, config);
        
        if (response.status === 204) return {};
        
        const responseData = await response.json();

        if (!response.ok) {
            throw new Error(responseData.detail || 'حدث خطأ غير متوقع من الخادم.');
        }
        return responseData;
    } catch (error) {
        console.error(`API Error on ${method} ${endpoint}:`, error);
        throw error;
    }
}
