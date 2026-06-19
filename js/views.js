// views.js

// Keep track of chart instances to destroy them before re-rendering
window.chartInstances = {};

// Helper for generating sparklines
const generateSparklineSVG = (data, width = 90, height = 24) => {
    if (!data || data.length < 2) return '';
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    const points = data.map((val, idx) => {
        const x = (idx / (data.length - 1)) * width;
        const y = height - ((val - min) / range) * height;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" style="overflow: visible;">
        <polyline fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="${points}" />
    </svg>`;
};

window.showDealDetailsModal = (dealId) => {
    const f = window.highUrgencyFollowUpsCache && window.highUrgencyFollowUpsCache[dealId];
    if (!f) return;
    
    const formattedValue = window.components.formatCurrency(f.deal_value_inr || 0);
    const modalId = 'deal_details_modal';
    let modal = document.getElementById(modalId);
    if (!modal) {
        modal = document.createElement('div');
        modal.id = modalId;
        modal.className = 'modal-backdrop';
        document.body.appendChild(modal);
    }
    
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Deal Details: ${f.deal_id}</h3>
                <button class="close-btn" onclick="document.getElementById('${modalId}').style.display='none'">&times;</button>
            </div>
            <div class="modal-body">
                <div class="detail-row">
                    <span class="detail-label">Deal ID</span>
                    <span class="detail-value font-mono">${f.deal_id}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Client Name</span>
                    <span class="detail-value font-semibold">${f.client_name || 'N/A'}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Client ID</span>
                    <span class="detail-value font-mono">${f.client_id}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Property Name</span>
                    <span class="detail-value">${f.property_name || 'N/A'}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Property ID</span>
                    <span class="detail-value font-mono">${f.property_id || 'N/A'}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Property Type</span>
                    <span class="detail-value badge badge-outline">${f.property_type || 'N/A'}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Deal Value</span>
                    <span class="detail-value text-primary font-bold">${formattedValue}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Current Stage</span>
                    <span class="detail-value font-semibold text-primary">${f.current_stage || 'N/A'}</span>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-primary" onclick="document.getElementById('${modalId}').style.display='none'">Close</button>
            </div>
        </div>
    `;
    modal.style.display = 'flex';
};

window.renderDashboard = async () => {
    // Ensure components library is loaded
    if (!window.components) {
        console.error('Components library not loaded');
        return `<div class="empty-state"><p>Component library missing.</p></div>`;
    }

    // Fetch required data
    const [dashboardRes, followUpsRes, financialRes] = await Promise.all([
        window.api.fetch('/analytics/dashboard'),
        window.api.fetch('/deals/follow-ups'),
        window.api.fetch('/analytics/financial-performance')
    ]);

    console.log('Dashboard API response:', dashboardRes);
    console.log('Follow‑ups API response:', followUpsRes);
    console.log('Financial API response:', financialRes);

    const financialData = financialRes.data || [];
    // take the last 6 months for chart display
    const recentFinancials = financialData.slice(-6);
    const { active_deals = 0, total_pipeline_value = 0, follow_ups_due = 0, high_risk_deals = 0, revenue_forecast = [],
        revenue_forecast_detail = [], current_revenue = 0, forecast_year_end = 0, closed_revenue = 0,
        pipeline_revenue = 0, forecast_growth_pct = 0, best_forecast_month = '',
        forecast_accuracy_pct = 0, expected_closures_this_quarter = 0,
        latest_gross_gci = 0, gross_mom_growth_pct = 0, forecast_confidence_pct = 0, target_achievement_pct = 0,
        latest_agent_earnings = 0, agent_mom_growth_pct = 0, latest_net_commission = 0, net_commission_mom_growth_pct = 0,
        top_performing_month = '', active_revenue_deals = 0, financial_performance_detail = [], recent_agent_earnings_sparkline = [],
        stage_counts = {} } = dashboardRes.data || {};
    const followUps = (followUpsRes.items || followUpsRes.data || []);
    // Filter to only high urgency follow-ups, excluding Closed Lost and Expired
    const highUrgencyFollowUps = followUps.filter(f => 
        (f.urgency_level || '').toLowerCase() === 'high' && 
        (f.deal_status || '').toLowerCase() !== 'closed lost' && 
        (f.deal_status || '').toLowerCase() !== 'expired'
    );
    // Sort by days inactive descending
    highUrgencyFollowUps.sort((a, b) => (b.days_inactive || 0) - (a.days_inactive || 0));
    
    // Store in global cache for the modal viewer
    window.highUrgencyFollowUpsCache = window.highUrgencyFollowUpsCache || {};
    highUrgencyFollowUps.forEach(f => {
        window.highUrgencyFollowUpsCache[f.deal_id] = f;
    });

    if (!Array.isArray(revenue_forecast) || revenue_forecast.length === 0) {
        console.warn('Revenue forecast data missing or empty, using placeholder values');
    }
    if (followUpsRes.success === false) {
        console.error('Failed to fetch follow‑ups data');
    }
    console.log('High urgency follow‑ups count:', highUrgencyFollowUps.length);

    // Header with title and View All link
    const followUpsHeader = `<div class="flex justify-between items-center mb-4">
        <h3 class="text-lg font-semibold">Follow Up Alerts</h3>
        <a href="#follow-ups" class="text-primary hover:underline" id="viewAllFollowUps">View All</a>
    </div>`;

    // Compute summary statistics
    const totalAlerts = highUrgencyFollowUps.length;
    const summaryText = `${totalAlerts} high urgency deals require follow‑up`;

    // Summary banner
    const summaryBanner = `<div class="summary-banner flex items-center justify-between px-4 py-2 mb-4 rounded-lg" style="background-color: var(--primary-light); color: var(--primary);">
        <span id="summaryText">${summaryText}</span>
    </div>`;

    let followUpsHtml = '';
    if (highUrgencyFollowUps.length > 0) {
        // Map over the high urgency list to display follow‑ups
        followUpsHtml = highUrgencyFollowUps.map(f => `
            <div class="alert-card p-4 mb-4 shadow-sm rounded-lg" style="border-color: var(--danger);">
                <div class="flex justify-between items-start mb-2">
                    <div class="flex-1">
                        <p class="font-medium text-sm text-primary mb-1">${f.client_name || f.client_id || 'Client'} (Deal ${f.deal_id})</p>
                        <p class="text-xs text-muted">${f.notes || 'Follow up required'}</p>
                    </div>
                    <span class="badge badge-danger ml-2 whitespace-nowrap">High Urgency</span>
                </div>
                <div class="flex gap-2 mt-2">
                    <button class="btn btn-primary btn-sm" onclick="window.showDealDetailsModal('${f.deal_id}')">View Details</button>
                    <button class="btn btn-outline btn-sm">Schedule Follow-up</button>
                </div>
            </div>`).join('');
    } else {
        followUpsHtml = window.components.createEmptyState('bell', 'All Caught Up', 'No high urgency follow ups today.');
    }

    // Combine header, summary, and alerts HTML
const alertsSection = `${followUpsHeader}\n${summaryBanner}\n${followUpsHtml}`;
console.log('Rendered alertsSection HTML:', alertsSection);


    // Stage counts are now loaded directly from the backend dashboard summary endpoint
// active_deals is now correctly computed by the backend from the deals CSV

const html = `
    <div class="kpi-grid">
        ${window.components.createKPICard('Active Deals', active_deals, 'briefcase', '+12%', 'up')}
        ${window.components.createKPICard('Pipeline Value', window.components.formatCurrency(total_pipeline_value), 'coins', '+5%', 'up')}
        ${window.components.createKPICard('Follow Ups Due', follow_ups_due, 'calendar-check')}
        ${window.components.createKPICard('High Risk Deals', high_risk_deals, 'alert-triangle')}
    </div>
    <div class="dashboard-grid">
        <div class="widget-card revenue-forecast-card">
            <!-- Card Header -->
            <div class="rf-header">
                <div>
                    <h3 class="rf-title">Revenue Forecast</h3>
                    <p class="rf-subtitle">Projected revenue &amp; commission performance</p>
                </div>
                <span class="rf-trend-badge ${forecast_growth_pct >= 0 ? 'rf-trend-up' : 'rf-trend-down'}">
                    ${forecast_growth_pct >= 0 ? '▲' : '▼'} ${Math.abs(forecast_growth_pct)}% MoM
                </span>
            </div>
            <!-- Chart -->
            <div class="rf-chart-wrap">
                <canvas id="revenueChart"></canvas>
            </div>
            <!-- 4-KPI row -->
            <div class="rf-kpi-row">
                <div class="rf-kpi">
                    <span class="rf-kpi-value">${window.components.formatCurrency(current_revenue)}</span>
                    <span class="rf-kpi-label">Current Revenue</span>
                </div>
                <div class="rf-kpi">
                    <span class="rf-kpi-value">${window.components.formatCurrency(forecast_year_end)}</span>
                    <span class="rf-kpi-label">Year-End Forecast</span>
                </div>
                <div class="rf-kpi">
                    <span class="rf-kpi-value">${window.components.formatCurrency(closed_revenue)}</span>
                    <span class="rf-kpi-label">Closed Revenue</span>
                </div>
                <div class="rf-kpi">
                    <span class="rf-kpi-value">${window.components.formatCurrency(pipeline_revenue)}</span>
                    <span class="rf-kpi-label">Pipeline Revenue</span>
                </div>
            </div>
            <!-- Insight chips -->
            <div class="rf-chips">
                <span class="rf-chip"><span class="rf-chip-dot" style="background:var(--primary)"></span>Best Month: <strong>${best_forecast_month || '—'}</strong></span>
                <span class="rf-chip"><span class="rf-chip-dot" style="background:var(--success)"></span>Forecast Accuracy: <strong>${forecast_accuracy_pct}%</strong></span>
                <span class="rf-chip"><span class="rf-chip-dot" style="background:var(--warning)"></span>Active Deals: <strong>${active_deals}</strong></span>
                <span class="rf-chip"><span class="rf-chip-dot" style="background:#8b5cf6"></span>Q Closures: <strong>${expected_closures_this_quarter}</strong></span>
            </div>
        </div>
        <div class="widget-card fp-card">
            <!-- Card Header -->
            <div class="fp-header">
                <div>
                    <h3 class="fp-title">Financial Performance</h3>
                    <p class="fp-subtitle">Revenue and commission insights</p>
                </div>
                <span class="fp-badge ${gross_mom_growth_pct >= 0 ? 'up' : 'down'}">
                    ${gross_mom_growth_pct >= 0 ? '▲' : '▼'} ${Math.abs(gross_mom_growth_pct)}% MoM
                </span>
            </div>
            
            <!-- Primary KPI Section -->
            <div class="fp-kpi-section">
                <div class="fp-headline-group">
                    <span class="fp-headline-label">Gross Commission Income (GCI)</span>
                    <h1 class="fp-headline-val">${window.components.formatCurrency(latest_gross_gci)}</h1>
                </div>
                <div class="fp-sub-kpis">
                    <div class="fp-sub-kpi">
                        <span class="fp-sub-kpi-val ${gross_mom_growth_pct >= 0 ? 'up' : 'down'}">
                            ${gross_mom_growth_pct >= 0 ? '+' : ''}${gross_mom_growth_pct}%
                        </span>
                        <span class="fp-sub-kpi-label">MoM Growth</span>
                    </div>
                    <div class="fp-sub-kpi">
                        <span class="fp-sub-kpi-val">${forecast_confidence_pct}%</span>
                        <span class="fp-sub-kpi-label">Confidence</span>
                    </div>
                    <div class="fp-sub-kpi">
                        <span class="fp-sub-kpi-val">${target_achievement_pct}%</span>
                        <span class="fp-sub-kpi-label">Target Achievement</span>
                    </div>
                </div>
            </div>

            <!-- Main Visualization -->
            <div class="fp-chart-wrap">
                <canvas id="financialChart"></canvas>
            </div>

            <!-- Lower Analytics Section -->
            <div class="fp-panels">
                <!-- Panel 1: Agent Commission Breakdown -->
                <div class="fp-panel">
                    <div class="fp-panel-header">
                        <span class="fp-panel-title">Agent Commission Breakdown</span>
                    </div>
                    <div class="fp-panel-kpi-row">
                        <div>
                            <div class="fp-panel-value">${window.components.formatCurrency(latest_agent_earnings)}</div>
                            <span class="fp-panel-label">Total Agent Earnings</span>
                        </div>
                        <div class="fp-panel-sparkline-group">
                            <span class="fp-panel-trend ${agent_mom_growth_pct >= 0 ? 'up' : 'down'}">
                                ${agent_mom_growth_pct >= 0 ? '▲' : '▼'} ${Math.abs(agent_mom_growth_pct)}%
                            </span>
                            <div class="fp-sparkline">
                                ${generateSparklineSVG(recent_agent_earnings_sparkline)}
                            </div>
                        </div>
                    </div>
                    <div class="fp-splits-distribution">
                        <span class="fp-split-badge"><span class="fp-split-dot" style="background:#10b981"></span>Agent: <strong>60%</strong></span>
                        <span class="fp-split-badge"><span class="fp-split-dot" style="background:#047857"></span>Broker: <strong>30%</strong></span>
                        <span class="fp-split-badge"><span class="fp-split-dot" style="background:#34d399"></span>Team: <strong>10%</strong></span>
                    </div>
                </div>

                <!-- Panel 2: Net Commission Earned -->
                <div class="fp-panel">
                    <div class="fp-panel-header">
                        <span class="fp-panel-title">Net Commission Earned</span>
                    </div>
                    <div class="fp-panel-kpi-row mb-3">
                        <div>
                            <div class="fp-panel-value">${window.components.formatCurrency(latest_net_commission)}</div>
                            <span class="fp-panel-label">Broker Retained Commission</span>
                        </div>
                        <span class="fp-panel-trend ${net_commission_mom_growth_pct >= 0 ? 'up' : 'down'}" style="align-self: flex-start; margin-top: 4px;">
                            ${net_commission_mom_growth_pct >= 0 ? '▲' : '▼'} ${Math.abs(net_commission_mom_growth_pct)}%
                        </span>
                    </div>
                    <div class="fp-contribution-bars">
                        <div class="fp-bar-group">
                            <div class="fp-bar-labels">
                                <span class="fp-bar-name">Gross Revenue</span>
                                <span class="fp-bar-val">${window.components.formatCurrency(latest_gross_gci)}</span>
                            </div>
                            <div class="fp-bar-track"><div class="fp-bar-fill" style="width: 100%; background: #10b981;"></div></div>
                        </div>
                        <div class="fp-bar-group">
                            <div class="fp-bar-labels">
                                <span class="fp-bar-name">Agent Splits (60%)</span>
                                <span class="fp-bar-val">${window.components.formatCurrency(latest_gross_gci * 0.6)}</span>
                            </div>
                            <div class="fp-bar-track"><div class="fp-bar-fill" style="width: 60%; background: #6ee7b7;"></div></div>
                        </div>
                        <div class="fp-bar-group">
                            <div class="fp-bar-labels">
                                <span class="fp-bar-name">Team Splits (10%)</span>
                                <span class="fp-bar-val">${window.components.formatCurrency(latest_gross_gci * 0.1)}</span>
                            </div>
                            <div class="fp-bar-track"><div class="fp-bar-fill" style="width: 10%; background: #a7f3d0;"></div></div>
                        </div>
                        <div class="fp-bar-group">
                            <div class="fp-bar-labels">
                                <span class="fp-bar-name">Net Commission (30%)</span>
                                <span class="fp-bar-val">${window.components.formatCurrency(latest_net_commission)}</span>
                            </div>
                            <div class="fp-bar-track"><div class="fp-bar-fill" style="width: 30%; background: #047857;"></div></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Insights Footer -->
            <div class="fp-footer">
                <span class="fp-chip"><span class="fp-chip-dot" style="background:#10b981"></span>Top Month: <strong>${top_performing_month || '—'}</strong></span>
                <span class="fp-chip"><span class="fp-chip-dot" style="background:#047857"></span>Accuracy: <strong>${forecast_accuracy_pct}%</strong></span>
                <span class="fp-chip"><span class="fp-chip-dot" style="background:#34d399"></span>Active Deals: <strong>${active_revenue_deals}</strong></span>
                <span class="fp-chip"><span class="fp-chip-dot" style="background:#059669"></span>Q Closures: <strong>${expected_closures_this_quarter}</strong></span>
                <span class="fp-chip"><span class="fp-chip-dot" style="background:#6ee7b7"></span>Achievement: <strong>${target_achievement_pct}%</strong></span>
            </div>
        </div>
        <div class="widget-card">
            <div class="widget-header"><h3>Follow Up Alerts</h3></div>
            <div class="widget-body" style="max-height: 300px; overflow-y: auto;">${alertsSection}</div>
        </div>
        ${window.components.createStageCard(stage_counts)}
    </div>`;
    window.postRenderHooks = window.postRenderHooks || {};
    window.postRenderHooks['dashboard'] = () => {
        const ctx = document.getElementById('revenueChart');
        if (ctx) {
            if (window.chartInstances['revenueChart']) window.chartInstances['revenueChart'].destroy();
            const rfDetail = revenue_forecast_detail.length ? revenue_forecast_detail : [
                {month:'Jan',actual:0.75,target:0.82,forecast:0.79},
                {month:'Feb',actual:0.88,target:0.82,forecast:0.84},
                {month:'Mar',actual:0.93,target:0.82,forecast:0.91},
                {month:'Apr',actual:0.81,target:0.82,forecast:0.88},
                {month:'May',actual:0.75,target:0.82,forecast:0.79},
                {month:'Jun',actual:null,target:0.82,forecast:0.80}
            ];
            const rfLabels = rfDetail.map(d => d.month);
            const rfActual = rfDetail.map(d => d.actual);
            const rfTarget = rfDetail.map(d => d.target);
            const rfForecast = rfDetail.map(d => d.forecast);
            window.chartInstances['revenueChart'] = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: rfLabels,
                    datasets: [
                        {
                            label: 'Actual Revenue (₹ Cr)',
                            data: rfActual,
                            borderColor: '#4f46e5',
                            backgroundColor: 'rgba(79,70,229,0.08)',
                            borderWidth: 2.5,
                            tension: 0.4,
                            fill: true,
                            pointRadius: 4,
                            pointHoverRadius: 7,
                            pointBackgroundColor: '#4f46e5',
                            spanGaps: true
                        },
                        {
                            label: 'Forecast Revenue (₹ Cr)',
                            data: rfForecast,
                            borderColor: '#a5b4fc',
                            backgroundColor: 'transparent',
                            borderWidth: 2,
                            borderDash: [6, 3],
                            tension: 0.4,
                            fill: false,
                            pointRadius: 3,
                            pointHoverRadius: 6,
                            pointBackgroundColor: '#a5b4fc',
                            spanGaps: true
                        },
                        {
                            label: 'Target (₹ Cr)',
                            data: rfTarget,
                            borderColor: '#e2e8f0',
                            backgroundColor: 'transparent',
                            borderWidth: 1.5,
                            borderDash: [4, 4],
                            tension: 0,
                            fill: false,
                            pointRadius: 0,
                            spanGaps: true
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    animation: { duration: 800, easing: 'easeInOutQuart' },
                    interaction: { mode: 'index', intersect: false },
                    plugins: {
                        legend: {
                            position: 'top',
                            align: 'end',
                            labels: {
                                boxWidth: 12,
                                boxHeight: 2,
                                padding: 16,
                                font: { size: 11, family: 'Inter' },
                                color: '#64748b'
                            }
                        },
                        tooltip: {
                            backgroundColor: '#fff',
                            titleColor: '#0f172a',
                            bodyColor: '#64748b',
                            borderColor: '#e2e8f0',
                            borderWidth: 1,
                            padding: 12,
                            callbacks: {
                                label: ctx => {
                                    const val = ctx.parsed.y;
                                    if (val === null || val === undefined) return null;
                                    return ` ${ctx.dataset.label}: ₹${val.toFixed(2)} Cr`;
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            grid: { display: false },
                            ticks: { font: { size: 11, family: 'Inter' }, color: '#94a3b8' }
                        },
                        y: {
                            grid: { color: '#f1f5f9', lineWidth: 1 },
                            ticks: {
                                font: { size: 11, family: 'Inter' }, color: '#94a3b8',
                                callback: v => `₹${v.toFixed(1)}Cr`
                            }
                        }
                    }
                }
            });
        }

        const finCtx = document.getElementById('financialChart');
        if (finCtx) {
            if (window.chartInstances['financialChart']) window.chartInstances['financialChart'].destroy();
            
            const finDetail = financial_performance_detail.length ? financial_performance_detail : [
                {month:'Jan',gross:1.5,net:1.0,target:2.0,forecast:1.6},
                {month:'Feb',gross:2.0,net:1.4,target:2.0,forecast:1.8},
                {month:'Mar',gross:1.8,net:1.2,target:2.0,forecast:1.9},
                {month:'Apr',gross:2.5,net:1.75,target:2.0,forecast:2.3},
                {month:'May',gross:2.2,net:1.54,target:2.0,forecast:2.1},
                {month:'Jun',gross:3.0,net:2.1,target:2.0,forecast:2.6}
            ];
            const finLabels = finDetail.map(d => d.month);
            const finGross = finDetail.map(d => d.gross);
            const finNet = finDetail.map(d => d.net);
            const finTarget = finDetail.map(d => d.target);
            const finForecast = finDetail.map(d => d.forecast);

            window.chartInstances['financialChart'] = new Chart(finCtx, {
                type: 'line',
                data: {
                    labels: finLabels,
                    datasets: [
                        {
                            label: 'Gross GCI',
                            data: finGross,
                            borderColor: '#10b981',
                            backgroundColor: 'rgba(16, 185, 129, 0.06)',
                            borderWidth: 2.5,
                            tension: 0.4,
                            fill: true,
                            pointRadius: 4,
                            pointHoverRadius: 7,
                            pointBackgroundColor: '#10b981',
                            spanGaps: true
                        },
                        {
                            label: 'Net GCI',
                            data: finNet,
                            borderColor: '#047857',
                            backgroundColor: 'transparent',
                            borderWidth: 2,
                            tension: 0.4,
                            fill: false,
                            pointRadius: 3,
                            pointHoverRadius: 6,
                            pointBackgroundColor: '#047857',
                            spanGaps: true
                        },
                        {
                            label: 'Target GCI',
                            data: finTarget,
                            borderColor: '#94a3b8',
                            backgroundColor: 'transparent',
                            borderWidth: 1.5,
                            borderDash: [6, 4],
                            tension: 0,
                            fill: false,
                            pointRadius: 0,
                            spanGaps: true
                        },
                        {
                            label: 'Forecast GCI',
                            data: finForecast,
                            borderColor: '#34d399',
                            backgroundColor: 'transparent',
                            borderWidth: 1.5,
                            borderDash: [2, 4],
                            tension: 0.4,
                            fill: false,
                            pointRadius: 2,
                            pointHoverRadius: 5,
                            pointBackgroundColor: '#34d399',
                            spanGaps: true
                        }
                    ]
                },
                options: { 
                    responsive: true, 
                    maintainAspectRatio: false,
                    animation: { duration: 800, easing: 'easeInOutQuart' },
                    interaction: { mode: 'index', intersect: false },
                    plugins: {
                        legend: {
                            position: 'top',
                            align: 'end',
                            labels: {
                                boxWidth: 12,
                                boxHeight: 2,
                                padding: 16,
                                font: { size: 11, family: 'Inter' },
                                color: '#64748b'
                            }
                        },
                        tooltip: {
                            backgroundColor: '#fff',
                            titleColor: '#0f172a',
                            bodyColor: '#64748b',
                            borderColor: '#e2e8f0',
                            borderWidth: 1,
                            padding: 12,
                            callbacks: {
                                label: ctx => {
                                    const val = ctx.parsed.y;
                                    if (val === null || val === undefined) return null;
                                    return ` ${ctx.dataset.label}: ₹${val.toFixed(2)} Cr`;
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            grid: { display: false },
                            ticks: { font: { size: 11, family: 'Inter' }, color: '#94a3b8' }
                        },
                        y: {
                            grid: { color: '#f1f5f9', lineWidth: 1 },
                            ticks: {
                                font: { size: 11, family: 'Inter' }, color: '#94a3b8',
                                callback: v => `₹${v.toFixed(1)}Cr`
                            }
                        }
                    }
                }
            });
        }
    };

    return html;
};

window.renderDeals = async (page = 1) => {
    const pageSize = 10; // items per page
    // Fetch deals with pagination parameters
    const data = await window.api.fetch(`/deals?page=${page}&page_size=${pageSize}`);
    const items = data.items || [];
    const total = data.total || items.length;
    const totalPages = Math.ceil(total / pageSize);

    let rowsHtml = items.map(deal => `
        <tr>
            <td>${deal.deal_id}</td>
            <td class="font-semibold">${deal.client_name || deal.client_id || '-'}</td>
            <td>${deal.property_name || deal.property_id || '-'}</td>
            <td>${window.components.createBadge(deal.current_stage, 'primary')}</td>
            <td>${window.components.formatCurrency(deal.deal_value_inr)}</td>
            <td>${deal.expected_close_date}</td>
            <td>
                <button class="btn btn-outline btn-sm">View</button>
            </td>
        </tr>`).join('');

    if (items.length === 0) {
        rowsHtml = `<tr><td colspan="7" class="text-center text-muted py-4">No deals found</td></tr>`;
    }

    const tableHtml = window.components.createTable([
        'ID', 'Client', 'Property', 'Stage', 'Value', 'Expected Close', 'Actions'
    ], rowsHtml);

    const paginationHtml = window.components.createPagination(page, totalPages, 'deals');
    return tableHtml + paginationHtml;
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
window.renderRiskCenter = (page = 1) => renderGenericList('/deals/risks', 'Risk Center', ['Deal', 'Client', 'Urgency', 'Days Inactive', 'Status'], ['deal_id', 'client_id', 'urgency_level', 'days_inactive', 'deal_status'], page, 20, 'risk-center');
window.renderCampaigns = (page = 1) => renderGenericList('/analytics/campaigns', 'Campaigns', ['Name', 'Channel', 'Spend', 'ROI'], ['campaign_name', 'channel', 'spend_inr', 'roi_pct'], page);

window.renderAnalytics = async () => {
    console.log('Fetching analytics data for Leaderboard');
    const leaderboardHtml = await renderGenericList('/analytics/leaderboard', 'Leaderboard', ['Agent', 'Name', 'Deals Closed', 'Gross GCI', 'Target Attainment'], ['agent_id', 'agent_name', 'total_deals_closed', 'total_gross_gci', 'target_attainment_pct']);
    return `<div class="analytics-section">${leaderboardHtml}</div>`;
};
