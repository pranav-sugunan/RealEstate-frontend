class DataTableManager {
    static async renderList(endpoint, columns, dataKeys, page = 1, pageSize = 20, routeId = 'list') {
        const response = await ApiService.fetch(`${endpoint}?page=${page}&page_size=${pageSize}`);

        let items, total, totalPages;

        if (response.items && Array.isArray(response.items)) {
            items = response.items;
            total = response.total || items.length;
            totalPages = Math.ceil(total / pageSize);
        } else if (response.data && Array.isArray(response.data)) {
            const fullList = response.data;
            total = fullList.length;
            totalPages = Math.ceil(total / pageSize);
            const startIdx = (page - 1) * pageSize;
            items = fullList.slice(startIdx, startIdx + pageSize);
        } else {
            items = [];
            total = 0;
            totalPages = 0;
        }

        const rows = items.map(item =>
            dataKeys.map(key => {
                const value = item[key];
                if (typeof value === 'number' && key.includes('inr')) {
                    return UIComponents.formatCurrency(value);
                }
                return value != null ? String(value) : '-';
            })
        );

        const tableHtml = UIComponents.createDataTable(columns, rows);
        const paginationHtml = UIComponents.createPagination(page, totalPages, routeId);

        return { html: tableHtml + paginationHtml, total, totalPages, items };
    }

    static buildRow(item, keys) {
        return `<tr>${keys.map(key => `<td>${item[key] != null ? item[key] : '-'}</td>`).join('')}</tr>`;
    }
}

window.DataTableManager = DataTableManager;
