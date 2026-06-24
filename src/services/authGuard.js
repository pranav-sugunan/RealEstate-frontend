// ──────────────────────────────────────────────
// Auth Guard — Protect pages that require login
// ──────────────────────────────────────────────
// Include this script BEFORE any other scripts on protected pages (index.html).
// It immediately redirects to login.html if the user is not authenticated.

(function () {
    'use strict';

    const TOKEN_KEY = 'crm_auth_token';

    function isTokenValid() {
        const token = localStorage.getItem(TOKEN_KEY);
        if (!token) return false;

        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            const expiry = payload.exp * 1000;
            return Date.now() < expiry;
        } catch {
            return false;
        }
    }

    if (!isTokenValid()) {
        // Clear any stale data
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem('crm_auth_user');
        localStorage.removeItem('crm_auth_permissions');
        localStorage.removeItem('crm_auth_authority');

        // Redirect to login
        window.location.replace('index.html');
    }
})();
