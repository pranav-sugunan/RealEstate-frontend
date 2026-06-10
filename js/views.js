// views.js

// Keep track of chart instances to destroy them before re-rendering
window.chartInstances = {};

window.renderDashboard = async () => {
    const [dashboardRes, followUpsRes] = await Promise.all([
        window.api.fetch('/analytics/dashboard'),
        window.api.fetch('/deals/follow-ups')
    ]);
    console.log('Dashboard API response:', dashboardRes);
    console.log('Follow‑ups API response:', followUpsRes);

    
    const { active_deals = 0, total_pipeline_value = 0, follow_ups_due = 0, high_risk_deals = 0, revenue_forecast = [] } = dashboardRes.data || {};
    const followUps = followUpsRes.data || [];
    if (!Array.isArray(revenue_forecast) || revenue_forecast.length === 0) {
        console.warn('Revenue forecast data missing or empty, using placeholder values');
    }
    if (!followUpsRes.success) {
        console.error('Failed to fetch follow‑ups data');
    }
    console.log('Follow‑ups count:', followUps.length);

    let followUpsHtml = '';
    if (followUps.length > 0) {
        followUpsHtml = `
            <div style="display: flex; flex-direction: column; gap: var(--spacing-sm);">
                ${followUps.slice(0, 5).map(f => `
                    <div style="padding: var(--spacing-sm); border: 1px solid var(--border); border-radius: 8px; display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <p style="font-weight: 500; font-size: 0.875rem; color: var(--text-primary); margin: 0;">${f.client_id || 'Client'} (Deal ${f.deal_id})</p>
                            <p style="font-size: 0.75rem; color: var(--text-secondary); margin: 0; margin-top: 2px;">${f.recommended_action || 'Follow up required'}</p>
                        </div>
                        <span style="font-size: 0.75rem; color: var(--danger); font-weight: 600; background: var(--danger-bg); padding: 2px 6px; border-radius: 4px;">${f.days_inactive}d inactive</span>
                    </div>
                `).join('')}
            </div>
        `;
    } else {
        followUpsHtml = window.components.createEmptyState('bell', 'All Caught Up', 'No pending follow ups today.');
    }

    const html = `
        <div class="kpi-grid">
            ${window.components.createKPICard('Active Deals', active_deals, 'briefcase', '+12%', 'up')}
            ${window.components.createKPICard('Pipeline Value', window.components.formatCurrency(total_pipeline_value), 'coins', '+5%', 'up')}
            ${window.components.createKPICard('Follow Ups Due', follow_ups_due, 'calendar-check')}
            ${window.components.createKPICard('High Risk Deals', high_risk_deals, 'alert-triangle')}
        </div>
        
        <div class="dashboard-grid">
            <div class="widget-card">
                <div class="widget-header">
                    <h3>Revenue Forecast</h3>
                </div>
                <div class="widget-body">
                    <canvas id="revenueChart" style="width: 100%; height: 300px;"></canvas>
                </div>
            </div>
            
            <div class="widget-card">
                <div class="widget-header">
                    <h3>Follow Up Alerts</h3>
                </div>
                <div class="widget-body" style="max-height: 300px; overflow-y: auto;">
                    ${followUpsHtml}
                </div>
            </div>
        </div>
    `;

    window.postRenderHooks = window.postRenderHooks || {};
    window.postRenderHooks['dashboard'] = () => {
        const ctx = document.getElementById('revenueChart');
        if (ctx) {
            if(window.chartInstances['revenueChart']) window.chartInstances['revenueChart'].destroy();
            window.chartInstances['revenueChart'] = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    datasets: [{
                        label: 'Forecast Revenue (Cr)',
                        data: revenue_forecast.length ? revenue_forecast : [10, 20, 15, 30, 25, 40],
                        backgroundColor: '#4f46e5',
                        borderRadius: 4
                    }]
                },
                options: { responsive: true, maintainAspectRatio: false }
            });
        }
    };

    return html;
};

window.renderDeals = async () => {
    const data = await window.api.fetch('/deals');
    const items = data.items || [];
    
    let rowsHtml = items.map(deal => `
        <tr>
            <td>${deal.deal_id}</td>
            <td class="font-semibold">${deal.client_name}</td>
            <td>${deal.property_name}</td>
            <td>${window.components.createBadge(deal.current_stage, 'primary')}</td>
            <td>${window.components.formatCurrency(deal.deal_value_inr)}</td>
            <td>${deal.expected_close_date}</td>
            <td>
                <button class="btn btn-outline btn-sm">View</button>
            </td>
        </tr>
    `).join('');

    if (items.length === 0) {
        rowsHtml = `<tr><td colspan="7" class="text-center text-muted py-4">No deals found</td></tr>`;
    }

    return `
        <div style="margin-bottom: var(--spacing-lg); display: flex; justify-content: flex-end;">
            <button class="btn btn-primary"><i data-lucide="plus"></i> New Deal</button>
        </div>
        ${window.components.createTable(
            ['ID', 'Client', 'Property', 'Stage', 'Value', 'Expected Close', 'Actions'],
            rowsHtml
        )}
    `;
};

// Generic list renderer for other simple CRUD pages
// Handles TWO backend response formats:
//   Format A (paginated): { items: [...], total: N, page: N, page_size: N }
//   Format B (full list):  { success: true, data: [...] }
const renderGenericList = async (endpoint, title, cols, dataKeyMap, page = 1, pageSize = 20, routeOverride = null) => {
    let response;
    try {
        response = await window.api.fetch(`${endpoint}?page=${page}&page_size=${pageSize}`);
        console.log(`Fetched ${endpoint} (page ${page}):`, response);
    } catch (err) {
        console.error(`Error fetching ${endpoint}:`, err);
        response = { items: [], total: 0 };
    }

    // Detect response format and extract items + total
    let allItems, total, totalPages;

    if (response.items && Array.isArray(response.items)) {
        // Format A: server-side pagination — { items, total, page, page_size }
        allItems = response.items;
        total = response.total || allItems.length;
        totalPages = Math.ceil(total / pageSize);
    } else if (response.data && Array.isArray(response.data)) {
        // Format B: full list — { success, data: [...] }
        // Backend ignores pagination params, so do client-side pagination
        const fullList = response.data;
        total = fullList.length;
        totalPages = Math.ceil(total / pageSize);
        const startIdx = (page - 1) * pageSize;
        allItems = fullList.slice(startIdx, startIdx + pageSize);
    } else {
        console.warn(`Unexpected response format for ${endpoint}:`, response);
        allItems = [];
        total = 0;
        totalPages = 0;
    }

    console.log(`${title}: showing ${allItems.length} items, total ${total}, page ${page}/${totalPages}`);

    let rowsHtml = allItems.map(item => {
        return `<tr>${dataKeyMap.map(key => `<td>${item[key] != null ? item[key] : '-'}</td>`).join('')}</tr>`;
    }).join('');

    if (allItems.length === 0) {
        rowsHtml = `<tr><td colspan="${cols.length}" style="text-align:center; padding: 2rem;">
            ${window.components.createEmptyState('database', 'No Data', `No ${title.toLowerCase()} found.`)}
        </td></tr>`;
    }

    const tableHtml = window.components.createTable(cols, rowsHtml);
    const routeId = routeOverride || title.toLowerCase().replace(/\s/g, '');
    const paginationHtml = window.components.createPagination(page, totalPages, routeId);
    return tableHtml + paginationHtml;
};

window.renderClients = (page = 1) => renderGenericList('/clients', 'Clients', ['Name', 'City', 'Budget', 'Type'], ['full_name', 'city', 'budget_max_inr', 'client_type'], page);
window.renderProperties = (page = 1) => renderGenericList('/properties', 'Properties', ['Name', 'Type', 'City', 'Price'], ['property_name', 'property_type', 'city', 'asking_price_inr'], page);
window.renderListings = (page = 1) => renderGenericList('/listings', 'Listings', ['Property', 'Agent', 'Status', 'Price'], ['property_id', 'agent_id', 'listing_status', 'current_list_price_inr'], page);
window.renderAgents = (page = 1) => renderGenericList('/agents', 'Agents', ['Name', 'City', 'Tier', 'Target GCI'], ['full_name', 'city', 'performance_tier', 'target_annual_gci_inr'], page);
window.renderPipeline = (page = 1) => renderGenericList('/pipeline', 'Pipeline', ['Deal', 'Agent', 'Probability', 'Weighted GCI'], ['deal_id', 'agent_id', 'close_probability_pct', 'weighted_gci_inr'], page);
window.renderFollowUps = (page = 1) => renderGenericList('/deals/follow-ups', 'Follow Ups', ['Deal', 'Client', 'Days Inactive', 'Urgency', 'Notes'], ['deal_id', 'client_id', 'days_inactive', 'urgency_level', 'notes'], page);
window.renderRiskCenter = (page = 1) => renderGenericList('/deals/risks', 'Risk Center', ['Deal', 'Client', 'Urgency', 'Days Inactive', 'Status'], ['deal_id', 'client_id', 'urgency_level', 'days_inactive', 'deal_status'], page);
window.renderCampaigns = (page = 1) => renderGenericList('/analytics/campaigns', 'Campaigns', ['Name', 'Channel', 'Spend', 'ROI'], ['campaign_name', 'channel', 'spend_inr', 'roi_pct'], page);

window.renderAnalytics = async () => {
    console.log('Fetching analytics data for Leaderboard and Campaigns');
    const leaderboardHtml = await renderGenericList('/analytics/leaderboard', 'Leaderboard', ['Agent', 'Name', 'Deals Closed', 'Gross GCI', 'Target Attainment'], ['agent_id', 'agent_name', 'total_deals_closed', 'total_gross_gci', 'target_attainment_pct']);
    const campaignsHtml = await renderGenericList('/analytics/campaigns', 'Campaigns', ['Name', 'Channel', 'Spend', 'ROI'], ['campaign_name', 'channel', 'spend_inr', 'roi_pct']);
    return `<div class="analytics-section">${leaderboardHtml}${campaignsHtml}</div>`;
};
