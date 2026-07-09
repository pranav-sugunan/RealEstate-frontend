window.chartInstances = {};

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

    const formattedValue = UIComponents.formatCurrency(f.deal_value_inr || 0);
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
                    <span class="detail-label">Property Name</span>
                    <span class="detail-value">${f.property_name || 'N/A'}</span>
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

/**
 * Format a date string (YYYY-MM-DD or ISO) into "Jul 29, 2025" display format.
 * @param {string} dateStr
 * @returns {string}
 */
const _formatAiDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    const d = new Date(dateStr.split(' ')[0]); // handle "2025-07-29 10:30:00" form
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

/**
 * Resolve the CSS modifier class for a sentiment value.
 * @param {string} sentiment
 * @returns {'positive'|'negative'|'neutral'}
 */
const _sentimentClass = (sentiment) => {
    const s = (sentiment || '').toLowerCase();
    if (s === 'positive') return 'positive';
    if (s === 'negative') return 'negative';
    return 'neutral';
};

/** Module-level store — populated once per dashboard load, reused by filter. */
let _aiSuggestionsCache = [];

/**
 * Render a single AI suggestion card to an HTML string.
 * @param {object} s - Suggestion object from the API.
 * @returns {string}
 */
const _buildSuggestionCardHTML = (s) => {
    const sentClass   = _sentimentClass(s.sentiment);
    const sentLabel   = s.sentiment  || 'Neutral';
    const topicLabel  = s.topic      || 'General';
    const dateLabel   = _formatAiDate(s.call_date);

    return `
    <div class="ai-suggestion-card">
        <!-- Header: Agent → Client | Date -->
        <div class="ais-card-header">
            <div class="ais-participants">
                <span>${s.agent_name || 'Agent'}</span>
                <span class="ais-arrow">→</span>
                <span>${s.client_name || 'Client'}</span>
            </div>
            <div class="ais-date">
                <i data-lucide="calendar"></i>
                <span>${dateLabel}</span>
            </div>
        </div>

        <!-- Topic + Sentiment row -->
        <div class="ais-meta-row">
            <span class="ais-topic">Topic: ${topicLabel}</span>
            <span class="ais-divider">|</span>
            <span class="ais-sentiment">
                <span class="ais-sentiment-dot ${sentClass}"></span>
                ${sentLabel}
            </span>
        </div>

        <hr class="ais-rule">

        <!-- Summary -->
        <div class="ais-block">
            <div class="ais-block-label">
                <i data-lucide="file-text"></i>
                <span>📝 Summary</span>
            </div>
            <p class="ais-block-text">${s.summary || '—'}</p>
        </div>

        <!-- Suggestion -->
        <div class="ais-block">
            <div class="ais-block-label suggestion-label">
                <i data-lucide="lightbulb"></i>
                <span>💡 Suggestion</span>
            </div>
            <p class="ais-block-text">${s.suggestion || '—'}</p>
        </div>

        <div class="ais-delete-row" style="text-align: right; margin-top: 10px;">
            <button class="ais-delete-btn" onclick="window.deleteTranscript('${s.transcript_id}')">
                🗑 Delete
            </button>
        </div>
    </div>`;
};

/**
 * Filter and re-render the suggestions grid by the selected agent name.
 * Called by the filter <select> onchange handler.
 * Exposed globally so inline HTML onchange can reach it.
 */
window.filterAISuggestions = () => {
    const select = document.getElementById('ais-agent-filter');
    const grid   = document.getElementById('ais-cards-grid');
    if (!select || !grid) return;

    const selected = select.value; // '' = All Agents
    const filtered = selected
        ? _aiSuggestionsCache.filter(s => s.agent_name === selected)
        : _aiSuggestionsCache;

    grid.innerHTML = filtered.length
        ? filtered.map(_buildSuggestionCardHTML).join('')
        : `<div class="ai-suggestions-empty">No suggestions found for ${selected}.</div>`;

    // Re-init Lucide icons inside the freshly-rendered grid
    if (window.lucide) window.lucide.createIcons();

    // Update count badge
    const badge = document.getElementById('ais-count-badge');
    if (badge) badge.textContent = filtered.length;
};

window.deleteTranscript = async (transcriptId) => {
    if (!confirm('Are you sure you want to delete this transcript?')) return;
    try {
        const res = await ApiService.deleteTranscript(transcriptId);
        if (res.success || res.status_code === 200) {
            _aiSuggestionsCache = _aiSuggestionsCache.filter(s => s.transcript_id !== transcriptId);
            window.filterAISuggestions();
        } else {
            alert('Failed to delete transcript.');
        }
    } catch (e) {
        console.error('Error deleting transcript:', e);
        alert('An error occurred while deleting.');
    }
};

/**
 * Initial render of the AI Suggestions section.
 * Populates the module-level cache, builds the filter bar, and renders all cards.
 * @param {object} aiRes - Raw API response from ApiService.getAISuggestions()
 * @returns {string} Full HTML for the inner contents of the AI card section.
 */
const renderAISuggestionCards = (aiRes) => {
    _aiSuggestionsCache = (aiRes && (aiRes.data || aiRes.items)) || [];

    if (!_aiSuggestionsCache.length) {
        return `<div class="ai-suggestions-empty">No call transcripts or AI suggestions available today.</div>`;
    }

    // Derive unique agent names (preserving insertion order)
    const agentNames = [...new Set(_aiSuggestionsCache.map(s => s.agent_name).filter(Boolean))];

    const filterBar = `
    <div class="ais-filter-bar">
        <div class="ais-filter-left">
            <i data-lucide="users" class="ais-filter-icon"></i>
            <span class="ais-filter-label">Filter by Agent</span>
        </div>
        <div class="ais-filter-right">
            <div class="ais-select-wrap">
                <i data-lucide="chevron-down" class="ais-select-chevron"></i>
                <select id="ais-agent-filter" class="ais-agent-select" onchange="filterAISuggestions()">
                    <option value="">All Agents (${agentNames.length})</option>
                    ${agentNames.map(name => `<option value="${name}">${name}</option>`).join('')}
                </select>
            </div>
            <span class="ais-count-pill">
                <span id="ais-count-badge">${_aiSuggestionsCache.length}</span> conversations
            </span>
        </div>
    </div>`;

    const cards = _aiSuggestionsCache.map(_buildSuggestionCardHTML).join('');

    return `${filterBar}<div id="ais-cards-grid" class="ai-suggestions-grid">${cards}</div>`;};

window.renderDashboard = async () => {
    const authority = AuthService.getStoredAuthority();
    const isLeadership = authority === 'Manager';
    const isManager = false;

    // AI suggestions are restricted to brokerage heads (Manager authority) only.
    // Agents never trigger the API call — null is resolved immediately.
    const [dashboardRes, followUpsRes, financialRes, aiRes] = await Promise.all([
        ApiService.getDashboard(),
        ApiService.getFollowUps(),
        ApiService.getFinancialPerformance(),
        isLeadership ? ApiService.getAISuggestions() : Promise.resolve(null),
    ]);

    const financialData = financialRes.data || [];
    const {
        active_deals = 0, total_pipeline_value = 0, follow_ups_due = 0, high_risk_deals = 0,
        revenue_forecast = [], revenue_forecast_detail = [], current_revenue = 0, forecast_year_end = 0,
        closed_revenue = 0, pipeline_revenue = 0, forecast_growth_pct = 0, best_forecast_month = '',
        forecast_accuracy_pct = 0, expected_closures_this_quarter = 0, latest_gross_gci = 0,
        gross_mom_growth_pct = 0, forecast_confidence_pct = 0, target_achievement_pct = 0,
        latest_agent_earnings = 0, agent_mom_growth_pct = 0, latest_net_commission = 0,
        net_commission_mom_growth_pct = 0, top_performing_month = '', active_revenue_deals = 0,
        financial_performance_detail = [], recent_agent_earnings_sparkline = [], stage_counts = {},
        active_deals_trend_pct = 0, pipeline_value_trend_pct = 0, agent_split_pct = 60,
        broker_split_pct = 30, team_split_pct = 10
    } = dashboardRes.data || {};

    const followUps = followUpsRes.items || followUpsRes.data || [];
    const highUrgencyFollowUps = followUps.filter(f =>
        (f.urgency_level || '').toLowerCase() === 'high' &&
        (f.deal_status || '').toLowerCase() !== 'closed lost' &&
        (f.deal_status || '').toLowerCase() !== 'expired'
    ).sort((a, b) => (b.days_inactive || 0) - (a.days_inactive || 0));

    window.highUrgencyFollowUpsCache = {};
    highUrgencyFollowUps.forEach(f => {
        window.highUrgencyFollowUpsCache[f.deal_id] = f;
    });

    const followUpsHeader = `<div class="flex justify-between items-center mb-4">
        <h3 class="text-lg font-semibold">Follow Up Alerts</h3>
        <a href="#deals?tab=followups" class="text-primary hover:underline">View All</a>
    </div>`;

    const totalAlerts = highUrgencyFollowUps.length;
    const summaryBanner = `<div class="summary-banner flex items-center justify-between px-4 py-2 mb-4 rounded-lg" style="background-color: var(--primary-light); color: var(--primary);">
        <span>${totalAlerts} high urgency deals require follow-up</span>
    </div>`;

    const followUpsHtml = highUrgencyFollowUps.length > 0
        ? highUrgencyFollowUps.map(f => `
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
                </div>
            </div>`).join('')
        : UIComponents.createEmptyState('bell', 'All Caught Up', 'No high urgency follow ups today.');

    const alertsSection = `${followUpsHeader}\n${summaryBanner}\n${followUpsHtml}`;

    const activeDealsTrendStr = active_deals_trend_pct >= 0 ? `+${active_deals_trend_pct}%` : `${active_deals_trend_pct}%`;
    const activeDealsTrendClass = active_deals_trend_pct >= 0 ? 'up' : 'down';
    const pipelineTrendStr = pipeline_value_trend_pct >= 0 ? `+${pipeline_value_trend_pct}%` : `${pipeline_value_trend_pct}%`;
    const pipelineTrendClass = pipeline_value_trend_pct >= 0 ? 'up' : 'down';

    const html = `
        <div class="kpi-grid">
            ${UIComponents.createKPICard(isLeadership ? 'Company Active Deals' : (isManager ? 'Team Active Deals' : 'My Active Deals'), active_deals, 'briefcase', activeDealsTrendStr, activeDealsTrendClass)}
            ${UIComponents.createKPICard(isLeadership ? 'Company Pipeline' : (isManager ? 'Team Pipeline' : 'My Pipeline Value'), UIComponents.formatCurrency(total_pipeline_value), 'coins', pipelineTrendStr, pipelineTrendClass)}
            ${UIComponents.createKPICard('Follow Ups Due', follow_ups_due, 'calendar-check')}
            ${UIComponents.createKPICard('High Risk Deals', high_risk_deals, 'alert-triangle')}
        </div>
        <div class="dashboard-grid">
            <div class="widget-card revenue-forecast-card">
                <div class="rf-header">
                    <div>
                        <h3 class="rf-title">Revenue Forecast</h3>
                        <p class="rf-subtitle">Projected revenue &amp; commission performance</p>
                    </div>
                    <span class="rf-trend-badge ${forecast_growth_pct >= 0 ? 'rf-trend-up' : 'rf-trend-down'}">
                        ${forecast_growth_pct >= 0 ? '▲' : '▼'} ${Math.abs(forecast_growth_pct)}% MoM
                    </span>
                </div>
                <div class="rf-chart-wrap">
                    <canvas id="revenueChart"></canvas>
                </div>
                <div class="rf-kpi-row">
                    <div class="rf-kpi">
                        <span class="rf-kpi-value">${UIComponents.formatCurrency(current_revenue)}</span>
                        <span class="rf-kpi-label">Current Revenue</span>
                    </div>
                    <div class="rf-kpi">
                        <span class="rf-kpi-value">${UIComponents.formatCurrency(forecast_year_end)}</span>
                        <span class="rf-kpi-label">Year-End Forecast</span>
                    </div>
                    <div class="rf-kpi">
                        <span class="rf-kpi-value">${UIComponents.formatCurrency(closed_revenue)}</span>
                        <span class="rf-kpi-label">Closed Revenue</span>
                    </div>
                    <div class="rf-kpi">
                        <span class="rf-kpi-value">${UIComponents.formatCurrency(pipeline_revenue)}</span>
                        <span class="rf-kpi-label">Pipeline Revenue</span>
                    </div>
                </div>
            </div>
            <div class="widget-card fp-card">
                <div class="fp-header">
                    <div>
                        <h3 class="fp-title">Financial Performance</h3>
                        <p class="fp-subtitle">Revenue and commission insights</p>
                    </div>
                    <span class="fp-badge ${gross_mom_growth_pct >= 0 ? 'up' : 'down'}">
                        ${gross_mom_growth_pct >= 0 ? '▲' : '▼'} ${Math.abs(gross_mom_growth_pct)}% MoM
                    </span>
                </div>
                <div class="fp-kpi-section">
                    <div class="fp-headline-group">
                        <span class="fp-headline-label">Gross Commission Income (GCI)</span>
                        <h1 class="fp-headline-val">${UIComponents.formatCurrency(latest_gross_gci)}</h1>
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
                <div class="fp-chart-wrap">
                    <canvas id="financialChart"></canvas>
                </div>
            </div>
            <div class="widget-card">
                <div class="widget-header"><h3>Follow Up Alerts</h3></div>
                <div class="widget-body" style="max-height: 300px; overflow-y: auto;">${alertsSection}</div>
            </div>
            ${UIComponents.createStageCard(stage_counts)}
        </div>

        ${isLeadership ? `
        <!-- AI Suggestions & Coaching Section — visible to brokerage heads only -->
        <div class="widget-card ai-suggestions-section" style="grid-column: 1 / -1;">
            <div class="ai-suggestions-header">
                <i data-lucide="sparkles"></i>
                <h3>🤖 AI Suggestions</h3>
            </div>
            ${renderAISuggestionCards(aiRes)}
        </div>` : ''}`;

    window.postRenderHooks = window.postRenderHooks || {};
    window.postRenderHooks['dashboard'] = () => {
        DashboardCharts.renderRevenueChart(revenue_forecast_detail);
        DashboardCharts.renderFinancialChart(financial_performance_detail);
        if (window.lucide) {
            window.lucide.createIcons();
        }
    };

    return html;
};
