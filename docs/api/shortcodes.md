# Hugo Shortcodes API Reference

Complete reference for all Hugo shortcodes available in the Editorial Blog platform.

## Newsletter Shortcode

**Purpose**: Add newsletter subscription forms anywhere in content.

**Basic Usage**:
```markdown
{{< newsletter >}}
```

**Parameters**:
- `service` (string): Newsletter provider (`mailchimp`, `convertkit`, `klaviyo`, `generic`)
- `list` (string): List ID for specific audiences
- `title` (string): Form heading title
- `description` (string): Form description text
- `button` (string): Submit button text
- `privacy` (string): Privacy notice text

**Advanced Examples**:

```markdown
<!-- Mailchimp integration -->
{{< newsletter service="mailchimp" title="Stay Updated" description="Get weekly insights" >}}

<!-- ConvertKit with custom list -->
{{< newsletter service="convertkit" list="premium" title="Premium Content" button="Subscribe Now" >}}

<!-- Klaviyo segmentation -->
{{< newsletter service="klaviyo" title="Exclusive Access" privacy="Your data is secure" >}}
```

**Configuration Requirements**:

The shortcode uses site-wide configuration from `config.toml`:

```toml
[params.newsletter.mailchimp]
  api_key = "your-api-key"
  endpoint = "https://us1.api.mailchimp.com/3.0/lists/YOUR_LIST_ID/members/"

[params.newsletter.convertkit]
  api_key = "your-api-key"
  endpoint = "https://api.convertkit.com/v3/forms/YOUR_FORM_ID/subscribe"

[params.newsletter.klaviyo]
  api_key = "your-private-api-key"
  endpoint = "https://a.klaviyo.com/api/v2/list/YOUR_LIST_ID/subscribe"
```

### SEO & Privacy Compliance

- **GDPR Compliant**: Proper consent management
- **Security**: Client-side encryption
- **Audit Trail**: Complete logging of subscriptions
- **Data Minimization**: Only essential data collected

## Figure Shortcode

**Purpose**: Optimized responsive image display with SEO metadata.

**Usage**:
```markdown
{{< figure src="/images/photo.jpg" alt="Description" caption="Photo caption" >}}
```

**Parameters**:
- `src` (string, required): Image path
- `alt` (string, required): Alt text for accessibility
- `caption` (string): Image caption
- `class` (string): Additional CSS classes
- `width` (string): Image width
- `height` (string): Image height

**Advanced Features**:
- Automatic WebP/AVIF conversion
- Responsive image sizes
- Lazy loading
- CDN optimization
- Structured data markup

## Callout Shortcode

**Purpose**: Professional callout boxes for important information.

**Usage**:
```markdown
{{< callout type="warning" >}}
Important information to highlight.
{{< /callout >}}
```

**Types**:
- `info` (blue): General information
- `success` (green): Success messages
- `warning` (yellow): Caution messages
- `error` (red): Error messages

**Features**:
- Accessible color contrast
- Semantic HTML structure
- Responsive design
- Screen reader support

## YouTube Shortcode

**Purpose**: SEO-optimized video embeds with GDPR compliance.

**Usage**:
```markdown
{{< youtube id="VIDEO_ID" title="Video Title" >}}
```

**Parameters**:
- `id` (string, required): YouTube video ID
- `playlist` (string): Playlist ID for series
- `title` (string, required): Video title for SEO/accessibility
- `start` (string): Start time in seconds
- `end` (string): End time in seconds

**Privacy Features**:
- GDPR cookie consent
- No tracking before consent
- Optimized loading
- Structured data markup

## Search Shortcode

**Purpose**: Advanced site search interface.

**Usage**:
```markdown
{{< search >}}
```

**Features**:
- Fuse.js powered fuzzy search
- Offline-capable indexing
- Real-time results
- Keyboard navigation
- Accessible interface

**Configuration**:
Search index is automatically generated from all published content including titles, descriptions, and tags.

---

## Shortcode Development

### Creating Custom Shortcodes

1. **Location**: Place in `layouts/shortcodes/`
2. **Naming**: Use lowercase, descriptive names
3. **Parameters**: Use Hugo's `.Get` method for parameters
4. **Styling**: Use Tailwind CSS classes for consistency

### Best Practices

- **Accessibility First**: Ensure all shortcodes are WCAG AA compliant
- **Performance**: Minimize JavaScript dependencies
- **Security**: Sanitize all user inputs
- **SEO**: Include structured data where appropriate
- **Responsive**: Test on all device sizes

### Integration Points

- **Hugo Pipes**: Leverage Hugo's asset processing
- **Partials**: Break complex shortcodes into reusable partials
- **Configuration**: Use site parameters for dynamic behavior
- **JavaScript**: Use vanilla JS, minimize framework dependencies

---

*API Reference Version: 1.0 | Hugo v0.152.2*
