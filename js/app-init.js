async function loadUserProfile() {
    try {
        const res = await ApiService.getUserProfile();
        const profile = res.data || {};
        const avatarEl = document.getElementById('user-avatar');
        const nameEl = document.getElementById('user-name');
        const roleEl = document.getElementById('user-role');
        if (avatarEl) avatarEl.textContent = profile.avatar || '?';
        if (nameEl) nameEl.textContent = profile.name || 'User';
        if (roleEl) roleEl.textContent = profile.role || 'Member';
    } catch (err) {
        console.error('Failed to load user profile:', err);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();

    loadUserProfile();

    const appRouter = new Router();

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

    const initialHash = window.location.hash.replace('#', '') || 'dashboard';
    const routeId = initialHash.split('?')[0];

    if (appRouter.routes.has(routeId)) {
        appRouter.navigateTo();
    } else {
        window.location.hash = 'dashboard';
    }
});
