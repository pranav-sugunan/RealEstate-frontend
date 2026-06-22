class TeamPerformance {
    static async renderAgentsList(page = 1) {
        return DataTableManager.renderList(
            '/agents',
            ['Name', 'City', 'Tier', 'Target GCI', 'Status'],
            ['full_name', 'city', 'performance_tier', 'target_annual_gci_inr', 'agent_status'],
            page,
            20,
            'performance'
        );
    }

    static async renderAnalyticsList(page = 1) {
        return DataTableManager.renderList(
            '/analytics/leaderboard',
            ['Agent', 'Name', 'Deals Closed', 'Gross GCI', 'Target Attainment %'],
            ['agent_id', 'agent_name', 'total_deals_closed', 'total_gross_gci', 'target_attainment_pct'],
            page,
            20,
            'performance'
        );
    }

    static async renderRankings(page = 1) {
        const response = await ApiService.getAnalytics(page, 20);
        let items = response.items || response.data || [];

        const tabs = [
            { id: 'agents', label: 'Agents', icon: 'user-square-2' },
            { id: 'analytics', label: 'Analytics', icon: 'pie-chart' },
            { id: 'rankings', label: 'Rankings', icon: 'trophy' }
        ];

        const rankings = {
            topPerformers: items.slice(0, 5),
            lowPerformers: items.slice(-5).reverse(),
            revenueLeaderboard: items.sort((a, b) =>
                (b.total_gross_gci || 0) - (a.total_gross_gci || 0)
            ).slice(0, 10),
            closuresLeaderboard: items.sort((a, b) =>
                (b.total_deals_closed || 0) - (a.total_deals_closed || 0)
            ).slice(0, 10),
            targetAchievers: items.sort((a, b) =>
                (b.target_attainment_pct || 0) - (a.target_attainment_pct || 0)
            ).slice(0, 10)
        };

        const topHtml = this.renderRankingTable('Top Performers', rankings.topPerformers, ['agent_name', 'total_deals_closed', 'total_gross_gci']);
        const lowHtml = this.renderRankingTable('Lowest Performers', rankings.lowPerformers, ['agent_name', 'total_deals_closed', 'total_gross_gci']);
        const revenueHtml = this.renderRankingTable('Revenue Leaderboard', rankings.revenueLeaderboard, ['agent_name', 'total_gross_gci', 'target_attainment_pct']);
        const closuresHtml = this.renderRankingTable('Closures Leaderboard', rankings.closuresLeaderboard, ['agent_name', 'total_deals_closed', 'target_attainment_pct']);
        const targetHtml = this.renderRankingTable('Target Achievement', rankings.targetAchievers, ['agent_name', 'target_attainment_pct', 'total_gross_gci']);

        return `
            <div class="rankings-grid">
                ${topHtml}
                ${lowHtml}
                ${revenueHtml}
                ${closuresHtml}
                ${targetHtml}
            </div>
        `;
    }

    static renderRankingTable(title, data, columns) {
        const rows = data.map((item, idx) =>
            `<tr><td style="font-weight: 600; color: var(--primary);">#${idx + 1}</td>${columns.map(col =>
                `<td>${item[col] ? (col.includes('gci') ? UIComponents.formatCurrency(item[col]) : item[col]) : '-'}</td>`
            ).join('')}</tr>`
        );

        const headers = ['Rank', ...columns.map(col => col.replace(/_/g, ' ').toUpperCase())];
        return UIComponents.createCard(title, UIComponents.createDataTable(headers, data.map((item, idx) =>
            [idx + 1, ...columns.map(col => {
                const val = item[col];
                return val ? (col.includes('gci') ? UIComponents.formatCurrency(val) : val) : '-';
            })]
        )));
    }

    static async render(tabId = 'agents', page = 1) {
        const tabs = [
            { id: 'agents', label: 'Agents', icon: 'user-square-2' },
            { id: 'analytics', label: 'Analytics', icon: 'pie-chart' },
            { id: 'rankings', label: 'Rankings', icon: 'trophy' }
        ];

        const tabNav = UIComponents.createTabNavigation(tabs, tabId, 'performance');

        let content = '';
        switch (tabId) {
            case 'analytics':
                const analyticsResult = await this.renderAnalyticsList(page);
                content = analyticsResult.html;
                break;
            case 'rankings':
                content = await this.renderRankings(page);
                break;
            case 'agents':
            default:
                const agentsResult = await this.renderAgentsList(page);
                content = agentsResult.html;
                break;
        }

        return `${tabNav}${content}`;
    }
}

window.TeamPerformance = TeamPerformance;
