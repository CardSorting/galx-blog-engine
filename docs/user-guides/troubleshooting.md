# Troubleshooting Guide

Comprehensive troubleshooting guide for common issues with the Hugo Editorial Blog platform, including deployment problems, configuration errors, performance issues, and newsletter integration troubleshooting.

## 🚨 Quick Diagnosis Commands

### System Health Check
```bash
# Quick health assessment
make health-check

# Check Hugo installation
hugo version

# Validate configuration
hugo config

# Test build
timeout 30 hugo --quiet
```

### Build Diagnostics
```bash
# Verbose build with metrics
hugo --verbose --templateMetrics --templateMetricsHints

# Check for syntax errors
hugo --printPathWarnings --printUnusedTemplates

# Performance analysis
hugo --gc --minify --templateMetrics 2>&1 | tee build-profile.log
```

## 📋 Common Issues & Solutions

## Build Failures

### Issue: Build Timeout
**Symptoms**: Hugo build takes too long or times out
**Solutions**:
```bash
# Check for large assets
find content -name "*.jpg" -o -name "*.png" | xargs ls -lh | sort -k5 -nr | head -10

# Optimize images
find content -name "*.jpg" -exec convert {} -resize 1920x1080\> {} \;

# Disable drafts in production
echo 'buildDrafts = false' >> config/production/config.toml

# Clean Hugo cache
rm -rf resources && hugo --gc
```

### Issue: Template Errors
**Symptoms**: `ERROR: template not found` or `template syntax error`
**Solutions**:
```bash
# Check template syntax
find layouts -name "*.html" -exec hugo --renderToMemory {} \;

# Validate shortcodes
find layouts/shortcodes -name "*.html" -exec grep -l "{{<" {} \;

# Check for missing partials
grep -r "partial " layouts/ | grep -v "layouts/partials/"

# Debug specific template
hugo server --verbose --debug --templateMetricsHints
```

### Issue: Content Processing Errors
**Symptoms**: Markdown parsing failures, front matter errors
**Solutions**:
```toml
# Check front matter syntax in config.toml
[frontmatter]
  date = ["date", "publishDate", "lastmod"]
  lastmod = ["lastmod", ":git", "date", "publishDate"]
  publishDate = ["publishDate", "date"]
```

```bash
# Validate YAML front matter
find content -name "*.md" -exec grep -l "^---" {} \; | xargs -I {} sh -c '
  echo "Checking {}"
  head -20 "$1" | grep -A 1000 "^---" | grep -m 1 "^---$" -B 1000
' _ {} \;

# Fix common YAML issues
sed -i 's/: "/: "/g' content/**/*.md  # Fix missing quotes
sed -i 's/: /: "/g; s/$/"/' content/**/*.md  # Add quotes to unquoted values
```

## 🚀 Deployment Issues

### Netlify Deployment Failures

**Issue: Build Command Not Found**
```bash
# Check netlify.toml configuration
[build]
command = "npm run build"
publish = "public"

[build.environment]
HUGO_VERSION = "0.152.2"
NODE_VERSION = "18"
```

**Issue: Environment Variables**
```bash
# Set environment variables in Netlify dashboard
HUGO_ENV=production
HUGO_PARAMS_ENVIRONMENT=production
HUGO_PARAMS_NEWSLETTER_MAILCHIMP_API_KEY=your_key_here

# Or via CLI
netlify env:set HUGO_PARAMS_NEWSLETTER_MAILCHIMP_API_KEY your_key
```

**Issue: Redirects Not Working**
```toml
# netlify.toml redirects section
[[redirects]]
  from = "/old-url"
  to = "/new-url"
  status = 301

[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/:splat"
  status = 200
```

### Vercel Deployment Issues

**Issue: Build Timeout**
```json
// vercel.json - increase timeout for large builds
{
  "buildCommand": "npm run build",
  "maxLambdaSize": "50mb",
  "functions": {
    "api/**/*.js": {
      "maxDuration": 30
    }
  }
}
```

**Issue: Functions Timeout**

```javascript
// vercel/api/_middleware.js
export const config = {
  runtime: 'edge',
};

export default async function middleware(request) {
  // Fast edge function processing
  const url = new URL(request.url);

  // Quick responses for static routes
  if (url.pathname.startsWith('/_next/static')) {
    return new Response(null, { status: 404 });
  }

  return fetch(request);
}
```

### Cloudflare Pages Issues

**Issue: Functions Not Deploying**

```toml
# wrangler.toml
[build]
command = "npm run build"
cwd = "."

[build.upload]
format = "service-worker"

# Ensure functions directory
[build.functions]
directory = "functions"
```

**Issue: Environment Variables**

```bash
# Set via Wrangler CLI
wrangler secret put NEWSLETTER_API_KEY

# Or via dashboard
# Cloudflare Dashboard > Pages > Project > Settings > Environment variables
```

### AWS Deployment Issues

**Issue: CloudFront Cache Invalidations**

```bash
# Manual invalidation
aws cloudfront create-invalidation \
  --distribution-id YOUR_DISTRIBUTION_ID \
  --paths "/*" "/index.html" "/posts/*"

# Automated invalidation in CI/CD
- name: Invalidate CloudFront
  run: |
    aws cloudfront create-invalidation \
      --distribution-id ${{ secrets.CLOUDFRONT_ID }} \
      --paths "/*"
```

## 📧 Newsletter Integration Issues

### Mailchimp Integration

**Issue: "Member Exists" Error**

```javascript
// Check for existing subscribers
fetch(`https://us1.api.mailchimp.com/3.0/lists/${LIST_ID}/members/${md5(email)}`, {
  headers: {
    'Authorization': 'Bearer ' + API_KEY
  }
})
.then(response => {
  if (response.status === 404) {
    // Safe to subscribe
    return subscribeToMailchimp(email);
  } else if (response.status === 200) {
    return { status: 'already_subscribed' };
  }
});
```

**Issue: API Rate Limiting**

```javascript
// Implement retry logic with exponential backoff
async function subscribeWithRetry(email, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await mailchimpSubscribe(email);
    } catch (error) {
      if (error.status === 429 && i < maxRetries - 1) {
        const delay = Math.pow(2, i) * 1000; // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }
}
```

### ConvertKit Integration

**Issue: Invalid API Key or Form ID**

```bash
# Test API connection
curl -X POST \
  https://api.convertkit.com/v3/forms/YOUR_FORM_ID/subscribe \
  -H "Content-Type: application/json" \
  -d '{
    "api_key": "your_api_key",
    "email": "test@example.com"
  }'

# Check form configuration in ConvertKit dashboard
# Forms > Your Form > Settings > Form ID
```

### Klaviyo Integration

**Issue: List ID Not Found**

```bash
# Verify list exists
curl -X GET \
  'https://a.klaviyo.com/api/v2/lists' \
  -H 'api-key: your_private_api_key'

# Correct format: https://a.klaviyo.com/api/v2/list/LIST_ID/subscribe
```

## 🏗️ Performance Issues

### Issue: Slow Build Times

**Symptoms**: Hugo build takes >30 seconds for small sites

**Solutions**:
```bash
# Disable unused features in config.toml
disableKinds = ["taxonomy", "term"]  # If not using taxonomies
ignoreFiles = [".DS_Store", "*.tmp"]  # Ignore unnecessary files

# Enable caching
[build]
  useResourceCacheWhen = 'always'
  writeStats = false

# Optimize asset processing
[caches]
  [caches.getresource]
    dir = ":cacheDir/:project"
    maxAge = "10m"

  [caches.getjson]
    dir = ":cacheDir/:project"
    maxAge = "10m"
```

### Issue: Large Bundle Sizes

```bash
# Analyze bundle size
du -sh public/  # Total size
find public/ -type f -exec ls -lh {} \; | sort -k5 -nr | head -10  # Largest files

# Optimize images
find content -name "*.jpg" -o -name "*.png" | xargs ls -lh  # Check sizes
hugo --minify --gc  # Enable minification
```

### Issue: High Memory Usage

```bash
# Check system resources during build
hugo --verbose --templateMetrics 2>&1 | grep -E "(memory|alloc)"

# Optimize for memory
[build]
  noJSConfigInAssets = true  # Reduce JS processing

# Monitor with external tools
ps aux | grep hugo
top -p $HUGO_PID
```

## 🔒 Security Issues

### Issue: Mixed Content Warnings

**Symptoms**: HTTP resources loading on HTTPS pages

**Solutions**:
```toml
# Force HTTPS in config.toml
baseURL = "https://your-domain.com"
canonifyURLs = true

# Fix mixed content
[services]
  [services.googleAnalytics]
    respectDoNotTrack = true
    useSecureJavaScript = true
```

### Issue: CSP Violations

**Solutions**:
```nginx
# CSP Headers (nginx)
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.google-analytics.com https://plausible.io; style-src 'self' 'unsafe-inline';" always;

# Or in netlify.toml
[[headers]]
  for = "/*"
  [headers.values]
    Content-Security-Policy = "default-src 'self'"
```

### Issue: XSS Vulnerabilities

**Solutions**:
```toml
# Sanitize user input in Hugo
[markup]
  [markup.goldmark.renderer]
    unsafe = false  # Never set to true in production
```

## 🔍 SEO & Content Issues

### Issue: Missing Meta Tags

```bash
# Check for missing titles
hugo && grep -L "<title>" public/**/*.html

# Check for missing meta descriptions
hugo && grep -L "name=\"description\"" public/**/*.html

# Validate structured data
hugo && find public -name "*.html" -exec grep -l "application/ld+json" {} \;
```

### Issue: Broken Links

```bash
# Check internal links
hugo && find public -name "*.html" -exec grep -H "href=" {} \; | grep -v "http" | head -10

# Use link checker
npm install -g linkchecker
linkchecker public/index.html
```

### Issue: Sitemap Errors

```xml
<!-- Check sitemap.xml -->
<?xml version="1.0" encoding="utf-8" standalone="yes"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <!-- URLs should be properly formatted -->
</urlset>
```

```bash
# Generate sitemap manually
hugo --enableGitInfo  # Include lastmod dates

# Submit to search engines
curl -X POST "https://www.google.com/ping?sitemap=https://your-domain.com/sitemap.xml"
curl -X POST "https://www.bing.com/ping?sitemap=https://your-domain.com/sitemap.xml"
```

## 📱 Mobile & Accessibility Issues

### Issue: Mobile Responsiveness

```css
/* Debug responsive issues */
@media screen and (max-width: 768px) {
  .debug-responsive {
    outline: 2px solid red !important;
  }
}

/* Check viewport meta tag */
<meta name="viewport" content="width=device-width, initial-scale=1.0">
```

### Issue: Accessibility Violations

```bash
# Install accessibility checker
npm install -g pa11y axe-core

# Run accessibility audit
hugo server &
sleep 5
pa11y http://localhost:1313/ --reporter json

# Check for missing alt text
hugo && grep -r "<img" public/ | grep -v "alt="
```

## 🚨 Critical Errors

### Issue: 500 Internal Server Errors

**Check server logs for specific errors:**
```bash
# Nginx error logs
tail -f /var/log/nginx/error.log

# Netlify function logs
netlify logs:functions

# Cloudflare function logs
wrangler tail
```

### Issue: Database Connection Failures

**For external integrations:**
```bash
# Test API connectivity
curl -I https://api.convertkit.com/v3/forms
curl -I https://a.klaviyo.com/api/v2/lists
curl -I https://us1.api.mailchimp.com/3.0/lists
```

### Issue: Certificate Errors

```bash
# Check SSL certificate
openssl s_client -connect your-domain.com:443 -servername your-domain.com

# Renew certificates
certbot renew --dry-run  # Test renewal
certbot renew            # Renew certificates
```

## 📊 Monitoring Alerts

### Set Up Monitoring Dashboards

```yaml
# Prometheus metrics (if using Grafana)
scrape_configs:
  - job_name: 'hugo-blog'
    static_configs:
      - targets: ['localhost:9090']
    metrics_path: '/metrics'

# Custom Hugo metrics
# Add to config.toml
[params.monitoring]
  enabled = true
  endpoint = "/api/metrics"
```

### Alert Configuration

```yaml
# Alert rules for Hugo blog
groups:
  - name: hugo-blog
    rules:
      - alert: HugoBuildFailed
        expr: rate(hugo_build_failures_total[5m]) > 0
        labels:
          severity: critical

      - alert: HighResponseTime
        expr: histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m])) > 2
        labels:
          severity: warning
```

## 🆘 Emergency Recovery

### Rollback Procedures

```bash
# Git rollback
git log --oneline -10  # Find last good commit
git reset --hard HEAD~1
git push --force-with-lease origin main

# Database rollback (if applicable)
mysql -e "DROP DATABASE blog_backup; CREATE DATABASE blog_backup;" < backup.sql

# CDN cache purge
# Cloudflare: Dashboard > Caching > Purge Everything
# CloudFront: aws cloudfront create-invalidation --distribution-id $ID --paths "/*"
```

### Backup Recovery

```bash
# Full site restoration
tar -xzf backups/editorial-blog-backup-*.tar.gz -C ./
npm install
npm run build

# Content-only recovery
cp -r backup-content/* content/
hugo --gc
```

## 📞 Getting Help

### Support Resources

- **Hugo Documentation**: https://gohugo.io/documentation/
- **Hugo Discourse**: https://discourse.gohugo.io/
- **GitHub Issues**: https://github.com/gohugoio/hugo/issues

### Professional Support

- **Netlify Enterprise**: SLA-based technical support
- **Vercel Enterprise**: 24/7 engineering support
- **Cloudflare Enterprise**: Dedicated account management

### Debug Information

When submitting support tickets, include:

```bash
# Hugo debug information
hugo env
hugo version
hugo config > config.json

# System information
uname -a
node --version
npm --version

# Build logs
hugo --verbose > build.log 2>&1

# Error logs
tail -100 error.log
```

---

*Troubleshooting Guide v2.1 - Last updated: November 2025*
