class DashboardCharts {
    /**
     * Checks if all data values in a chart dataset are zero or null.
     * When true, we show an empty-state overlay instead of a blank chart.
     */
    static _allZero(arrays) {
        return arrays.every(arr => arr.every(v => !v || v === 0));
    }

    /**
     * Renders a friendly empty-state overlay on the chart canvas when there
     * is no meaningful data to display (e.g., agent has no closed deals yet).
     */
    static _renderEmptyChartOverlay(canvasId, message = 'No data available yet') {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        const wrapper = canvas.closest('.rf-chart-wrap') || canvas.closest('.fp-chart-wrap') || canvas.parentElement;
        if (!wrapper) return;

        // Remove old overlay if present
        const existing = wrapper.querySelector('.chart-empty-overlay');
        if (existing) existing.remove();

        const overlay = document.createElement('div');
        overlay.className = 'chart-empty-overlay';
        overlay.style.cssText = [
            'position:absolute', 'inset:0', 'display:flex', 'flex-direction:column',
            'align-items:center', 'justify-content:center', 'gap:8px',
            'background:rgba(255,255,255,0.88)', 'border-radius:var(--radius-lg,8px)',
            'pointer-events:none', 'z-index:2'
        ].join(';');
        overlay.innerHTML = `
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>
            </svg>
            <span style="font-size:0.8rem;color:#94a3b8;font-family:Inter,sans-serif;text-align:center;padding:0 1rem">${message}</span>`;

        // Make wrapper relative so overlay positions correctly
        wrapper.style.position = 'relative';
        wrapper.appendChild(overlay);
    }

    static _clearEmptyChartOverlay(canvasId) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        const wrapper = canvas.closest('.rf-chart-wrap') || canvas.closest('.fp-chart-wrap') || canvas.parentElement;
        if (!wrapper) return;
        const existing = wrapper.querySelector('.chart-empty-overlay');
        if (existing) existing.remove();
    }

    static renderRevenueChart(data) {
        const ctx = document.getElementById('revenueChart');
        if (!ctx) return;

        if (window.chartInstances['revenueChart']) {
            window.chartInstances['revenueChart'].destroy();
        }

        const labels  = (data || []).map(d => d.month);
        const actual   = (data || []).map(d => d.actual  || 0);
        const target   = (data || []).map(d => d.target  || 0);
        const forecast = (data || []).map(d => d.forecast || 0);

        // When all actual + forecast values are zero, show a placeholder overlay
        // but still render the target line so the chart is not completely blank.
        const hasContent = !DashboardCharts._allZero([actual, forecast]);
        if (!hasContent) {
            DashboardCharts._renderEmptyChartOverlay('revenueChart', 'No revenue data yet — close your first deal to see forecasts here');
        } else {
            DashboardCharts._clearEmptyChartOverlay('revenueChart');
        }

        // Compute a sensible Y-axis min/max so the target line is always visible
        const allVals = [...actual, ...target, ...forecast].filter(v => v > 0);
        const yMax = allVals.length ? Math.max(...allVals) * 1.25 : 0.1;

        window.chartInstances['revenueChart'] = new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [
                    {
                        label: 'Actual Revenue (₹ Cr)',
                        data: actual,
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
                        data: forecast,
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
                        data: target,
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
                            boxWidth: 12, boxHeight: 2, padding: 16,
                            font: { size: 11, family: 'Inter' }, color: '#64748b'
                        }
                    },
                    tooltip: {
                        backgroundColor: '#fff', titleColor: '#0f172a',
                        bodyColor: '#64748b', borderColor: '#e2e8f0',
                        borderWidth: 1, padding: 12
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { font: { size: 11, family: 'Inter' }, color: '#94a3b8' }
                    },
                    y: {
                        min: 0,
                        suggestedMax: yMax,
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

    static renderFinancialChart(data) {
        const ctx = document.getElementById('financialChart');
        if (!ctx) return;

        if (window.chartInstances['financialChart']) {
            window.chartInstances['financialChart'].destroy();
        }

        const labels   = (data || []).map(d => d.month);
        const gross    = (data || []).map(d => d.gross    || 0);
        const net      = (data || []).map(d => d.net      || 0);
        const target   = (data || []).map(d => d.target   || 0);
        const forecast = (data || []).map(d => d.forecast || 0);

        const hasContent = !DashboardCharts._allZero([gross, net, forecast]);
        if (!hasContent) {
            DashboardCharts._renderEmptyChartOverlay('financialChart', 'No commission data yet — deals in your pipeline will appear here once closed');
        } else {
            DashboardCharts._clearEmptyChartOverlay('financialChart');
        }

        const allVals = [...gross, ...net, ...target, ...forecast].filter(v => v > 0);
        const yMax = allVals.length ? Math.max(...allVals) * 1.25 : 0.1;

        window.chartInstances['financialChart'] = new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [
                    {
                        label: 'Gross GCI',
                        data: gross,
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
                        data: net,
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
                        data: target,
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
                        data: forecast,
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
                        padding: 12
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { font: { size: 11, family: 'Inter' }, color: '#94a3b8' }
                    },
                    y: {
                        min: 0,
                        suggestedMax: yMax,
                        grid: { color: '#f1f5f9', lineWidth: 1 },
                        ticks: {
                            font: { size: 11, family: 'Inter' },
                            color: '#94a3b8',
                            callback: v => `₹${v.toFixed(1)}Cr`
                        }
                    }
                }
            }
        });
    }
}

window.DashboardCharts = DashboardCharts;
