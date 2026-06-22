const TABS_CONFIG = {
    deals: {
        route: 'deals',
        title: 'Deals Hub',
        icon: 'briefcase',
        tabs: [
            { id: 'active', label: 'Active Deals', icon: 'list', endpoint: 'deals' },
            { id: 'pipeline', label: 'Pipeline', icon: 'git-branch', endpoint: 'pipeline' },
            { id: 'risk', label: 'Risk', icon: 'alert-triangle', endpoint: 'deals/risks' },
            { id: 'followups', label: 'Follow Ups', icon: 'bell', endpoint: 'deals/follow-ups' }
        ]
    },
    portfolio: {
        route: 'portfolio',
        title: 'Portfolio',
        icon: 'briefcase',
        tabs: [
            { id: 'clients', label: 'Clients', icon: 'users', endpoint: 'clients' },
            { id: 'properties', label: 'Properties', icon: 'home', endpoint: 'properties' },
            { id: 'inventory', label: 'Inventory', icon: 'list', endpoint: 'listings' }
        ]
    },
    performance: {
        route: 'performance',
        title: 'Team Performance',
        icon: 'bar-chart-2',
        tabs: [
            { id: 'agents', label: 'Agents', icon: 'user-square-2', endpoint: 'agents' },
            { id: 'analytics', label: 'Analytics', icon: 'pie-chart', endpoint: 'analytics/leaderboard' },
            { id: 'rankings', label: 'Rankings', icon: 'trophy', endpoint: 'analytics/leaderboard' }
        ]
    }
};

class TabManager {
    static getConfig(feature) {
        return TABS_CONFIG[feature];
    }

    static getActiveTab(hash) {
        const params = new URLSearchParams(hash.split('?')[1] || '');
        return params.get('tab') || null;
    }

    static getTabConfig(feature, tabId) {
        const config = this.getConfig(feature);
        if (!config) return null;
        return config.tabs.find(t => t.id === tabId);
    }

    static getDefaultTab(feature) {
        const config = this.getConfig(feature);
        return config ? config.tabs[0].id : null;
    }
}

window.TabManager = TabManager;
window.TABS_CONFIG = TABS_CONFIG;
