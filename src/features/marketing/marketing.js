class Marketing {
    static async renderCampaigns(page = 1) {
        return DataTableManager.renderList(
            '/analytics/campaigns',
            ['Campaign Name', 'Channel', 'Budget', 'Spend', 'ROI %', 'Lead Count', 'Cost per Lead'],
            ['campaign_name', 'channel', 'budget_inr', 'spend_inr', 'roi_pct', 'lead_count', 'cost_per_lead_inr'],
            page,
            20,
            'marketing'
        );
    }

    static async render(page = 1) {
        const result = await this.renderCampaigns(page);
        return result.html;
    }
}

window.Marketing = Marketing;
