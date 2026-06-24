class UIComponents {
    static createKPICard(title, value, icon, trendStr = null, trendClass = '') {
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
    }

    static createBadge(text, type = 'primary') {
        return `<span class="badge badge-${type}">${text}</span>`;
    }

    static createEmptyState(icon, title, message) {
        return `
            <div class="empty-state">
                <i data-lucide="${icon}"></i>
                <h3>${title}</h3>
                <p>${message}</p>
            </div>
        `;
    }

    static formatCurrency(value) {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(value || 0);
    }

    static createDataTable(headers, rows) {
        const tableId = 'tbl_' + Math.random().toString(36).substr(2, 9);
        const headersHtml = headers.map((h, i) =>
            `<th data-index="${i}" style="cursor:pointer;user-select:none;">${h}</th>`
        ).join('');

        const rowsHtml = rows.length > 0
            ? rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')
            : `<tr><td colspan="${headers.length}" class="text-center text-muted py-4">No data found</td></tr>`;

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
                    if (!table) return;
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
    }

    static createPagination(currentPage, totalPages, routeId) {
        if (totalPages <= 1) return '';

        const prevDisabled = currentPage <= 1 ? 'disabled' : '';
        const nextDisabled = currentPage >= totalPages ? 'disabled' : '';
        
        // Preserve existing query params (like tab)
        const hashParts = window.location.hash.split('?');
        const params = new URLSearchParams(hashParts[1] || '');
        
        // Generate prevHash
        if (currentPage > 1) {
            params.set('page', currentPage - 1);
        } else {
            params.delete('page');
        }
        const prevParamsStr = params.toString();
        const prevHash = `#${routeId}${prevParamsStr ? '?' + prevParamsStr : ''}`;
        
        // Generate nextHash
        params.set('page', currentPage + 1);
        const nextHash = `#${routeId}?${params.toString()}`;

        return `
            <div class="pagination" style="display:flex; justify-content:center; gap:var(--spacing-sm); margin-top:var(--spacing-md);">
                <button class="btn btn-outline" onclick="window.location.hash='${prevHash}'" ${prevDisabled}>Prev</button>
                <span>Page ${currentPage} of ${totalPages}</span>
                <button class="btn btn-outline" onclick="window.location.hash='${nextHash}'" ${nextDisabled}>Next</button>
            </div>
        `;
    }

    static createTabNavigation(tabs, activeTab, route) {
        const tabsHtml = tabs.map(tab => {
            const active = activeTab === tab.id ? 'active' : '';
            return `
                <a href="#${route}?tab=${tab.id}" class="tab-item ${active}" data-tab="${tab.id}">
                    <i data-lucide="${tab.icon}"></i> ${tab.label}
                </a>
            `;
        }).join('');

        return `<div class="tabs-navigation">${tabsHtml}</div>`;
    }

    static createCard(title, content, options = {}) {
        const headerHtml = title ? `<div class="widget-header"><h3>${title}</h3></div>` : '';
        const bodyClass = options.bodyClass || '';
        return `
            <div class="widget-card">
                ${headerHtml}
                <div class="widget-body ${bodyClass}">${content}</div>
            </div>
        `;
    }

    static createStageCard(stageCounts) {
        const totalDeals = Object.values(stageCounts).reduce((a, b) => a + b, 0) || 1;
        const colors = {
            'Lead': '#cbd5e1',
            'Qualified': '#94a3b8',
            'Site Visit': '#a5b4fc',
            'Negotiation': '#818cf8',
            'Under Contract': '#6366f1',
            'Closed Won': '#10b981',
            'On Hold': '#f59e0b',
            'Closed Lost': '#ef4444',
            'Expired': '#cbd5e1'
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

    static generateSparklineSVG(data, width = 90, height = 24) {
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
    }
}

window.UIComponents = UIComponents;
