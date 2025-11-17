// Search index generator for Hugo static site
// This script generates a searchable JSON index for client-side search

class SearchIndexGenerator {
  constructor() {
    this.index = [];
    this.processedPages = new Set();
  }

  // Extract searchable content from a page
  extractContent($) {
    // Remove script, style, and navigation elements
    $('script, style, nav, header, footer, aside, .sidebar, .menu').remove();

    // Remove common non-content elements
    $('[aria-hidden="true"], .sr-only, .visually-hidden').remove();

    // Extract main content areas
    const contentSelectors = [
      'main',
      '[role="main"]',
      '.content',
      '.post-content',
      '.entry-content',
      'article',
      '.article-content'
    ];

    let content = '';
    for (const selector of contentSelectors) {
      const element = $(selector);
      if (element.length > 0 && element.text().trim().length > content.length) {
        content = element.text().trim();
        break;
      }
    }

    // Fallback to body if no main content found
    if (!content) {
      $('h1, h2, h3, h4, h5, h6').remove(); // Remove headings from fallback
      content = $('body').text().trim();
    }

    return this.cleanContent(content);
  }

  // Clean and normalize content
  cleanContent(text) {
    return text
      .replace(/\s+/g, ' ') // Normalize whitespace
      .replace(/[^\w\s\-.,!?()[\]{}:;"']/g, '') // Remove special chars but keep basic punctuation
      .trim()
      .substring(0, 5000); // Limit content length
  }

  // Extract metadata from page
  extractMetadata($, url) {
    const title = $('title').text().trim() ||
                  $('h1').first().text().trim() ||
                  'Untitled';

    // Try multiple selectors for date
    let date = '';
    const dateSelectors = [
      'time[datetime]',
      '[itemprop="datePublished"]',
      '.post-date',
      '.published',
      'time'
    ];

    for (const selector of dateSelectors) {
      const element = $(selector).first();
      if (element.length > 0) {
        date = element.attr('datetime') || element.text().trim();
        if (date) break;
      }
    }

    // Extract tags/categories
    const tags = [];
    $('[rel="tag"], .tag, .category, .label').each((i, el) => {
      const tag = $(el).text().trim();
      if (tag && !tags.includes(tag)) {
        tags.push(tag);
      }
    });

    // Extract reading time if available
    let readingTime = '';
    const readingTimeSelectors = [
      '.reading-time',
      '.read-time',
      '[data-reading-time]'
    ];

    for (const selector of readingTimeSelectors) {
      const element = $(selector).first();
      if (element.length > 0) {
        const timeMatch = element.text().match(/(\d+)\s*min/);
        if (timeMatch) {
          readingTime = parseInt(timeMatch[1]);
          break;
        }
      }
    }

    return {
      title,
      url,
      date: date || new Date().toISOString(),
      tags,
      categories: [], // Categories would need additional parsing
      readingTime,
      excerpt: '', // Will be set from description or summary
      wordCount: 0 // Will be calculated from content
    };
  }

  // Generate search index for a single page
  async indexPage(url) {
    if (this.processedPages.has(url)) {
      return null;
    }

    try {
      const response = await fetch(url);
      if (!response.ok) {
        console.warn(`Failed to fetch ${url}: ${response.status}`);
        return null;
      }

      const html = await response.text();
      const $ = cheerio.load(html);

      // Skip non-content pages
      if (url.includes('/tags/') || url.includes('/categories/') ||
          url.includes('/search') || url.endsWith('/404.html')) {
        return null;
      }

      // Extract metadata and content
      const metadata = this.extractMetadata($, url);
      const content = this.extractContent($);

      // Create search document
      const document = {
        ...metadata,
        content,
        excerpt: metadata.excerpt || content.substring(0, 200) + '...',
        wordCount: content.split(/\s+/).length
      };

      this.processedPages.add(url);
      return document;

    } catch (error) {
      console.error(`Error indexing ${url}:`, error);
      return null;
    }
  }

  // Generate search index for entire site
  async generateIndex(siteUrl = 'http://localhost:1313', maxPages = 1000) {
    console.log('Starting search index generation...');

    const visited = new Set();
    const queue = [siteUrl];
    const results = [];

    // Get sitemap first for efficient crawling
    try {
      const sitemapUrl = `${siteUrl}/sitemap.xml`;
      const sitemapResponse = await fetch(sitemapUrl);
      if (sitemapResponse.ok) {
        const sitemapXml = await sitemapResponse.text();
        const $ = cheerio.load(sitemapXml, { xmlMode: true });

        $('url > loc').each((i, el) => {
          const url = $(el).text().trim();
          if (!visited.has(url) && results.length < maxPages) {
            queue.push(url);
          }
        });
      }
    } catch (error) {
      console.warn('Could not fetch sitemap, falling back to crawling');
    }

    // Crawl pages
    while (queue.length > 0 && results.length < maxPages) {
      const url = queue.shift();
      if (visited.has(url)) continue;

      visited.add(url);
      const document = await this.indexPage(url);

      if (document && document.content.length > 50) { // Skip very short pages
        results.push(document);
        console.log(`Indexed: ${document.title} (${document.wordCount} words)`);
      }

      // Small delay to be respectful to the server
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    console.log(`Generated search index with ${results.length} documents`);
    return results;
  }

  // Save index to JSON file
  saveIndex(index, filename = 'search-index.json') {
    const json = JSON.stringify(index, null, 2);
    require('fs').writeFileSync(filename, json);
    console.log(`Search index saved to ${filename} (${json.length} bytes)`);
  }

  // Validate index
  validateIndex(index) {
    const errors = [];

    index.forEach((doc, i) => {
      if (!doc.title) errors.push(`Document ${i}: missing title`);
      if (!doc.url) errors.push(`Document ${i}: missing URL`);
      if (!doc.content) errors.push(`Document ${i}: missing content`);
      if (doc.content && doc.content.length < 10) {
        errors.push(`Document ${i}: content too short`);
      }
    });

    return errors;
  }
}

// CLI interface for Hugo integration
if (require.main === module) {
  const cheerio = require('cheerio');
  const path = require('path');

  const generator = new SearchIndexGenerator();

  // Configuration
  const siteUrl = process.env.HUGO_BASEURL || 'http://localhost:1313';
  const outputFile = process.env.SEARCH_INDEX_FILE || path.join(__dirname, '../../static/search-index.json');

  generator.generateIndex(siteUrl)
    .then(index => {
      // Validate index
      const errors = generator.validateIndex(index);
      if (errors.length > 0) {
        console.warn('Validation errors:', errors);
      }

      // Save index
      generator.saveIndex(index, outputFile);
      process.exit(0);
    })
    .catch(error => {
      console.error('Search index generation failed:', error);
      process.exit(1);
    });
}

module.exports = SearchIndexGenerator;
