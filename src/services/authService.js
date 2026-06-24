// ──────────────────────────────────────────────
// Auth Service — login, signup, session management
// ──────────────────────────────────────────────

const AUTH_API_BASE = 'http://localhost:8000/api/v1/auth';

const STORAGE_KEYS = {
    TOKEN: 'crm_auth_token',
    USER: 'crm_auth_user',
    PERMISSIONS: 'crm_auth_permissions',
    AUTHORITY: 'crm_auth_authority',
};

class AuthService {

    // ── Login ────────────────────────────────────
    static async login(username, password) {
        const response = await fetch(`${AUTH_API_BASE}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.detail || 'Invalid username or password');
        }

        const data = await response.json();

        // Persist session
        localStorage.setItem(STORAGE_KEYS.TOKEN, data.access_token);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data.user));
        localStorage.setItem(STORAGE_KEYS.PERMISSIONS, JSON.stringify(data.permissions));
        localStorage.setItem(STORAGE_KEYS.AUTHORITY, data.authority_level);

        return data;
    }

    // ── Signup ───────────────────────────────────
    static async signup(payload) {
        const response = await fetch(`${AUTH_API_BASE}/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.detail || 'Signup failed. Please try again.');
        }

        return await response.json();
    }

    // ── Get Current User (from API) ─────────────
    static async getCurrentUser() {
        const token = AuthService.getToken();
        if (!token) throw new Error('No auth token');

        const response = await fetch(`${AUTH_API_BASE}/me`, {
            headers: { 'Authorization': `Bearer ${token}` },
        });

        if (!response.ok) {
            if (response.status === 401) {
                AuthService.logout();
            }
            throw new Error('Failed to fetch user');
        }

        return await response.json();
    }

    // ── Get Permissions (from API) ──────────────
    static async getPermissions() {
        const token = AuthService.getToken();
        if (!token) throw new Error('No auth token');

        const response = await fetch(`${AUTH_API_BASE}/permissions`, {
            headers: { 'Authorization': `Bearer ${token}` },
        });

        if (!response.ok) {
            if (response.status === 401) {
                AuthService.logout();
            }
            throw new Error('Failed to fetch permissions');
        }

        return await response.json();
    }

    // ── Logout ──────────────────────────────────
    static logout() {
        Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
        window.location.href = 'index.html';
    }

    // ── Token Helpers ───────────────────────────
    static getToken() {
        return localStorage.getItem(STORAGE_KEYS.TOKEN);
    }

    static isAuthenticated() {
        const token = AuthService.getToken();
        if (!token) return false;

        // Basic JWT expiry check (decode payload without verification)
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            const expiry = payload.exp * 1000; // Convert to ms
            if (Date.now() >= expiry) {
                AuthService.logout();
                return false;
            }
            return true;
        } catch {
            return false;
        }
    }

    // ── Stored Data Helpers ─────────────────────
    static getStoredUser() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEYS.USER));
        } catch {
            return null;
        }
    }

    static getStoredPermissions() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEYS.PERMISSIONS));
        } catch {
            return null;
        }
    }

    static getStoredAuthority() {
        return localStorage.getItem(STORAGE_KEYS.AUTHORITY);
    }
}

window.AuthService = AuthService;
