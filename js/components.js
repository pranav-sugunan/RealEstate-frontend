// components.js

window.components = {
    createKPICard(title, value, icon, trendStr = null, trendClass = '') {
        let trendHtml = '';
        if (trendStr) {
            const arrow = trendClass === 'up' ? '<i data-lucide="arrow-up-right"></i>' : '<i data-lucide="arrow-down-right"></i>';
            trendHtml = `<div class="kpi-trend ${trendClass}">${arrow} ${trendStr}</div>`;
        }
        return `
            <div class="kpi-card">
                <div class="kpi-header">
                    <span>${title}</span>
                    <div class="kpi-icon"><i data-lucide="${icon}"></i></div>
                </div>
                <div class="kpi-value">${value}</div>
                ${trendHtml}
            </div>
        `;
    },

    createBadge(text, type = 'primary') {
        return `<span class="badge badge-${type}">${text}</span>`;
    },

    // Pagination component: generates Prev/Next buttons updating hash navigation
    createPagination(currentPage, totalPages, routeId) {
        const prevDisabled = currentPage <= 1 ? 'disabled' : '';
        const nextDisabled = currentPage >= totalPages ? 'disabled' : '';
        const prevHash = currentPage - 1 > 1 ? `${routeId}?page=${currentPage - 1}` : `${routeId}`;
        const nextHash = `${routeId}?page=${currentPage + 1}`;
        return `
            <div class="pagination" style="display:flex; justify-content:center; gap:var(--spacing-sm); margin-top:var(--spacing-md);">
                <button class="btn btn-outline" onclick="window.location.hash='${prevHash}'" ${prevDisabled}>Prev</button>
                <span>Page ${currentPage} of ${totalPages}</span>
                <button class="btn btn-outline" onclick="window.location.hash='${nextHash}'" ${nextDisabled}>Next</button>
            </div>
        `;
    },

    createTable(headers, rowsHtml) {
        const headersHtml = headers.map(h => `<th>${h}</th>`).join('');
        return `
            <div class="widget-card table-container">
                <table class="data-table">
                    <thead>
                        <tr>${headersHtml}</tr>
                    </thead>
                    <tbody>
                        ${rowsHtml}
                    </tbody>
                </table>
            </div>
        `;
    },

    createEmptyState(icon, title, message) {
        return `
            <div class="empty-state">
                <i data-lucide="${icon}"></i>
                <h3>${title}</h3>
                <p>${message}</p>
            </div>
        `;
    },

    formatCurrency(value) {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(value);
    }
};
