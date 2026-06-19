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

    createPagination(currentPage, totalPages, routeId) {
        const prevDisabled = currentPage <= 1 ? 'disabled' : '';
        const nextDisabled = currentPage >= totalPages ? 'disabled' : '';
        const prevHash = currentPage > 1 ? `${routeId}?page=${currentPage - 1}` : `${routeId}`;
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
        const tableId = 'tbl_' + Math.random().toString(36).substr(2, 9);
        const headersHtml = headers.map((h,i)=>`<th data-index="${i}" style="cursor:pointer;user-select:none;">${h}</th>`).join('');
        const tableHtml = `
            <div class="widget-card table-container">
                <table id="${tableId}" class="data-table sortable">
                    <thead>
                        <tr>${headersHtml}</tr>
                    </thead>
                    <tbody>
                        ${rowsHtml}
                    </tbody>
                </table>
            </div>
        `;
        const script = `
            <script>
                (function(){
                    const table = document.getElementById('${tableId}');
                    const headers = table.querySelectorAll('th');
                    const sortState = {};
                    headers.forEach(th=>{
                        const idx = parseInt(th.dataset.index);
                        th.addEventListener('click',()=>{
                            const tbody = table.querySelector('tbody');
                            const rows = Array.from(tbody.querySelectorAll('tr'));
                            const asc = !(sortState[idx] && sortState[idx]==='asc');
                            rows.sort((a,b)=>{
                                const aText = a.children[idx].textContent.trim();
                                const bText = b.children[idx].textContent.trim();
                                const aNum = parseFloat(aText.replace(/[^0-9.-]+/g,''));
                                const bNum = parseFloat(bText.replace(/[^0-9.-]+/g,''));
                                const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
                                const aIsDate = dateRegex.test(aText);
                                const bIsDate = dateRegex.test(bText);
                                if (aIsDate && bIsDate) {
                                    const aTime = new Date(aText).getTime();
                                    const bTime = new Date(bText).getTime();
                                    return asc ? aTime - bTime : bTime - aTime;
                                }
                                if (!isNaN(aNum) && !isNaN(bNum)) {
                                    return asc ? aNum - bNum : bNum - aNum;
                                }
                                return asc ? aText.localeCompare(bText) : bText.localeCompare(aText);
                            });
                            tbody.innerHTML = '';
                            rows.forEach(r=>tbody.appendChild(r));
                            sortState[idx] = asc ? 'asc' : 'desc';
                        });
                    });
                })();
            </script>
        `;
        return tableHtml + script;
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
    },

    createStageCard(stageCounts) {
        const totalDeals = Object.values(stageCounts).reduce((a, b) => a + b, 0) || 1;
        const colors = {
            'Lead': '#cbd5e1',           // slate-300
            'Qualified': '#94a3b8',      // slate-400
            'Site Visit': '#a5b4fc',     // indigo-300
            'Negotiation': '#818cf8',    // indigo-400
            'Under Contract': '#6366f1', // indigo-500
            'Closed Won': '#10b981',     // emerald-500 (success)
            'On Hold': '#f59e0b',        // amber-500 (warning)
            'Closed Lost': '#ef4444',     // red-500 (danger)
            'Expired': '#cbd5e1'         // slate-300
        };
        const rows = Object.entries(stageCounts).map(([stage, count]) => {
            const percentage = ((count / totalDeals) * 100).toFixed(0);
            const color = colors[stage] || '#4f46e5';
            return `
                <tr style="border-bottom: 1px solid var(--border);">
                    <td style="font-weight: 500; font-size: 0.825rem; color: var(--text-primary); padding: 8px 0; width: 35%;">${stage}</td>
                    <td style="padding: 8px 12px; width: 50%;">
                        <div class="stage-bar-track" style="height: 6px; background: #e2e8f0; border-radius: var(--radius-full); overflow: hidden;">
                            <div class="stage-bar-fill" style="width: ${percentage}%; height: 100%; background: ${color}; border-radius: var(--radius-full); transition: width 0.6s ease;"></div>
                        </div>
                    </td>
                    <td style="text-align: right; font-weight: 600; font-size: 0.825rem; color: var(--text-primary); padding: 8px 0; width: 15%;">${count}</td>
                </tr>`;
        }).join('');
        return `
            <div class="widget-card stage-count-card">
                <div class="widget-header">
                    <h3 style="font-size: 1rem; font-weight: 600; color: var(--text-primary); margin: 0;">Deal Stages</h3>
                </div>
                <div class="widget-body" style="padding: var(--spacing-lg); overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse;">
                        <tbody>
                            ${rows}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }
};
