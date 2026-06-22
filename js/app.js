// app.js

// Fetch and render the user profile in the sidebar from the backend
async function loadUserProfile() {
    try {
        const res = await window.api.fetch('/users/profile');
        const profile = res.data || {};
        const avatarEl = document.getElementById('user-avatar');
        const nameEl   = document.getElementById('user-name');
        const roleEl   = document.getElementById('user-role');
        if (avatarEl) avatarEl.textContent = profile.avatar || '?';
        if (nameEl)   nameEl.textContent   = profile.name   || 'User';
        if (roleEl)   roleEl.textContent   = profile.role   || 'Member';
    } catch (err) {
        console.error('Failed to load user profile:', err);
        // Silent fail — leave elements empty rather than crashing the app
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide icons
    lucide.createIcons();

    // Load user profile from backend API into sidebar
    loadUserProfile();

    // Elements
    const appContent = document.getElementById('app-content');
    const pageTitle = document.getElementById('page-title');
    const navItems = document.querySelectorAll('.nav-item');
    const searchInput = document.querySelector('.search-bar input');

    // Global Search Functionality
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            // Find all table rows in the current view
            const tableRows = document.querySelectorAll('#app-content table tbody tr');
            
            tableRows.forEach(row => {
                // If the row contains a th, it's probably a header or empty state, skip hiding it
                if (row.querySelector('th') || row.querySelector('.empty-state')) {
                    return;
                }
                const text = row.textContent.toLowerCase();
                if (text.includes(query)) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            });
        });
    }

    // Routing Logic
    const routes = {
        'dashboard': { title: 'Dashboard', render: window.renderDashboard },
        'deals': { title: 'Deals Management', render: window.renderDeals },
        // Paginated pages use a function that accepts a page number (default 1)
        'clients': { title: 'Clients', render: (page = 1) => window.renderClients(page) },
        'properties': { title: 'Properties', render: (page = 1) => window.renderProperties(page) },
        'listings': { title: 'Listings', render: (page = 1) => window.renderListings(page) },
        'agents': { title: 'Agent Directory', render: (page = 1) => window.renderAgents(page) },
        'pipeline': { title: 'Pipeline Forecast', render: (page = 1) => window.renderPipeline(page) },
        'follow-ups': { title: 'Follow Up Center', render: (page = 1) => window.renderFollowUps(page) },
        'risk-center': { title: 'Risk Center', render: (page = 1) => window.renderRiskCenter(page) },
        'analytics': { title: 'Analytics', render: window.renderAnalytics },
        'campaigns': { title: 'Campaigns', render: (page = 1) => window.renderCampaigns(page) },
    };

    function navigateTo(routeId) {
        if (!routes[routeId]) routeId = 'dashboard';

        // Update active nav state
        navItems.forEach(nav => {
            nav.classList.remove('active');
            if (nav.dataset.route === routeId) {
                nav.classList.add('active');
            }
        });

        // Update title
        pageTitle.textContent = routes[routeId].title;

        // Parse optional page query from hash (e.g., #clients?page=2)
        const hash = window.location.hash.replace('#', '');
        const [baseRoute, queryString] = hash.split('?');
        const params = new URLSearchParams(queryString);
        const page = parseInt(params.get('page')) || 1;

        // Clear content and show loader
        appContent.innerHTML = '<div class="loader"></div>';

        // Render view (pass page for paginated routes)
        setTimeout(() => {
            const renderFn = routes[routeId].render;
            const viewResult = typeof renderFn === 'function' ? renderFn(page) : renderFn;
            if (viewResult instanceof Promise) {
                viewResult.then(html => {
                    appContent.innerHTML = html;
                    lucide.createIcons();
                    if (window.postRenderHooks && window.postRenderHooks[routeId]) {
                        window.postRenderHooks[routeId]();
                    }
                }).catch(err => {
                    appContent.innerHTML = `<div class="empty-state">
                        <i data-lucide="alert-circle"></i>
                        <h3>Error loading content</h3>
                        <p>${err.message}</p>
                    </div>`;
                    lucide.createIcons();
                });
            } else {
                appContent.innerHTML = viewResult;
                lucide.createIcons();
                if (window.postRenderHooks && window.postRenderHooks[routeId]) {
                    window.postRenderHooks[routeId]();
                }
            }
        }, 100);
    }

    // Handle hash changes
    window.addEventListener('hashchange', () => {
        const hash = window.location.hash.replace('#', '') || 'dashboard';
        const routeId = hash.split('?')[0];
        navigateTo(routeId);
    });

    // Initial load
    const initialHash = window.location.hash.replace('#', '') || 'dashboard';
    const initialRouteId = initialHash.split('?')[0];
    navigateTo(initialRouteId);
});


