# Testing Guide - API Data Integration

## Quick Start Verification

### Step 1: Start Backend Server
```bash
# Ensure backend is running on http://127.0.0.1:8000
# Terminal should show: "Uvicorn running on http://127.0.0.1:8000"
```

### Step 2: Start Frontend Server
```bash
cd "Real estate Dashboard /dashboard using antigravity /frontend"
python3 -m http.server 3000
# Visit http://localhost:3000 in browser

# Note: Backend API still runs on http://127.0.0.1:8000
```

### Step 3: Check Browser Console
Open DevTools (F12) → Console tab, should show NO errors

---

## Manual Testing Checklist

### Dashboard Page
```
URL: http://localhost:8000#dashboard

✓ Verify:
  - [ ] 4 KPI cards display (Active Deals, Pipeline Value, Follow Ups Due, High Risk)
  - [ ] All KPI values show numbers (not empty)
  - [ ] Revenue Forecast chart loads
  - [ ] Financial Performance chart loads
  - [ ] Follow Up Alerts section shows alerts or "All Caught Up"
  - [ ] Deal Stages chart displays data
  
✗ If any data missing:
  - Check Network tab for failed requests
  - Check console for errors
  - Verify API endpoints are accessible
```

### Deals Hub - Active Deals Tab
```
URL: http://localhost:8000#deals?tab=active

✓ Verify table has data:
  - [ ] Table shows 10 deals per page
  - [ ] Columns: ID, Client ID, Agent, Stage, Value, Probability %, Expected Close
  - [ ] All cells have values (no empty columns)
  - [ ] Currency values formatted as ₹X,XXX,XXX
  - [ ] Pagination: "Page 1 of X" shows correct total
  - [ ] "Next" button navigates to page 2
  
✓ Verify table features:
  - [ ] Click column header to sort
  - [ ] Global search (top right) filters results
  
✗ Troubleshooting:
  - If "No data found": Check console for API errors
  - If columns empty: Verify field names in dealsHub.js
  - If pagination wrong: Check API response structure
```

### Deals Hub - Pipeline Tab
```
URL: http://localhost:8000#deals?tab=pipeline

✓ Verify:
  - [ ] Table shows pipeline data
  - [ ] Columns: Deal, Agent, Probability %, Status, Expected Close
  - [ ] Data loads correctly (not empty)
  - [ ] Pagination works
  
✗ If no data:
  - Verify /api/v1/pipeline/ endpoint returns data
  - Check field names in dealsHub.js
```

### Deals Hub - Risk Tab
```
URL: http://localhost:8000#deals?tab=risk

✓ Verify:
  - [ ] Table shows risk data
  - [ ] Columns: Deal, Client, Urgency, Days Inactive, Status
  - [ ] Data populated
  - [ ] Urgency levels shown (High, Medium, Low)
```

### Deals Hub - Follow Ups Tab
```
URL: http://localhost:8000#deals?tab=followups

✓ Verify:
  - [ ] Table shows follow-up data
  - [ ] Columns: Deal, Client, Days Inactive, Urgency, Status
  - [ ] Data populated
  - [ ] Shows alerts requiring attention
```

### Portfolio - Clients Tab
```
URL: http://localhost:8000#portfolio?tab=clients

✓ Verify:
  - [ ] Table shows clients
  - [ ] Columns: Name, Email, City, Budget (Max), Type
  - [ ] Client names display correctly
  - [ ] Budget shows as currency (₹X,XXX,XXX)
  - [ ] Pagination works
  
✗ If empty:
  - Check /api/v1/clients/ endpoint
  - Verify field mappings in portfolio.js
```

### Portfolio - Properties Tab
```
URL: http://localhost:8000#portfolio?tab=properties

✓ Verify:
  - [ ] Table shows properties
  - [ ] Columns: Name, Type, City, Price, Status
  - [ ] Property names populated
  - [ ] Prices formatted as currency
  - [ ] Status shows (Available, Sold, etc.)
```

### Portfolio - Inventory Tab
```
URL: http://localhost:8000#portfolio?tab=inventory

✓ Verify:
  - [ ] Table shows listings
  - [ ] Columns: Property ID, Agent, Status, Days on Market, Price, Offers
  - [ ] Days on Market shows numbers
  - [ ] Number of offers displayed
  - [ ] Prices formatted correctly
```

### Team Performance - Agents Tab
```
URL: http://localhost:8000#performance?tab=agents

✓ Verify:
  - [ ] Table shows agents
  - [ ] Columns: Name, City, Tier, Target GCI
  - [ ] Agent names populated
  - [ ] Target GCI shows as currency
  - [ ] Performance tier displayed (Top Producer, High Performer, etc.)
```

### Team Performance - Analytics Tab
```
URL: http://localhost:8000#performance?tab=analytics

✓ Verify:
  - [ ] Table shows leaderboard data
  - [ ] Columns: Agent ID, Name, Deals Closed, Gross GCI, Target %
  - [ ] Agent names populated
  - [ ] Numbers displayed correctly
  - [ ] Currency values formatted
```

### Team Performance - Rankings Tab
```
URL: http://localhost:8000#performance?tab=rankings

✓ Verify:
  - [ ] Multiple ranking tables display
  - [ ] Tables show: Top Performers, Lowest Performers, etc.
  - [ ] Rankings numbered (#1, #2, etc.)
  - [ ] Data sorted correctly
```

### Marketing Page
```
URL: http://localhost:8000#marketing

✓ Verify:
  - [ ] Table shows campaigns
  - [ ] Columns: Campaign Name, Channel, Budget, Spend, ROI %, Lead Count, Cost per Lead
  - [ ] Campaign names populated
  - [ ] All numbers displayed
  - [ ] Currency fields formatted
```

---

## API Testing in Browser Console

### Test Dashboard API
```javascript
// Dashboard data
ApiService.getDashboard().then(res => {
    console.log('Dashboard:', res);
    console.log('Active deals:', res.data?.active_deals);
    console.log('Pipeline value:', res.data?.total_pipeline_value);
});
```

### Test Deals API
```javascript
// Deals list
ApiService.getDeals(1, 10).then(res => {
    console.log('Deals:', res);
    console.log('Items:', res.items?.length);
    console.log('First deal:', res.items?.[0]);
});
```

### Test Clients API
```javascript
// Clients list
ApiService.getClients(1, 20).then(res => {
    console.log('Clients:', res);
    console.log('Items:', res.items?.length);
    console.log('First client:', res.items?.[0]);
});
```

### Test Properties API
```javascript
// Properties list
ApiService.getProperties(1, 20).then(res => {
    console.log('Properties:', res);
    console.log('Items:', res.items?.length);
    console.log('First property:', res.items?.[0]);
});
```

### Test Agents API
```javascript
// Agents list
ApiService.getAgents(1, 20).then(res => {
    console.log('Agents:', res);
    console.log('Items:', res.items?.length);
    console.log('First agent:', res.items?.[0]);
});
```

### Test Generic Endpoint
```javascript
// Test any endpoint
ApiService.fetch('/api/v1/deals/').then(res => {
    console.log('Response:', res);
    console.log('Has items?', !!res.items);
    console.log('Item count:', res.items?.length);
    console.log('Total:', res.total);
});
```

---

## Expected Data Samples

### Deals Response
```json
{
  "items": [
    {
      "deal_id": "DL-18E7BD00",
      "client_id": "CLT-4E550C67",
      "agent_id": "AGT-AF8DA73B",
      "property_id": "PRP-E68A14F0",
      "current_stage": "Site Visit",
      "deal_value_inr": 12000000,
      "close_probability_pct": 40,
      "expected_close_date": "2025-03-05"
    }
  ],
  "total": 50,
  "page": 1,
  "page_size": 20
}
```

### Clients Response
```json
{
  "items": [
    {
      "client_id": "CLT-1064C8DD",
      "full_name": "Divya Dubey",
      "email": "divya.dubey58@gmail.com",
      "city": "Bangalore",
      "budget_max_inr": 19317100,
      "client_type": "Buyer"
    }
  ],
  "total": 100,
  "page": 1,
  "page_size": 20
}
```

---

## Common Issues & Solutions

### Issue: "No data found" in all tables

**Cause**: API endpoint returning empty or API call failing

**Solution**:
1. Check Network tab (F12 → Network)
2. Look for API request to /api/v1/...
3. Check response status (should be 200)
4. Verify response has "items" array with data
5. If 404: Check endpoint has trailing slash (e.g., /deals/)
6. If empty array: Verify backend API is running

**Test in console**:
```javascript
ApiService.fetch('/deals/').then(res => console.log(res));
```

### Issue: Currency shows as plain number (e.g., "12000000" instead of "₹1,20,00,000")

**Cause**: Field not mapped for currency formatting

**Solution**:
1. Check field name in feature .js file
2. Ensure field name ends with "_inr"
3. Verify DataTableManager is formatting the field
4. Test formatting: 
```javascript
UIComponents.formatCurrency(12000000)
```

### Issue: Column headers don't match data

**Cause**: Column order doesn't match field order

**Solution**:
1. Open feature .js file
2. Verify column headers array length matches fields array
3. Ensure order matches: 
```javascript
['Column 1', 'Column 2', 'Column 3'],
['field1', 'field2', 'field3']  // Same order!
```

### Issue: Sorting doesn't work

**Cause**: JavaScript sorting may not handle all data types correctly

**Solution**:
1. Sorting works for numbers, dates, and text
2. Currency values are stripped of symbols for sorting
3. If not working, check browser console for errors

### Issue: Pagination shows "Page X of 0"

**Cause**: Total count not returned from API or calculation error

**Solution**:
1. Check API response includes "total" field
2. Verify page_size parameter is correct
3. Test in console:
```javascript
ApiService.getDeals(1, 10).then(res => {
    console.log('Total:', res.total);
    console.log('Page size:', res.items?.length);
});
```

### Issue: Global search not working

**Cause**: Search only works on visible table rows

**Solution**:
1. Ensure table is loaded with data first
2. Type in search box (top right)
3. Only filters currently visible data
4. Note: Searches all columns

### Issue: Tabs not switching

**Cause**: URL not updating or feature not rendering

**Solution**:
1. Check URL hash changes (e.g., #deals?tab=pipeline)
2. Check console for errors
3. Verify tab render method exists in feature class
4. Test directly:
```javascript
window.DealsHub.render('pipeline', 1).then(html => {
    document.getElementById('app-content').innerHTML = html;
    lucide.createIcons();
});
```

---

## Performance Testing

### Load Time Test
```javascript
// Measure API response time
console.time('deals-api');
ApiService.getDeals(1, 10).then(() => console.timeEnd('deals-api'));

// Expected: < 500ms
```

### Memory Leak Test
1. Open DevTools → Memory tab
2. Take heap snapshot
3. Navigate between pages 5 times
4. Take another heap snapshot
5. Memory should not grow significantly

### Console Check
After each navigation, console should show:
- No error messages
- No warnings (except third-party)
- Minimal log messages

---

## Regression Testing

### After Any Code Changes
Run this checklist:
- [ ] Dashboard loads correctly
- [ ] All 5 main sections accessible
- [ ] At least one tab in each section works
- [ ] Tables display data
- [ ] No console errors
- [ ] Pagination works
- [ ] Search works
- [ ] Charts render (Dashboard only)

### Automated Test Commands
```bash
# None yet - manual testing required
# Future: Add Jest/Cypress tests
```

---

## Deployment Verification

Before deploying to production:

1. **API Connectivity**
   ```javascript
   ApiService.getDashboard().then(res => {
       if (res.success !== false) console.log('✓ API Connected');
   });
   ```

2. **All Pages Load**
   - [ ] Dashboard
   - [ ] Deals Hub (all 4 tabs)
   - [ ] Portfolio (all 3 tabs)
   - [ ] Team Performance (all 3 tabs)
   - [ ] Marketing

3. **Data Displays**
   - [ ] At least 3 items per table
   - [ ] All columns have values
   - [ ] No "undefined" or "null" text

4. **User Experience**
   - [ ] No loading spinners stuck
   - [ ] Pagination works smoothly
   - [ ] Search responds quickly
   - [ ] Tabs switch instantly

---

## Support

If tests fail:
1. Check API_INTEGRATION.md for endpoint details
2. Check ARCHITECTURE.md for system design
3. Review browser console errors
4. Test API endpoints directly with cURL
5. Verify backend server is running
