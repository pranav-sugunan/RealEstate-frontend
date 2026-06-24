// ──────────────────────────────────────────────
// App Initialization — Auth, RBAC, Profile, Logout
// ──────────────────────────────────────────────

function loadUserProfile() {
    const user = AuthService.getStoredUser();
    const authority = AuthService.getStoredAuthority();

    const avatarEl = document.getElementById('user-avatar');
    const nameEl = document.getElementById('user-name');
    const roleEl = document.getElementById('user-role');
    const headerAvatar = document.getElementById('header-avatar');
    const dropdownAvatar = document.getElementById('dropdown-avatar');
    const dropdownName = document.getElementById('dropdown-name');
    const dropdownRole = document.getElementById('dropdown-role');

    if (user) {
        const initials = user.full_name
            ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
            : '?';

        if (avatarEl) avatarEl.textContent = initials;
        if (nameEl) nameEl.textContent = user.full_name || 'User';
        if (roleEl) roleEl.textContent = authority || user.designation || 'Member';

        // Header + Dropdown profile
        if (headerAvatar) headerAvatar.textContent = initials;
        if (dropdownAvatar) dropdownAvatar.textContent = initials;
        if (dropdownName) dropdownName.textContent = user.full_name || 'User';
        if (dropdownRole) dropdownRole.textContent = authority || user.designation || 'Member';
    } else {
        // No user data — fallback
        if (avatarEl) avatarEl.textContent = '?';
        if (nameEl) nameEl.textContent = 'User';
        if (roleEl) roleEl.textContent = 'Member';
    }
}

// ── RBAC Navigation ─────────────────────────────
function applyRBACNavigation() {
    const permissions = AuthService.getStoredPermissions();
    if (!permissions || !permissions.modules) return;

    // Build set of allowed module names
    const allowedModules = new Set(permissions.modules.map(m => m.name));

    // Hide/show nav items based on permissions
    const navItems = document.querySelectorAll('.nav-item[data-module]');
    navItems.forEach(item => {
        const moduleName = item.getAttribute('data-module');
        if (allowedModules.has(moduleName)) {
            item.style.display = '';
        } else {
            item.style.display = 'none';
        }
    });
}

// ── Logout Wiring ───────────────────────────────
function setupLogout() {
    const logoutBtn = document.getElementById('btn-logout');
    const dropdownLogout = document.getElementById('dropdown-logout');

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            AuthService.logout();
        });
    }

    if (dropdownLogout) {
        dropdownLogout.addEventListener('click', () => {
            AuthService.logout();
        });
    }
}

// ── Profile Dropdown Toggle ─────────────────────
function setupProfileDropdown() {
    const trigger = document.getElementById('profile-trigger');
    const dropdown = document.getElementById('profile-dropdown');
    const wrap = document.getElementById('profile-dropdown-wrap');

    if (!trigger || !dropdown) return;

    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('open');
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
        if (wrap && !wrap.contains(e.target)) {
            dropdown.classList.remove('open');
        }
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            dropdown.classList.remove('open');
        }
    });
}

// ── Main Init ───────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();

    // Load user profile from localStorage
    loadUserProfile();

    // Apply RBAC navigation visibility
    applyRBACNavigation();

    // Setup logout buttons
    setupLogout();

    // Setup profile dropdown
    setupProfileDropdown();

    // Initialize router
    const appRouter = new Router();

    // Global search
    const searchInput = document.querySelector('.search-bar input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            const tableRows = document.querySelectorAll('#app-content table tbody tr');

            tableRows.forEach(row => {
                if (row.querySelector('th') || row.querySelector('.empty-state')) {
                    return;
                }
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(query) ? '' : 'none';
            });
        });
    }

    // Initial route
    const initialHash = window.location.hash.replace('#', '') || 'dashboard';
    const routeId = initialHash.split('?')[0];

    if (appRouter.routes.has(routeId)) {
        // Check if route is allowed by RBAC
        const permissions = AuthService.getStoredPermissions();
        if (permissions && permissions.modules) {
            const allowedModules = new Set(permissions.modules.map(m => m.name));
            const navItem = document.querySelector(`.nav-item[data-route="${routeId}"]`);
            const moduleName = navItem ? navItem.getAttribute('data-module') : null;

            if (moduleName && !allowedModules.has(moduleName)) {
                // Not allowed — redirect to dashboard
                window.location.hash = 'dashboard';
                return;
            }
        }
        appRouter.navigateTo();
    } else {
        window.location.hash = 'dashboard';
    }
});
