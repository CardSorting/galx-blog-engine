# Getting Started Guide

Welcome to the Editorial Hugo Blog! This guide will walk you through setting up and getting started with your new enterprise-grade blogging platform.

## 🚀 Quick Setup

### Prerequisites

Before starting, ensure you have the following installed:

- **Hugo Extended** (v0.100.0+) - Static Site Generator
- **Git** - Version Control
- **Text Editor** - Preferably VS Code with Hugo extensions

### Installation Verification

```bash
# Check Hugo installation
hugo version

# Should show v0.152.2+ extended
```

### Clone and Setup

```bash
# Navigate to your desired location
cd your/workspace/directory

# Clone or copy the project
git clone <repository-url> editorial-blog
cd editorial-blog

# Start development server
npm run dev
# or
make dev

# Visit http://localhost:4000
```

## 📝 Creating Your First Content

### Content Types Overview

The platform supports several content types:

- **Posts**: Blog articles and editorial content
- **Pages**: Static pages (About, Contact, etc.)
- **Homepage**: Custom homepage content via `_index.md`

### Writing Your First Post

```bash
# Use the automated post creation
make new-post

# Or manually with Hugo
hugo new posts/my-first-post.md

# Edit the created file
```

### Post Front Matter Structure

```yaml
---
title: "My First Article"
description: "A compelling description for SEO and social sharing"
date: 2025-01-15T10:30:00Z
draft: false
tags: ["getting-started", "tutorial"]
categories: ["editorial"]
authors: ["Your Name"]
featured_image: "/images/post-hero.jpg"
---

# Article Title

Your content goes here...

## Section Header

More content...

- List item 1
- List item 2

**Bold text** and *italic text*.

[Link example](https://example.com)
```

## 🎨 Basic Customization

### Site Configuration

Edit `config/_default/config.toml`:

```toml
baseURL = "https://yourdomain.com"
title = "Your Blog Name"
params = { description = "Your blog description" }
```

### Styling Changes

Modify `assets/css/main.css` for custom styles:

```css
/* Add your custom styles here */
.hero-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

/* Override Tailwind classes */
.btn-primary {
  @apply bg-blue-600 text-white px-6 py-3 rounded-lg font-medium;
}
```

### Logo and Branding

1. Add your logo to `static/images/logo.png`
2. Update references in `config/_default/config.toml`

## 🔧 Hugo Basics

### Directory Structure Explained

```
content/
├── _index.md          # Homepage content
├── posts/            # All blog posts
│   └── my-post.md    # Individual post
└── pages/            # Static pages
    └── about.md      # About page

layouts/              # HTML templates
├── _default/
│   ├── baseof.html  # Base page template
│   ├── single.html  # Single page layout
│   └── list.html    # List page layout
└── partials/        # Reusable components

static/              # Static assets (images, files)
assets/              # Processed assets (CSS, JS)
```

### Common Hugo Commands

```bash
# Start development server
hugo server -D

# Build for production
hugo --minify --gc

# Create new content
hugo new posts/new-article.md

# Clean generated files
make clean
```

## 📊 Content Management

### Front Matter Fields

| Field | Description | Example |
|-------|-------------|---------|
| `title` | Article headline | `"Ultimate Guide to SEO"` |
| `description` | SEO summary | `"Complete SEO guide for 2025"` |
| `date` | Publication date | `2025-01-15T10:30:00Z` |
| `draft` | Draft status | `false` |
| `tags` | SEO keywords | `["seo", "marketing"]` |
| `categories` | Content sections | `["editorial", "guides"]` |
| `authors` | Content creators | `["Jane Doe"]` |

### Content Organization

```markdown
# Use clear heading hierarchy
# H1 - Article title (scoped to page)
## H2 - Major sections
### H3 - Subsections
#### H4 - Minor subsections

<!-- Use semantic formatting -->
**Bold** for emphasis
*Italic* for secondary emphasis

<!-- Links and references -->
[Internal link]({{< ref "posts/other-article" >}})
[External link](https://example.com)

<!-- Code blocks -->
```javascript
console.log('Hello, world!');
```

<!-- Tables -->
| Feature | Benefit |
|---------|---------|
| SEO | Better rankings |
| Performance | Faster loading |
```

## 🖼️ Media and Images

### Adding Images

```markdown
<!-- Basic image -->
![Alt text](image.jpg)

<!-- Image with caption -->
{{< figure src="image.jpg" alt="Description" caption="Photo caption" >}}

<!-- Responsive image -->
{{< figure src="hero.jpg" alt="Hero image" class="w-full h-64 object-cover" >}}
```

### Image Best Practices

- **File naming**: Use descriptive, SEO-friendly names
- **Alt text**: Always provide descriptive alt attributes
- **Size**: Optimize for web (under 500KB per image)
- **Format**: Use WebP/AVIF for modern browsers
- **Loading**: Images are automatically lazy-loaded

## 🔗 Shortcodes

### Built-in Shortcodes

```markdown
<!-- Image with caption -->
{{< figure src="/images/photo.jpg" alt="Photo description" caption="Beautiful sunset" >}}

<!-- YouTube video embed -->
{{< youtube id="dQw4w9WgXcQ" title="Video title" >}}

<!-- Callout/note box -->
{{< callout type="warning" >}}
Important information here
{{< /callout >}}

<!-- Custom shortcode example -->
{{< custom-component parameter="value" >}}
Content here
{{< /custom-component >}}
```

## 🌐 Navigation and Menus

### Main Menu Configuration

Update `config/_default/config.toml`:

```toml
[menu]
  [[menu.main]]
    identifier = "home"
    name = "Home"
    url = "/"
    weight = 10

  [[menu.main]]
    identifier = "blog"
    name = "Blog"
    url = "/posts/"
    weight = 20

  [[menu.main]]
    identifier = "about"
    name = "About"
    url = "/pages/about/"
    weight = 30
```

### Footer Links

Configure footer navigation in template partials.

## 📱 Social Media Integration

### OpenGraph and Twitter Cards

Automatically generated for all pages. To customize:

```yaml
---
title: "Custom title for social sharing"
description: "Custom description for social media"
featured_image: "/images/social-share.jpg"
---
```

## 🔍 Search Functionality

### Built-in Search

The platform includes advanced full-text search:

- **Real-time search** as you type
- **Relevance sorting** by default
- **Date-based sorting** option
- **Tag filtering** in results
- **Reading time estimates**

### Search Optimization Tips

- Use descriptive titles and descriptions
- Include relevant keywords naturally
- Add appropriate tags and categories
- Keep content structure logical

## 📊 Analytics Setup

### Production Analytics

Configure in production environment:

```toml
# config/production/config.toml
[params]
  googleAnalytics = "GA-MEASUREMENT-ID"
  plausibleAnalytics = "your-domain.com"
```

### Development Analytics

Analytics automatically disabled in development mode.

## 🚀 Deployment Preparation

### Build for Production

```bash
# Build optimized version
npm run build

# Preview production build
npm run preview

# Final check
npm run test
```

### Environment Variables

Set production variables:

```bash
export HUGO_PARAMS_GOOGLEANALYTICS="GA-ID"
export HUGO_BASEURL="https://yourdomain.com"
```

## 🛠️ Troubleshooting

### Common Issues

**Server not starting:**
```bash
# Check Hugo installation
hugo version

# Kill conflicting processes
kill -9 $(lsof -t -i:4000)

# Restart server
npm run dev
```

**Content not updating:**
- Clear browser cache
- Check for syntax errors in front matter
- Ensure file is not marked as draft

**Images not loading:**
- Check file paths (case-sensitive)
- Verify images are in `static/` directory
- Ensure proper alt text

### Debug Mode

```bash
# Run with verbose logging
hugo server --verbose --debug

# Build with template hints
hugo --templateMetrics --templateMetricsHints
```

## 📚 Next Steps

1. **Customize your theme** - Modify colors, fonts, layout
2. **Set up analytics** - Configure GA4 for production
3. **Deploy to hosting** - Choose Netlify, Vercel, or Cloudflare
4. **Add more content** - Create posts and pages
5. **Configure SEO** - Optimize meta descriptions and titles

## 🎯 Quick Checklist

- [ ] Site builds without errors
- [ ] Homepage displays correctly
- [ ] Navigation works
- [ ] Search functionality operational
- [ ] Mobile responsive design checked
- [ ] Analytics configured for production
- [ ] Social sharing tested
- [ ] Performance optimized

## 📞 Support

For technical issues:
1. Check this documentation
2. Review [troubleshooting guide](./troubleshooting.md)
3. Search existing [GitHub issues](../../issues)
4. Create new issues with detailed information

---

**🎉 Congratulations!** You're now ready to create amazing content with your enterprise-grade Hugo blog platform.
