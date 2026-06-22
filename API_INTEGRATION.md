# API Integration Guide

## Issue Fixed

**Problem**: Tables displayed with no data values
**Root Cause**: API endpoints missing trailing slashes and field names mismatched with backend response
**Solution**: Updated all API endpoints and field mappings to match actual backend structure

---

## Backend API Structure

### Base URL
```
http://127.0.0.1:8000/api/v1
```

### Response Format
All endpoints return paginated data in this format:
```json
{
  "items": [
    { /* data object */ },
    { /* data object */ }
  ],
  "total": 100,
  "page": 1,
  "page_size": 20
}
```

---

## Verified Endpoints

### Analytics Endpoints
✅ **Dashboard Overview**
```
GET /api/v1/analytics/dashboard
Returns: KPI metrics, revenue forecasts, financial performance
```

✅ **Financial Performance**
```
GET /api/v1/analytics/financial-performance
Returns: Detailed financial metrics with historical data
```

✅ **Leaderboard**
```
GET /api/v1/analytics/leaderboard
Returns: Agent performance rankings and metrics
```

✅ **Campaigns**
```
GET /api/v1/analytics/campaigns
Returns: Marketing campaign ROI and performance data
```

### Deals Endpoints
✅ **List Deals**
```
GET /api/v1/deals/
Parameters: page, page_size
Returns: 
  - deal_id
  - client_id
  - agent_id
  - property_id
  - current_stage (Negotiation, Site Visit, Closed Won, etc.)
  - deal_status
  - deal_value_inr
  - close_probability_pct (0-100)
  - days_inactive
  - expected_close_date
  - urgency_level (High, Medium, Low)
```

✅ **Follow-ups**
```
GET /api/v1/deals/follow-ups
Parameters: page, page_size (default 500)
Returns: Follow-up alerts with status and urgency
```

✅ **Risks**
```
GET /api/v1/deals/risks
Parameters: page, page_size
Returns: Risk assessments for deals
```

### Pipeline Endpoints
✅ **Pipeline List**
```
GET /api/v1/pipeline/
Parameters: page, page_size
Returns: Deal pipeline with probability and forecast
```

✅ **Pipeline Forecast**
```
GET /api/v1/pipeline/forecast
Returns: Revenue forecasts by month/quarter
```

### Portfolio Endpoints
✅ **Clients**
```
GET /api/v1/clients/
Parameters: page, page_size
Returns:
  - client_id
  - full_name
  - email
  - phone
  - city
  - neighbourhood
  - company
  - designation
  - client_type (Buyer, Seller, Both)
  - property_purpose
  - preferred_property
  - budget_min_inr
  - budget_max_inr
  - lead_source
  - assigned_agent_id
  - registration_date
  - is_nri (Yes/No)
  - preferred_contact
  - notes
```

✅ **Properties**
```
GET /api/v1/properties/
Parameters: page, page_size
Returns:
  - property_id
  - property_name
  - property_type (Villa, Apartment, etc.)
  - city
  - neighbourhood
  - full_address
  - builder
  - year_built
  - carpet_area_sqft
  - total_floors
  - floor_number
  - bedrooms
  - bathrooms
  - parking_spaces
  - furnishing_status
  - amenities
  - asking_price_inr
  - price_per_sqft_inr
  - property_status (Available, Sold, etc.)
  - rera_number
  - listing_created_date
  - latitude
  - longitude
```

✅ **Listings (Inventory)**
```
GET /api/v1/listings/
Parameters: page, page_size
Returns:
  - listing_id
  - property_id
  - agent_id
  - listing_status (Active, Sold, Expired, etc.)
  - listing_start_date
  - listing_expiry_date
  - days_on_market
  - original_list_price_inr
  - current_list_price_inr
  - price_revisions
  - number_of_showings
  - number_of_offers
  - number_of_tours
  - drive_by_count
  - sale_price_inr
  - days_to_close
  - renewal_count
  - withdrawal_reason
  - buyer_feedback_summary
  - listing_notes
```

### Performance Endpoints
✅ **Agents**
```
GET /api/v1/agents/
Parameters: page, page_size
Returns:
  - agent_id
  - full_name
  - email
  - phone
  - city
  - designation
  - specialisation
  - join_date
  - years_experience
  - target_annual_gci_inr
  - commission_split_pct
  - performance_tier (High Performer, Mid Performer, Top Producer, etc.)
  - is_active (Yes/No)
  - manager_id
```

✅ **Agent Performance**
```
GET /api/v1/agents/{agent_id}/performance
Returns: Individual agent performance metrics
```

### User Endpoints
✅ **User Profile**
```
GET /api/v1/users/profile
Returns: Current user profile information
```

---

## Field Mappings by Feature

### Deals Hub - Active Deals Tab
| Table Column | API Field | Type |
|---|---|---|
| ID | deal_id | string |
| Client ID | client_id | string |
| Agent | agent_id | string |
| Stage | current_stage | string |
| Value | deal_value_inr | number (formatted as currency) |
| Probability % | close_probability_pct | number |
| Expected Close | expected_close_date | date |

### Deals Hub - Pipeline Tab
| Table Column | API Field | Type |
|---|---|---|
| Deal | deal_id | string |
| Agent | agent_id | string |
| Probability % | close_probability_pct | number |
| Status | pipeline_status | string |
| Expected Close | expected_close_date | date |

### Deals Hub - Risk Tab
| Table Column | API Field | Type |
|---|---|---|
| Deal | deal_id | string |
| Client | client_id | string |
| Urgency | urgency_level | string (High/Medium/Low) |
| Days Inactive | days_inactive | number |
| Status | deal_status | string |

### Deals Hub - Follow Ups Tab
| Table Column | API Field | Type |
|---|---|---|
| Deal | deal_id | string |
| Client | client_id | string |
| Days Inactive | days_inactive | number |
| Urgency | urgency_level | string |
| Status | deal_status | string |

### Portfolio - Clients Tab
| Table Column | API Field | Type |
|---|---|---|
| Name | full_name | string |
| Email | email | string |
| City | city | string |
| Budget (Max) | budget_max_inr | number (formatted as currency) |
| Type | client_type | string (Buyer/Seller/Both) |

### Portfolio - Properties Tab
| Table Column | API Field | Type |
|---|---|---|
| Name | property_name | string |
| Type | property_type | string |
| City | city | string |
| Price | asking_price_inr | number (formatted as currency) |
| Status | property_status | string |

### Portfolio - Inventory Tab
| Table Column | API Field | Type |
|---|---|---|
| Property ID | property_id | string |
| Agent | agent_id | string |
| Status | listing_status | string |
| Days on Market | days_on_market | number |
| Price | current_list_price_inr | number (formatted as currency) |
| Offers | number_of_offers | number |

### Team Performance - Agents Tab
| Table Column | API Field | Type |
|---|---|---|
| Name | full_name | string |
| City | city | string |
| Tier | performance_tier | string |
| Target GCI | target_annual_gci_inr | number (formatted as currency) |

### Team Performance - Analytics Tab
| Table Column | API Field | Type |
|---|---|---|
| Agent ID | agent_id | string |
| Name | agent_name | string |
| Deals Closed | total_deals_closed | number |
| Gross GCI | total_gross_gci | number (formatted as currency) |
| Target % | target_attainment_pct | number |

### Team Performance - Rankings Tab
Uses same data as Analytics tab, reorganized by rank

### Marketing
| Table Column | API Field | Type |
|---|---|---|
| Campaign Name | campaign_name | string |
| Channel | channel | string |
| Budget | budget_inr | number (formatted as currency) |
| Spend | spend_inr | number (formatted as currency) |
| ROI % | roi_pct | number |
| Lead Count | lead_count | number |
| Cost per Lead | cost_per_lead_inr | number (formatted as currency) |

---

## Testing the API Integration

### 1. Test in Browser Console
```javascript
// Test API service
ApiService.getDeals().then(res => console.log(res));

// Test specific endpoint
ApiService.fetch('/deals/').then(res => console.log(res));

// Test clients
ApiService.getClients().then(res => console.log(res));
```

### 2. Test with cURL
```bash
# Test deals endpoint
curl http://127.0.0.1:8000/api/v1/deals/

# Test with pagination
curl http://127.0.0.1:8000/api/v1/deals/?page=1&page_size=10

# Test clients
curl http://127.0.0.1:8000/api/v1/clients/

# Test properties
curl http://127.0.0.1:8000/api/v1/properties/

# Test agents
curl http://127.0.0.1:8000/api/v1/agents/

# Test listings
curl http://127.0.0.1:8000/api/v1/listings/
```

### 3. Verify in Frontend
1. Open http://localhost:8000 in browser
2. Navigate to Dashboard (should load)
3. Click "Deals Hub" → should show Active Deals with table data
4. Click "Portfolio" → should show Clients with table data
5. Click "Team Performance" → should show Agents with table data
6. Check browser console (F12) for any errors

---

## Pagination

All list endpoints support pagination:
```
GET /endpoint?page=1&page_size=20
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `page_size`: Items per page (varies by endpoint, max usually 100-500)

**Response:**
```json
{
  "items": [...],
  "total": 500,
  "page": 1,
  "page_size": 20
}
```

---

## Error Handling

### API Service Error Handling
If an API call fails:
```javascript
// ApiService returns error response
{
  "success": false,
  "data": {},
  "items": [],
  "total": 0
}
```

### DataTableManager Response
Empty state is shown when:
- No items returned from API
- API error occurs
- Network failure

---

## Currency Formatting

All currency fields are formatted as INR (Indian Rupees):
```javascript
UIComponents.formatCurrency(value)
// Example: 1000000 → "₹1,000,000"
```

---

## Performance Notes

### Pagination Sizes by Endpoint
| Endpoint | Default Page Size | Max |
|---|---|---|
| /deals/ | 20 | 100 |
| /clients/ | 20 | 100 |
| /properties/ | 20 | 100 |
| /listings/ | 20 | 100 |
| /agents/ | 20 | 100 |
| /pipeline/ | 20 | 100 |
| /deals/follow-ups | 500 | 500 |
| /analytics/leaderboard | 20 | 100 |

### Data Caching
Currently no caching is implemented. For production:
- Consider caching dashboard data (updates hourly)
- Cache agent/client lists (updates daily)
- Keep real-time data for deals and pipeline

---

## Debugging

### Enable Detailed Logging
```javascript
// In browser console
window.DEBUG = true;
```

### Monitor Network Requests
1. Open DevTools (F12)
2. Go to Network tab
3. Navigate through pages
4. Check API responses and status codes

### Common Issues

**Issue: "No data" in tables**
- Check Network tab for 404 or 500 errors
- Verify endpoint has trailing slash
- Check field names match API response
- Look at API response structure

**Issue: Empty response**
- Verify API server is running (http://127.0.0.1:8000)
- Check page number is valid
- Verify page_size parameter

**Issue: Formatting errors**
- Check if field contains number vs string
- Verify formatCurrency is called for INR fields
- Check date format matches expected

---

## API Contract Changes

To add a new field to display:

1. **Update feature component:**
```javascript
// In src/features/*/feature.js
DataTableManager.renderList(
    '/endpoint/',
    ['Column Name', ...], // Add header
    ['field_name', ...],   // Add field from API
    page, pageSize, route
);
```

2. **Update DataTableManager** if special formatting needed

3. **Test in browser console:**
```javascript
ApiService.fetch('/endpoint/').then(res => console.log(res));
```

---

## API Documentation

Full API documentation available at:
```
http://127.0.0.1:8000/docs
```

Interactive Swagger UI with all endpoints, parameters, and response schemas.

---

## Next Steps

### Immediate
- [ ] Verify all tables load with data
- [ ] Test pagination on each page
- [ ] Check currency formatting
- [ ] Verify empty states show correctly

### Short Term
- [ ] Add API error notifications to UI
- [ ] Implement data caching
- [ ] Add loading indicators per feature
- [ ] Add retry logic for failed requests

### Long Term
- [ ] Implement search/filter API endpoints
- [ ] Add real-time WebSocket updates
- [ ] Cache data locally (IndexedDB)
- [ ] Add offline mode support

---

## Support & Resources

- API Documentation: http://127.0.0.1:8000/docs
- Frontend Code: src/services/api.js
- Feature Files: src/features/*/
- Data Table Manager: src/features/dataTable.js
