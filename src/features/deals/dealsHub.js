class DealsHub {
    static async renderActiveDealsList(page = 1) {
        return DataTableManager.renderList(
            '/deals/',
            ['ID', 'Client ID', 'Agent', 'Stage', 'Value', 'Probability %', 'Expected Close'],
            ['deal_id', 'client_id', 'agent_id', 'current_stage', 'deal_value_inr', 'close_probability_pct', 'expected_close_date'],
            page,
            10,
            'deals'
        );
    }

    static async renderPipelineList(page = 1) {
        const result = await DataTableManager.renderList(
            '/pipeline/',
            ['Deal', 'Agent', 'Probability %', 'Status', 'Expected Close'],
            ['deal_id', 'agent_id', 'close_probability_pct', 'pipeline_status', 'expected_close_date'],
            page,
            20,
            'deals'
        );
        return result;
    }

    static async renderRiskList(page = 1) {
        return DataTableManager.renderList(
            '/deals/risks',
            ['Deal', 'Client', 'Urgency', 'Days Inactive', 'Status'],
            ['deal_id', 'client_id', 'urgency_level', 'days_inactive', 'deal_status'],
            page,
            20,
            'deals'
        );
    }

    static async renderFollowUpsList(page = 1) {
        return DataTableManager.renderList(
            '/deals/follow-ups',
            ['Deal', 'Client', 'Days Inactive', 'Urgency', 'Status'],
            ['deal_id', 'client_id', 'days_inactive', 'urgency_level', 'deal_status'],
            page,
            20,
            'deals'
        );
    }

    static async render(tabId = 'active', page = 1) {
        const tabs = [
            { id: 'active', label: 'Active Deals', icon: 'list' },
            { id: 'pipeline', label: 'Pipeline', icon: 'git-branch' },
            { id: 'risk', label: 'Risk', icon: 'alert-triangle' },
            { id: 'followups', label: 'Follow Ups', icon: 'bell' }
        ];

        const tabNav = UIComponents.createTabNavigation(tabs, tabId, 'deals');

        let content = '';
        switch (tabId) {
            case 'pipeline':
                const pipelineResult = await this.renderPipelineList(page);
                content = pipelineResult.html;
                break;
            case 'risk':
                const riskResult = await this.renderRiskList(page);
                content = riskResult.html;
                break;
            case 'followups':
                const followupsResult = await this.renderFollowUpsList(page);
                content = followupsResult.html;
                break;
            case 'active':
            default:
                const activeResult = await this.renderActiveDealsList(page);
                content = activeResult.html;
                break;
        }

        return `${tabNav}${content}`;
    }
}

window.DealsHub = DealsHub;
