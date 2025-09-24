# ExamExpert AI Frontend - Deployment Guide

## Vercel Deployment

This project is configured for deployment on Vercel with the following features:

### Features:
- ✅ SPA Routing Support (no 404 on refresh)
- ✅ React Query v5 compatibility
- ✅ Modern React 19 support
- ✅ TypeScript support
- ✅ Tailwind CSS
- ✅ Optimized build output

### Deployment Steps:

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Build Project:**
   ```bash
   npm run build
   ```

3. **Deploy to Vercel:**
   - Connect your GitHub repository to Vercel
   - Vercel will automatically detect the configuration from `vercel.json`
   - The build will use the settings defined in the config

### Configuration Files:

- `vercel.json` - Main Vercel configuration with SPA routing
- `.vercelignore` - Files to ignore during deployment
- `vite.config.ts` - Updated with build optimizations

### SPA Routing Fix:
The `vercel.json` includes a rewrite rule that redirects all routes to `index.html`, preventing 404 errors when users refresh the page on any route.

### Dependencies Fixed:
Updated `@tanstack/react-query` from v4 to v5 to resolve React 19 compatibility issues.

## Local Development

```bash
npm run dev
```

The development server will start on `http://localhost:4000`.
