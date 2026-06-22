class Router {
    constructor() {
        this.routes = new Map();
        this.currentRoute = null;
        this.appContent = document.getElementById('app-content');
        this.pageTitle = document.getElementById('page-title');
        this.navItems = document.querySelectorAll('.nav-item');
        this.setupRoutes();
        this.setupEventListeners();
    }

    setupRoutes() {
        this.routes.set('dashboard', {
            title: 'Dashboard',
            icon: 'layout-dashboard',
            render: () => window.renderDashboard()
        });

        this.routes.set('deals', {
            title: 'Deals Hub',
            icon: 'briefcase',
            render: async () => {
                const hash = window.location.hash;
                const tab = new URLSearchParams(hash.split('?')[1] || '').get('tab') || 'active';
                const page = parseInt(new URLSearchParams(hash.split('?')[1] || '').get('page') || '1');
                return await window.DealsHub.render(tab, page);
            }
        });

        this.routes.set('portfolio', {
            title: 'Portfolio',
            icon: 'briefcase',
            render: async () => {
                const hash = window.location.hash;
                const tab = new URLSearchParams(hash.split('?')[1] || '').get('tab') || 'clients';
                const page = parseInt(new URLSearchParams(hash.split('?')[1] || '').get('page') || '1');
                return await window.Portfolio.render(tab, page);
            }
        });

        this.routes.set('performance', {
            title: 'Team Performance',
            icon: 'bar-chart-2',
            render: async () => {
                const hash = window.location.hash;
                const tab = new URLSearchParams(hash.split('?')[1] || '').get('tab') || 'agents';
                const page = parseInt(new URLSearchParams(hash.split('?')[1] || '').get('page') || '1');
                return await window.TeamPerformance.render(tab, page);
            }
        });

        this.routes.set('marketing', {
            title: 'Marketing',
            icon: 'megaphone',
            render: async () => {
                const hash = window.location.hash;
                const page = parseInt(new URLSearchParams(hash.split('?')[1] || '').get('page') || '1');
                return await window.Marketing.render(page);
            }
        });
    }

    setupEventListeners() {
        window.addEventListener('hashchange', () => this.navigateTo());
        this.navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const route = item.dataset.route;
                window.location.hash = route;
            });
        });
    }

    async navigateTo() {
        const hash = window.location.hash.replace('#', '') || 'dashboard';
        const routeId = hash.split('?')[0];

        if (!this.routes.has(routeId)) {
            window.location.hash = 'dashboard';
            return;
        }

        const route = this.routes.get(routeId);
        this.currentRoute = routeId;
        this.updateNavigation(routeId);
        this.pageTitle.textContent = route.title;

        this.appContent.innerHTML = '<div class="loader"></div>';

        try {
            const html = await route.render();
            this.appContent.innerHTML = html;
            lucide.createIcons();

            if (window.postRenderHooks && window.postRenderHooks[routeId]) {
                window.postRenderHooks[routeId]();
            }
        } catch (error) {
            console.error(`Error rendering ${routeId}:`, error);
            this.appContent.innerHTML = `
                <div class="empty-state">
                    <i data-lucide="alert-circle"></i>
                    <h3>Error loading content</h3>
                    <p>${error.message}</p>
                </div>
            `;
            lucide.createIcons();
        }
    }

    updateNavigation(routeId) {
        this.navItems.forEach(nav => {
            nav.classList.remove('active');
            if (nav.dataset.route === routeId) {
                nav.classList.add('active');
            }
        });
    }

    async navigate(routeId) {
        window.location.hash = routeId;
    }
}

window.Router = Router;
