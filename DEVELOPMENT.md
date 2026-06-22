# Development Guide

## Project Setup

### Prerequisites
- Node.js 14+ (optional, only if using build tools)
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Text editor or IDE (VS Code recommended)

### Installation

1. Clone or download the repository
2. Navigate to the frontend directory:
```bash
cd "Real estate Dashboard /dashboard using antigravity /frontend"
```

3. Serve the application on port 3000:
```bash
# Using Python 3 on port 3000
python3 -m http.server 3000

# Using Node.js (http-server)
npx http-server -p 3000

# Using VS Code Live Server extension
# Right-click index.html → Open with Live Server
# (Configure to use port 3000 in settings)
```

4. Open browser to:
```
http://localhost:3000
```

**Note**: Backend API runs on port 8000, frontend runs on port 3000

## Development Workflow

### Adding a New Tab to Existing Feature

1. Update tab configuration in `src/features/tabs.js`
2. Add tab renderer method to feature class
3. Update feature's `render()` method to handle new tab

Example (Adding tab to Deals Hub):
```javascript
// src/features/tabs.js
const TABS_CONFIG = {
    deals: {
        tabs: [
            // ... existing tabs
            { id: 'newTab', label: 'New Tab', icon: 'icon-name', endpoint: 'api/endpoint' }
        ]
    }
}

// src/features/deals/dealsHub.js
static async renderNewTabList(page = 1) {
    return DataTableManager.renderList('/endpoint', [...]);
}

// Update render() method
case 'newTab':
    const result = await this.renderNewTabList(page);
    content = result.html;
    break;
```

### Adding a New API Service Method

1. Add to `src/services/api.js`:
```javascript
static async getNewData(page = 1, pageSize = 20) {
    return this.fetch(`/endpoint?page=${page}&page_size=${pageSize}`);
}
```

2. Use in feature class:
```javascript
const response = await ApiService.getNewData();
```

### Adding a New Component

1. Create method in `src/components/ui.js`:
```javascript
static createNewComponent(props) {
    return `<div>...</div>`;
}
```

2. Use in feature:
```javascript
const html = UIComponents.createNewComponent(data);
```

### Creating a New Feature

1. Create feature directory:
```bash
mkdir -p src/features/myfeature
```

2. Create feature file:
```javascript
// src/features/myfeature/myfeature.js
class MyFeature {
    static async render(page = 1) {
        // Your feature logic here
        return html;
    }
}
window.MyFeature = MyFeature;
```

3. Add to router in `src/router.js`:
```javascript
this.routes.set('myfeature', {
    title: 'My Feature',
    icon: 'icon-name',
    render: async () => {
        return await window.MyFeature.render();
    }
});
```

4. Add navigation item to `index.html`:
```html
<a href="#myfeature" class="nav-item" data-route="myfeature">
    <i data-lucide="icon-name"></i> My Feature
</a>
```

## Common Tasks

### Testing API Endpoints

Use browser console to test API calls:
```javascript
// Test API service
ApiService.getDashboard().then(res => console.log(res));

// Test specific endpoint
ApiService.fetch('/deals').then(res => console.log(res));
```

### Debugging Table Rendering

```javascript
// Check if table rendered correctly
document.querySelector('table')

// Test DataTableManager directly
DataTableManager.renderList('/deals', ['ID', 'Name'], ['deal_id', 'name'])
    .then(result => console.log(result))
```

### Viewing Current Route

```javascript
// In browser console
window.Router.currentRoute

// Check URL hash
window.location.hash
```

### Manually Triggering Navigation

```javascript
// Navigate programmatically
window.location.hash = '#deals?tab=pipeline&page=2'
```

## Code Style Guidelines

### Naming Conventions
- Classes: PascalCase (e.g., `DealsHub`, `ApiService`)
- Methods: camelCase (e.g., `renderDashboard()`)
- Constants: UPPER_SNAKE_CASE (e.g., `TABS_CONFIG`)
- Private methods: prefixed with `_` (e.g., `_formatData()`)

### Comments
- Use minimal comments, code should be self-documenting
- Comment WHY, not WHAT
- Document complex algorithms and business logic

### Formatting
- 4 spaces for indentation
- Semicolons required
- Use single quotes for strings
- Use template literals for HTML

### Error Handling
- Always provide fallbacks for API failures
- Show user-friendly error messages
- Log errors to console for debugging

## Performance Tips

### Optimizing Rendering
1. Avoid unnecessary DOM updates
2. Use innerHTML sparingly (it's fast but risky)
3. Batch DOM manipulations
4. Use CSS transitions instead of JS animations

### Network Optimization
1. Reuse API responses when possible
2. Implement caching strategies
3. Minimize API calls per page load
4. Consider data pagination

### Memory Management
1. Destroy Chart.js instances before recreating
2. Remove event listeners when components unmount
3. Clear global caches periodically

## Troubleshooting

### Issue: Page doesn't load
**Solution**: Check browser console for errors, verify all script files are linked

### Issue: API calls failing
**Solution**: Check network tab in DevTools, verify API base URL, check CORS settings

### Issue: Charts not rendering
**Solution**: Ensure Chart.js is loaded before dashboard feature, check canvas element IDs

### Issue: Tables look broken
**Solution**: Clear browser cache, check CSS classes are applied, verify data structure

### Issue: Navigation not working
**Solution**: Check hash format (#route?params=value), verify route exists in Router class

## Browser DevTools Tips

### Network Debugging
- Monitor API calls in Network tab
- Check response formats match expected structure
- Verify pagination parameters

### DOM Debugging
- Inspect element to verify HTML structure
- Check CSS is being applied
- Use DevTools console to test JS directly

### Performance Profiling
- Use Performance tab to identify slow operations
- Monitor memory usage
- Check for memory leaks

## Version Control

### Committing Guidelines
```bash
# Feature additions
git commit -m "feat: add new feature name"

# Bug fixes
git commit -m "fix: resolve issue description"

# Code refactoring
git commit -m "refactor: improve code quality"

# Documentation
git commit -m "docs: update documentation"

# Styling
git commit -m "style: update CSS for feature"
```

### Branch Strategy
- `main` - Production ready code
- `develop` - Development branch
- `feature/feature-name` - Feature branches
- `bugfix/bug-name` - Bug fix branches

## Resources

- [MDN Web Docs](https://developer.mozilla.org/)
- [Chart.js Documentation](https://www.chartjs.org/docs/latest/)
- [Lucide Icons](https://lucide.dev/)
- [CSS Custom Properties](https://developer.mozilla.org/en-US/docs/Web/CSS/--*)
- [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)

## Getting Help

1. Check existing issues and documentation
2. Review ARCHITECTURE.md for system design
3. Check browser console for error messages
4. Use browser DevTools for debugging
5. Test with simplified data first

## Next Steps

To continue improving the codebase:
1. Add TypeScript for type safety
2. Migrate to React for better component management
3. Add automated testing with Jest
4. Implement state management with Redux/Zustand
5. Add E2E tests with Cypress/Playwright
6. Set up CI/CD pipeline
7. Add performance monitoring
8. Implement offline support with service workers
