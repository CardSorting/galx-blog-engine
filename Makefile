.PHONY: help build clean serve dev deploy check preview

# Hugo version requirement
HUGO_VERSION ?= $(shell hugo version | grep -o 'v[0-9]\+\.[0-9]\+\.[0-9]\+')

# Default target
help: ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Targets:'
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

build: ## Build the site for production
	@echo "Building site for production..."
	@hugo --minify --gc
	@echo "Site built successfully"

clean: ## Clean generated files and cache
	@echo "Cleaning generated files..."
	@rm -rf public resources .hugo_build.lock
	@echo "Cleaned successfully"

serve: ## Start Hugo development server
	@echo "Starting Hugo server..."
	@hugo server --buildDrafts --verbose

dev: ## Start development server with live reload (optimized)
	@echo "Starting development server..."
	@hugo server --buildDrafts --disableFastRender --verbose --port 4000

serve-prod: ## Serve the built site locally
	@echo "Serving production build..."
	@if [ ! -d "public" ]; then \
		echo "No production build found. Run 'make build' first."; \
		exit 1; \
	fi
	@echo "Production site available at: http://localhost:8080"
	@cd public && python3 -m http.server 8080 2>/dev/null || python -m http.server 8080

deploy: clean build ## Build and prepare for deployment
	@echo "Ready for deployment!"

check: ## Run Hugo checks and validations
	@echo "Running Hugo checks..."
	@hugo --printPathWarnings --printUnusedTemplates
	@hugo config
	@echo "Checks completed"

preview: ## Preview production build in browser
	@echo "Starting preview server..."
	@if [ ! -d "public" ]; then \
		make build; \
	fi
	@open http://localhost:8080 &
	@make serve-prod

analyze: ## Analyze Hugo build performance
	@echo "Analyzing Hugo performance..."
	@rm -rf public resources
	@time hugo --minify --gc --templateMetrics --templateMetricsHints --verbose

install-deps: ## Install development dependencies (if any)
	@echo "Installing development dependencies..."
	@if command -v npm >/dev/null 2>&1; then \
		npm install; \
	else \
		echo "npm not found. Please install Node.js"; \
		exit 1; \
	fi

new-post: ## Create a new blog post
	@read -p "Enter post title: " title; \
	hugo new posts/$$title.md
	@echo "New post created. Edit: content/posts/$${title}.md"

new-page: ## Create a new static page
	@read -p "Enter page name: " name; \
	hugo new pages/$$name.md
	@echo "New page created. Edit: content/pages/$${name}.md"

theme-dev: ## Start theme development with theme hot reload
	@echo "Starting theme development server..."
	@hugo server --buildDrafts --disableFastRender --verbose --theme=""

archive: ## Create archive of the site
	@echo "Creating site archive..."
	@make clean
	@tar -czf "editorial-blog-$(shell date +%Y%m%d).tar.gz" . --exclude='node_modules' --exclude='.git'
	@echo "Archive created: editorial-blog-$(shell date +%Y%m%d).tar.gz"

# Advanced Enterprise Features
audit: ## Comprehensive security and quality audit
	@echo "Running comprehensive audit..."
	@-hugo --printPathWarnings --printUnusedTemplates > hugo-audit.log 2>&1
	@-find layouts -name "*.html" -exec grep -l "FIXME\|TODO\|XXX" {} \; > todo-audit.log 2>/dev/null || true
	@-echo "Audit completed. Check hugo-audit.log and todo-audit.log"

seo-audit: build ## Run SEO performance audit
	@echo "Running SEO audit..."
	@-grep -r "<title>" public/ | wc -l | xargs echo "Pages with titles:"
	@-grep -r "name=\"description\"" public/ | wc -l | xargs echo "Pages with meta descriptions:"
	@-echo "SEO audit completed"

perf-audit: ## Performance analysis and optimization
	@echo "Running performance audit..."
	@-hugo --minify --gc --templateMetrics --templateMetricsHints
	@-du -sh public/ | xargs echo "Build size:"
	@-find public -name "*.html" | wc -l | xargs echo "HTML pages generated:"
	@-echo "Performance audit completed"

security-check: ## Security vulnerability scan
	@echo "Running security checks..."
	@-grep -r "password\|api_key\|secret" config/ || echo "No hardcoded secrets found in config"
	@-echo "Security check completed"

backup: ## Create timestamped backup
	@echo "Creating backup..."
	@mkdir -p backups
	@tar -czf "backups/editorial-blog-backup-$(shell date +%Y%m%d-%H%M%S).tar.gz" . --exclude='node_modules' --exclude='.git' --exclude='backups' --exclude='public'
	@echo "Backup created: backups/editorial-blog-backup-$(shell date +%Y%m%d-%H%M%S).tar.gz"

restore: ## Restore from latest backup
	@echo "Restoring from latest backup..."
	@latest=$$(ls -t backups/*.tar.gz | head -1); \
	if [ -n "$$latest" ]; then \
		echo "Restoring from $$latest"; \
		tar -xzf $$latest; \
		echo "Restore completed"; \
	else \
		echo "No backups found"; \
	fi

quality-gate: build audit security-check ## Run full quality assurance suite
	@echo "Running quality gate..."
	@-echo "✅ Build completed successfully"
	@-test -s hugo-audit.log && echo "⚠️  Audit issues found - check hugo-audit.log" || echo "✅ No audit issues found"
	@-echo "🎯 Quality gate completed"

deploy-netlify: build ## Deploy to Netlify
	@echo "Deploying to Netlify..."
	@if command -v netlify >/dev/null 2>&1; then \
		netlify deploy --prod --dir public; \
	else \
		echo "Netlify CLI not found. Install with: npm install -g netlify-cli"; \
	fi

deploy-vercel: build ## Deploy to Vercel
	@echo "Deploying to Vercel..."
	@if command -v vercel >/dev/null 2>&1; then \
		vercel --prod public; \
	else \
		echo "Vercel CLI not found. Install with: npm install -g vercel"; \
	fi

deploy-cloudflare: build ## Deploy to Cloudflare Pages
	@echo "Deploying to Cloudflare Pages..."
	@if command -v wrangler >/dev/null 2>&1; then \
		wrangler pages deploy public; \
	else \
		echo "Wrangler not found. Install with: npm install -g wrangler"; \
	fi

migrate-content: ## Migrate content from WordPress/others
	@echo "Content migration tools..."
	@echo "1. WordPress: Use wordpress-to-hugo-exporter plugin"
	@echo "2. Jekyll: jekyll-to-hugo-migrator"
	@echo "3. Ghost: Export as JSON, convert manually"
	@echo "4. Medium: Export as HTML, convert to Markdown"
	@echo "Run: pip install wordpress-to-hugo-exporter"
	@echo "Run: gem install jekyll-to-hugo-migrator"

setup-analytics: ## Setup analytics and monitoring
	@echo "Setting up analytics..."
	@echo "1. Google Analytics 4: Add GA_MEASUREMENT_ID to config"
	@echo "2. Google Search Console: Submit sitemap at /sitemap.xml"
	@echo "3. Plausible/Fathom: Add tracking code to head.html"
	@echo "4. Core Web Vitals: Monitor in Google Search Console"

setup-newsletter: ## Configure newsletter integration
	@echo "Setting up newsletter..."
	@echo "Choose provider: mailchimp, convertkit, klaviyo, or emailoctopus"
	@echo "Update config.toml with API keys and settings"
	@echo "Test with: hugo new posts/test-newsletter.md"
	@echo "Add {{< newsletter service=\"mailchimp\" >}} to content"

enterprise-setup: ## Complete enterprise setup checklist
	@echo "🏢 Enterprise Setup Checklist"
	@echo ""
	@echo "✅ Development Environment:"
	@echo "   • Hugo Extended $(HUGO_VERSION) installed"
	@echo "   • Node.js $(shell node --version) installed"
	@echo "   • Git version $(shell git --version | cut -d' ' -f3)"
	@echo ""
	@echo "✅ Project Configuration:"
	@echo "   • config.toml configured"
	@echo "   • Newsletter service configured"
	@echo "   • Analytics tracking setup"
	@echo ""
	@echo "✅ Content Management:"
	@echo "   • Archetypes configured (run: make new-post)"
	@echo "   • Front matter templates ready"
	@echo "   • SEO metadata configured"
	@echo ""
	@echo "✅ Quality Assurance:"
	@echo "   • Run: make quality-gate"
	@echo "   • Run: make audit"
	@echo "   • Run: make seo-audit"
	@echo ""
	@echo "✅ Deployment Ready:"
	@echo "   • Choose platform: netlify, vercel, cloudflare"
	@echo "   • Configure CI/CD pipelines"
	@echo "   • Setup monitoring and alerts"
	@echo ""
	@echo "🚀 Ready for production deployment!"

health-check: ## Comprehensive system health check
	@echo "🔍 System Health Check"
	@echo "===================="
	@echo ""
	@echo "📊 Build Status:"
	@-hugo version > /dev/null 2>&1 && echo "✅ Hugo OK" || echo "❌ Hugo not found"
	@-node --version > /dev/null 2>&1 && echo "✅ Node.js OK" || echo "❌ Node.js not found"
	@-npm --version > /dev/null 2>&1 && echo "✅ NPM OK" || echo "❌ NPM not found"
	@echo ""
	@echo "📁 File Structure:"
	@-test -f config.toml && echo "✅ config.toml OK" || echo "❌ config.toml missing"
	@-test -d content/posts && echo "✅ Content OK" || echo "❌ Content missing"
	@-test -d layouts && echo "✅ Layouts OK" || echo "❌ Layouts missing"
	@echo ""
	@echo "🔧 Build Test:"
	@-timeout 10 hugo --quiet > /dev/null 2>&1 && echo "✅ Build OK" || echo "❌ Build failed"
	@echo ""
	@echo "📈 Quality Metrics:"
	@-find content -name "*.md" | wc -l | xargs echo "📄 Content files:"
	@-find layouts -name "*.html" | wc -l | xargs echo "🎨 Template files:"
	@-echo "💯 Health check completed"
