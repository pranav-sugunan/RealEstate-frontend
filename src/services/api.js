// Backend API always runs on port 8000, frontend may run on different port
const API_BASE_URL = 'http://localhost:8000/api/v1';

class ApiService {
    static async fetch(endpoint, options = {}) {
        try {
            // Inject Bearer token if available
            const token = localStorage.getItem('crm_auth_token');
            const headers = {
                'Content-Type': 'application/json',
                ...options.headers,
            };
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                headers,
                ...options,
            });

            // Auto-redirect on 401 Unauthorized
            if (response.status === 401) {
                localStorage.removeItem('crm_auth_token');
                localStorage.removeItem('crm_auth_user');
                localStorage.removeItem('crm_auth_permissions');
                localStorage.removeItem('crm_auth_authority');
                window.location.href = 'login.html';
                return { success: false, data: {}, items: [], total: 0 };
            }

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error(`API Fetch Error (${endpoint}):`, error);
            return { success: false, data: {}, items: [], total: 0 };
        }
    }

    static async getDashboard() {
        return this.fetch('/analytics/dashboard');
    }

    static async getFollowUps(page = 1, pageSize = 20) {
        return this.fetch(`/deals/follow-ups?page=${page}&page_size=${pageSize}`);
    }

    static async getFinancialPerformance() {
        return this.fetch('/analytics/financial-performance');
    }

    static async getDeals(page = 1, pageSize = 10) {
        return this.fetch(`/deals/?page=${page}&page_size=${pageSize}`);
    }

    static async getPipeline(page = 1, pageSize = 20) {
        return this.fetch(`/pipeline/?page=${page}&page_size=${pageSize}`);
    }

    static async getPipelineForecast() {
        return this.fetch('/pipeline/forecast');
    }

    static async getRisks(page = 1, pageSize = 20) {
        return this.fetch(`/deals/risks?page=${page}&page_size=${pageSize}`);
    }

    static async getClients(page = 1, pageSize = 20) {
        return this.fetch(`/clients/?page=${page}&page_size=${pageSize}`);
    }

    static async getProperties(page = 1, pageSize = 20) {
        return this.fetch(`/properties/?page=${page}&page_size=${pageSize}`);
    }

    static async getListings(page = 1, pageSize = 20) {
        return this.fetch(`/listings/?page=${page}&page_size=${pageSize}`);
    }

    static async getAgents(page = 1, pageSize = 20) {
        return this.fetch(`/agents/?page=${page}&page_size=${pageSize}`);
    }

    static async getAnalytics(page = 1, pageSize = 20) {
        return this.fetch(`/analytics/leaderboard?page=${page}&page_size=${pageSize}`);
    }

    static async getCampaigns(page = 1, pageSize = 20) {
        return this.fetch(`/analytics/campaigns?page=${page}&page_size=${pageSize}`);
    }

    static async getUserProfile() {
        return this.fetch('/users/profile');
    }

    static async getAISuggestions(limit = 1000) {
        return this.fetch(`/ai/suggestions?limit=${limit}`);
    }

    static async deleteTranscript(transcriptId) {
        return this.fetch(`/ai/suggestions/${transcriptId}`, {
            method: 'DELETE'
        });
    }
}

window.ApiService = ApiService;
