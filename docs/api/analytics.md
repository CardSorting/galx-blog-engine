# Advanced Analytics Setup Guide

This guide explains how to configure the advanced analytics and telemetry system for user tracking and UX monitoring.

## 🚀 Quick Setup

### 1. Enable Analytics in Configuration

Update your `config.toml`:

```toml
[params.analytics]
  enabled = true
  telemetry = true
  ux_tracking = true

  # Configure your preferred services
  [params.analytics.google]
    id = "G-XXXXXXXXXX"  # Your GA4 Measurement ID
    anonymize_ip = true
    debug = false

  [params.analytics.mixpanel]
    token = "YOUR_MIXPANEL_TOKEN"
    debug = false

  [params.analytics.hotjar]
    id = "YOUR_HOTJAR_SITE_ID"

  [params.analytics.clarity]
    id = "YOUR_CLARITY_PROJECT_ID"

  [params.analytics.plausible]
    domain = "your-domain.com"  # Your site domain

  [params.analytics.fathom]
    id = "YOUR_FATHOM_SITE_ID"
```

### 2. Configure Tracking Settings

```toml
  [params.analytics.tracking]
    track_scroll_depth = true
    track_time_on_page = true
    track_click_events = true
    track_search_queries = true
    track_social_interactions = true
    track_reading_progress = true
    track_custom_events = true
```

## 📊 Available Analytics Services

### Google Analytics 4
- **Purpose**: Comprehensive website analytics
- **Features**: Page views, user behavior, conversions
- **Privacy**: Cookie-based with consent options

### Mixpanel
- **Purpose**: Advanced user telemetry and behavioral analytics
- **Features**: User journeys, funnel analysis, A/B testing
- **Privacy**: Event-based tracking with user identification

### Hotjar
- **Purpose**: UX monitoring and user experience insights
- **Features**: Heatmaps, session recordings, feedback widgets
- **Privacy**: Session-based anonymized tracking

### Microsoft Clarity
- **Purpose**: Free UX analytics from Microsoft
- **Features**: Session recordings, heatmaps, click tracking
- **Privacy**: Privacy-first with GDPR compliance

### Plausible Analytics
- **Purpose**: Privacy-focused, lightweight web analytics
- **Features**: Page views, unique visitors, top pages, sources, devices
- **Privacy**: Cookie-free, GDPR compliant, no tracking of personal data

### Fathom Analytics
- **Purpose**: Simple, privacy-focused website analytics
- **Features**: Page views, visitors, referrers, goal tracking
- **Privacy**: Headless analytics with no cookies or personal tracking

## 📈 Automated Event Tracking

The system automatically tracks comprehensive user behavior and performance metrics across multiple analytics platforms.

### Page-Level Events
- **Enhanced Page Views**: Tracks page views with device type, screen resolution, viewport size, user agent, language, timezone, and referrer information
- **Time on Page**: Monitors page visibility and calculates total time spent with heartbeat signals every minute
- **Enhanced Scroll Depth Tracking**: Tracks granular scroll depths with 10% intervals for articles (10%, 20%, 30%, 40%, 50%, 60%, 70%, 80%, 90%, 100%) vs 25% intervals for other pages
- **Article Section Tracking**: Monitors time spent in different article sections (paragraphs and headings) with engagement scoring
- **Reading Behavior Analysis**: Distinguishes between attentive reading (slow, deliberate scrolling) vs scanning behavior (fast scrolling)
- **Reading Efficiency Classification**: Categorizes readers as scanners, fast readers, average readers, or slow readers based on reading completion rates
- **Article Completion Milestones**: Tracks near-completion (90%+) and full completion with comprehensive engagement metrics
- **Erratic Scrolling Detection**: Identifies disengaged reading patterns with burst scrolling analysis
- **Exit Intent Detection**: Captures mouse movements towards the exit button with enhanced context about engagement scores and reading patterns

### User Interaction Events
- **Link Click Tracking**: Categorizes clicks as internal/external with link text, target attributes, and referrer context
- **Button Interaction Tracking**: Captures button clicks with text content, CSS classes, and element types
- **Form Field Interactions**: Tracks focus events on inputs, textareas, and select elements with field metadata
- **Search Query Tracking**: Monitors live search input with query length and preview (after 2+ characters)
- **Social Media Shares**: Tracks clicks on social sharing buttons with platform and content context
- **Newsletter Signups**: Captures form submissions with location and referrer information

### Performance & Core Web Vitals
- **Core Web Vitals Tracking**:
  - **CLS (Cumulative Layout Shift)**: Measures visual stability (layout shifts)
  - **FID (First Input Delay)**: Measures responsiveness (input processing delay)
  - **LCP (Largest Contentful Paint)**: Measures loading performance (content rendering time)
  - **TTFB (Time to First Byte)**: Measures server response time
- **Page Load Performance**: Tracks DNS lookup, TCP connect, server response, and DOM processing times
- **Image Load Performance**: Monitors lazy-loaded images with load times and positioning
- **Navigation Timing**: Comprehensive page timing metrics including first paint and first contentful paint

### Advanced UX & Behavioral Events
- **Rage Click Detection**: Identifies rapid clicking patterns (3+ clicks within 1 second) on specific elements
- **Fast Scrolling Behavior**: Tracks significant scroll movements (>100px) with direction and speed metrics
- **Device & Viewport Information**: Captures device type detection, screen resolution, and viewport dimensions
- **Session Heartbeat Monitoring**: Periodic signals every minute tracking time on page, scroll depth, and interaction count
- **Error Tracking**: Captures JavaScript errors and unhandled promise rejections with stack traces

### Telemetry Data Structure
All events send structured data including:
```json
{
  "event": "scroll_depth",
  "properties": {
    "depth": 50,
    "time_to_reach": 45,
    "page_type": "article",
    "content_type": "article",
    "sessionId": "abc123...",
    "timestamp": 1640995200000,
    "page": "/current-page",
    "referrer": "https://...",
    "device_type": "desktop"
  }
}
```

### Advanced Article Tracking Events

#### Article Section Tracking
```json
{
  "event": "article_section_change",
  "properties": {
    "previous_section": 2,
    "new_section": 3,
    "time_in_section": 25,
    "section_text_preview": "This is the beginning of the third...",
    "reading_engagement": 1.2,
    "sessionId": "abc123...",
    "timestamp": 1640995200000
  }
}
```

#### Reading Behavior Analysis
```json
{
  "event": "content_engagement",
  "properties": {
    "content_type": "article",
    "word_count": 1200,
    "estimated_reading_time": 6,
    "actual_time_on_page": 180,
    "reading_completion_rate": 85,
    "reading_efficiency": "average_reader",
    "engagement_score": 1.5,
    "scrolled_pixels": 8500,
    "scroll_bursts": 3,
    "sections_visited": 8
  }
}
```

#### Article Completion Milestones
```json
{
  "event": "article_completed",
  "properties": {
    "total_words": 1200,
    "total_time": 420,
    "reading_efficiency": "fast_reader",
    "final_engagement_score": 2.1,
    "scroll_pattern": "smooth"
  }
}
```

#### Erratic Reading Detection
```json
{
  "event": "erratic_scrolling_detected",
  "properties": {
    "burst_count": 8,
    "time_on_page": 45,
    "engagement_score": -0.5,
    "page": "/current-article",
    "scroll_depth": 60
  }
}
```

## 📱 Custom Event Tracking

Use the global `trackEvent` function in your JavaScript:

```javascript
// Basic event tracking
trackEvent('button_click', {
  button_text: 'Subscribe Now',
  location: 'hero_section'
});

// User engagement tracking
trackEvent('article_read', {
  article_id: '123',
  reading_time: 300, // seconds
  completion_rate: 85 // percentage
});

// E-commerce tracking
trackEvent('purchase_intent', {
  product_id: 'book-456',
  price: 29.99,
  currency: 'USD'
});
```

## 🛡️ Privacy & Compliance

### GDPR Compliance
- All services support GDPR requirements
- Cookie consent management ready
- Data minimization practices implemented
- User opt-out mechanisms available

### Data Retention
- Configurable data retention periods
- Automatic anonymization options
- Compliance with privacy regulations

### CSP Headers
Updated Content Security Policy includes all analytics domains:

```html
Content-Security-Policy:
  default-src 'self';
  script-src 'self' 'unsafe-inline'
    https://www.googletagmanager.com
    https://www.google-analytics.com
    https://cdn.mxpnl.com
    https://static.hotjar.com
    https://www.clarity.ms
    https://plausible.io
    https://cdn.usefathom.com;
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  font-src 'self' https://fonts.gstatic.com;
  img-src 'self' data: https:;
  connect-src 'self'
    https://www.google-analytics.com
    https://api-js.mixpanel.com
    https://api.mixpanel.com
    https://www.clarity.ms
    https://plausible.io;
  frame-src https://www.youtube.com https://www.youtube-nocookie.com;
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  upgrade-insecure-requests;
```

## 🔧 Shortcode Integration

Use analytics shortcodes in your content:

```markdown
<!-- Add specific analytics service -->
{{< analytics service="hotjar" privacy="true" >}}

<!-- Enable multiple tracking services -->
{{< analytics service="google" >}}
{{< analytics service="clarity" >}}
{{< analytics service="mixpanel" >}}
{{< analytics service="plausible" >}}
{{< analytics service="fathom" >}}
```

## 📊 Telemetry Endpoints

The system sends telemetry data to:

```javascript
// Client-side beacon API
navigator.sendBeacon('/api/telemetry', jsonData);
navigator.sendBeacon('/api/events', jsonData);
```

Configure your backend to receive and process:

```json
{
  "event": "page_view_enhanced",
  "properties": {
    "device_type": "desktop",
    "screen_resolution": "1920x1080",
    "viewport_size": "1920x1080",
    "sessionId": "abc123...",
    "timestamp": 1640995200000
  }
}
```

## 📋 Testing & Validation

### Local Testing
```bash
# Development mode disables external tracking
HUGO_ENV=development hugo server

# Production mode enables all tracking
HUGO_ENV=production hugo server
```

### Debug Mode
Enable debug logging for analytics services:

```toml
[params.analytics.mixpanel]
  debug = true
```

### Performance Monitoring
Monitor analytics impact on site performance:

```bash
# Check bundle size
npm run analyze

# Performance budget
lighthouse http://localhost:4000 --output html
```

## 🚀 Deployment Checklist

- [ ] Configure analytics IDs in production config
- [ ] Update CSP headers for production
- [ ] Test all tracking in staging environment
- [ ] Verify GDPR compliance and cookie banners
- [ ] Monitor Core Web Vitals regression
- [ ] Enable error tracking and alerting
- [ ] Set up analytics dashboards

## 🔍 Troubleshooting

### Common Issues

**Analytics Not Loading:**
- Check service configuration in `config.toml`
- Verify IDs are not set to placeholder values
- Confirm CSP allows analytics domains
- For Plausible, ensure domain matches your site URL
- For Fathom, verify site ID is correct

**Events Not Tracking:**
- Enable debug mode for console logging (`console.log` for trackEvent calls)
- Check browser developer tools network tab for beacon API calls
- Verify event data format matches expected structure
- Ensure telemetry endpoints are configured on your backend

**Core Web Vitals Not Reporting:**
- Core Web Vitals require secure (HTTPS) connections
- Some metrics may not be available in all browsers
- Check that the web-vitals library is properly loaded

**Privacy Compliance Issues:**
- Verify cookie consent mechanisms are working
- Check GDPR settings for each analytics service
- Ensure opt-out mechanisms function correctly

**Performance Impact:**
- Use service worker for caching analytics scripts
- Enable lazy loading for non-critical analytics scripts
- Monitor bundle size increases with `npm run analyze`
- Consider lazy initialization for Mixpanel and Hotjar

**Session and UX Tracking Issues:**
- Rage click detection requires user interaction
- Scroll depth tracking may not work on very short pages
- Exit intent detection needs mouse movement
- Reading progress tracking requires article content

## 📚 Additional Resources

- [Google Analytics 4 Documentation](https://developers.google.com/analytics/devguides/collection/ga4)
- [Mixpanel Event Tracking](https://docs.mixpanel.com/docs/tracking)
- [Hotjar Implementation](https://help.hotjar.com/hc/en-us/articles/115009336727)
- [Microsoft Clarity Setup](https://docs.microsoft.com/en-us/clarity/)
- [Plausible Analytics Documentation](https://plausible.io/docs)
- [Fathom Analytics Guide](https://usefathom.com/support)
- [Core Web Vitals Documentation](https://web.dev/vitals/)
- [Privacy-First Analytics Comparison](https://plausible.io/vs-google-analytics)
