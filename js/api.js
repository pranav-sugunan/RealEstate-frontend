// api.js

const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
    ? 'http://localhost:8000/api/v1' 
    : '/api/v1';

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
            // Return an empty state object to prevent frontend crashes when API fails
            return { success: false, data: {}, items: [], total: 0 };
        }
    }
};
