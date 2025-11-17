---
title: "Archive"
description: "Browse all articles and posts by date and category."
date: 2024-01-15
draft: false
type: "archive"
---

# Archive

Browse through our complete collection of articles and posts. Content is organized chronologically, with the most recent first.

## Recent Posts

{{ range first 10 .Site.RegularPages.ByDate.Reverse }}
### {{ .Date.Format "January 2, 2006" }} - [{{ .Title }}]({{ .RelPermalink }})

{{ .Summary | truncate 150 }}

**Tags**: {{ range $index, $tag := .Params.tags }}{{ if $index }}, {{ end }}[{{$tag}}](/tags/{{$tag | urlize}}){{ end }}

---
{{ end }}

## Articles by Month

{{ range first 12 (.Site.RegularPages.ByDate.Reverse) }}
### {{ .Date.Format "January 2006" }}

{{ end }}

## Categories

{{ range .Site.Taxonomies.categories }}
- **[{{ .Page.Title }}]({{ .RelPermalink }})** - {{ len .Pages }} articles
{{ end }}

## Popular Content

{{ range first 5 .Site.RegularPages.ByDate.Reverse }}
- **[{{ .Title }}]({{ .RelPermalink }})** - {{ .Date.Format "Jan 2" }}
  {{ .Summary | truncate 120 }}
{{ end }}

## Search Tips

- **Recent Articles**: Check the "Recent Posts" section above for the latest content
- **By Category**: Use the category links to find content on specific topics
- **Search Function**: Use the search box in the header for specific keywords or topics
- **RSS Feed**: Subscribe to our [RSS feed](/index.xml) for automatic updates

## Statistics

- **Total Articles**: {{ len .Site.RegularPages }}
- **Categories**: {{ len .Site.Taxonomies.categories }}
- **Tags**: {{ len .Site.Taxonomies.tags }}
- **First Publication**: {{ (.Site.RegularPages.ByDate | last).Date.Format "January 2, 2006" }}
- **Last Updated**: {{ now.Format "January 2, 2006" }}

## Content Organization

Our archive is organized to help you find content efficiently:

### Chronological Browsing
Articles are listed with the most recent first, making it easy to stay current with our latest work.

### Category Navigation
Content is organized by topic categories to help readers find articles on specific subjects of interest.

### Tag Discovery
Each article includes relevant tags, allowing readers to discover related content through interconnected topics.

### Permanent URLs
All our content has permanent, stable URLs, ensuring that bookmarked articles remain accessible.

## Accessibility Features

- **Screen Reader Friendly**: Our archive pages are fully accessible to assistive technologies
- **Keyboard Navigation**: All links and interactive elements can be accessed via keyboard
- **High Contrast**: Text and navigation elements maintain good contrast ratios
- **Mobile Optimized**: Archive pages work seamlessly on all device sizes

For questions about our archive or to suggest content improvements, please [contact us](/contact).
