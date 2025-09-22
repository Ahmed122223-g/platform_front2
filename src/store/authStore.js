// src/store/authStore.js
import { create } from 'zustand';
import {
    loginUser as apiLogin,
    registerUser as apiRegister,
    setUserSession,
    getCurrentUser,
    clearUserSession,
    getToken
} from '../services/auth.service';

const useAuthStore = create((set, get) => ({
    user: getCurrentUser(),
    token: getToken(),
    isAuthenticated: !!getToken(),
 
    login: async (email, password, deviceId) => {
        const response = await apiLogin(email, password, deviceId);
        setUserSession(response.access_token, response.user);
        set({ user: response.user, token: response.access_token, isAuthenticated: true });
        return response.user; 
    },

    register: async (userData, deviceId) => {
        const response = await apiRegister(userData, deviceId);
        setUserSession(response.access_token, response.user);
        set({ user: response.user, token: response.access_token, isAuthenticated: true });
        return response.user;
    },

    logout: () => {
        clearUserSession();
        set({ user: null, token: null, isAuthenticated: false });
    },

    rehydrate: () => {
        const user = getCurrentUser();
        const token = getToken();
        if (user && token) {
            set({ user, token, isAuthenticated: true });
        }
    }
}));

useAuthStore.getState().rehydrate();

export default useAuthStore;