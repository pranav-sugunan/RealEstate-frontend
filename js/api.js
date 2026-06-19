// api.js

const API_BASE_URL = 'http://localhost:8000/api/v1';

window.api = {
    async fetch(endpoint, options = {}) {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            return data;
        } catch (error) {
            console.error(`API Fetch Error (${endpoint}):`, error);
            // Return mock data for development if API fails
            return this.getMockData(endpoint);
        }
    },

    // Get specific mock data based on endpoint pattern to keep UI functional
    getMockData(endpoint) {
        if (endpoint.includes('financial-performance')) {
            return {
                success: true,
                data: [
                    { month_label: "May 2024", total_gross_gci_inr: 6810000, monthly_target_inr: 8249995 },
                    { month_label: "Jun 2024", total_gross_gci_inr: 5752000, monthly_target_inr: 8249995 },
                    { month_label: "Jul 2024", total_gross_gci_inr: 5301000, monthly_target_inr: 8249995 },
                    { month_label: "Aug 2024", total_gross_gci_inr: 5869000, monthly_target_inr: 8249995 },
                    { month_label: "Sep 2024", total_gross_gci_inr: 6655000, monthly_target_inr: 8249995 },
                    { month_label: "Oct 2024", total_gross_gci_inr: 8785000, monthly_target_inr: 8249995 }
                ]
            };
        }
        if (endpoint.includes('dashboard')) {
            return {
                success: true,
                data: {
                    active_deals: 42,
                    total_pipeline_value: 12500000,
                    follow_ups_due: 15,
                    high_risk_deals: 3,
                    revenue_forecast: [10, 25, 40, 35, 50, 75]
                }
            };
        }
        if (endpoint.includes('deals') && !endpoint.includes('follow-ups') && !endpoint.includes('risks')) {
            return {
                success: true,
                items: [
                    { deal_id: 'D-101', client_name: 'John Doe', property_name: 'Sunset Villa', current_stage: 'Negotiation', deal_value_inr: 50000000, expected_close_date: '2026-06-20', status: 'Active' },
                    { deal_id: 'D-102', client_name: 'Jane Smith', property_name: 'Ocean View Apt', current_stage: 'Contract Signed', deal_value_inr: 25000000, expected_close_date: '2026-06-15', status: 'Active' }
                ]
            };
        }
        // Generic empty state
        return { success: true, items: [], data: {} };
    }
};
