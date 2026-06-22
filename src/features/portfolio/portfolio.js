class Portfolio {
    static async renderClientsList(page = 1) {
        return DataTableManager.renderList(
            '/clients',
            ['Name', 'Contact', 'City', 'Budget', 'Type', 'Engagement'],
            ['full_name', 'contact_email', 'city', 'budget_max_inr', 'client_type', 'engagement_status'],
            page,
            20,
            'portfolio'
        );
    }

    static async renderPropertiesList(page = 1) {
        return DataTableManager.renderList(
            '/properties',
            ['Name', 'Type', 'City', 'Price', 'Status'],
            ['property_name', 'property_type', 'city', 'asking_price_inr', 'property_status'],
            page,
            20,
            'portfolio'
        );
    }

    static async renderInventoryList(page = 1) {
        return DataTableManager.renderList(
            '/listings',
            ['Property', 'Agent', 'Status', 'Days on Market', 'Price', 'Offers'],
            ['property_id', 'agent_id', 'listing_status', 'days_on_market', 'current_list_price_inr', 'offer_count'],
            page,
            20,
            'portfolio'
        );
    }

    static async render(tabId = 'clients', page = 1) {
        const tabs = [
            { id: 'clients', label: 'Clients', icon: 'users' },
            { id: 'properties', label: 'Properties', icon: 'home' },
            { id: 'inventory', label: 'Inventory', icon: 'list' }
        ];

        const tabNav = UIComponents.createTabNavigation(tabs, tabId, 'portfolio');

        let content = '';
        switch (tabId) {
            case 'properties':
                const propertiesResult = await this.renderPropertiesList(page);
                content = propertiesResult.html;
                break;
            case 'inventory':
                const inventoryResult = await this.renderInventoryList(page);
                content = inventoryResult.html;
                break;
            case 'clients':
            default:
                const clientsResult = await this.renderClientsList(page);
                content = clientsResult.html;
                break;
        }

        return `${tabNav}${content}`;
    }
}

window.Portfolio = Portfolio;
