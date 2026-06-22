class DashboardCharts {
    static renderRevenueChart(data) {
        const ctx = document.getElementById('revenueChart');
        if (!ctx) return;

        if (window.chartInstances['revenueChart']) {
            window.chartInstances['revenueChart'].destroy();
        }

        const labels = (data || []).map(d => d.month);
        const actual = (data || []).map(d => d.actual);
        const target = (data || []).map(d => d.target);
        const forecast = (data || []).map(d => d.forecast);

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

    static renderFinancialChart(data) {
        const ctx = document.getElementById('financialChart');
        if (!ctx) return;

        if (window.chartInstances['financialChart']) {
            window.chartInstances['financialChart'].destroy();
        }

        const labels = (data || []).map(d => d.month);
        const gross = (data || []).map(d => d.gross);
        const net = (data || []).map(d => d.net);
        const target = (data || []).map(d => d.target);
        const forecast = (data || []).map(d => d.forecast);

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
