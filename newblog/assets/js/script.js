// Advanced Analytics & Telemetry System

// Core Web Vitals and Performance Tracking
import {onCLS, onFID, onFCP, onLCP, onTTFB} from 'https://unpkg.com/web-vitals@3?module';

// Analytics configuration
const analyticsConfig = {
  enabled: true,
  googleAnalytics: typeof gtag !== 'undefined',
  mixpanel: typeof mixpanel !== 'undefined',
  clarity: typeof clarity !== 'undefined'
};

function sendToAnalytics({name, delta, value, id}) {
  console.log(`${name}: ${delta}ms (${id})`);

  // Send to Google Analytics 4
  if (analyticsConfig.googleAnalytics) {
    gtag('event', name, {
      value: Math.round(name === 'CLS' ? delta * 1000 : delta),
      event_category: 'Web Vitals',
      event_label: id,
      non_interaction: true,
    });
  }

  // Send to Mixpanel
  if (analyticsConfig.mixpanel) {
    mixpanel.track('Web Vital', {
      vital_name: name,
      delta: Math.round(name === 'CLS' ? delta * 1000 : delta),
      value: value,
      id: id,
      timestamp: Date.now(),
      page: window.location.pathname
    });
  }

  // Send telemetry data via beacon
  if (navigator.sendBeacon) {
    const telemetry = {
      type: 'web_vital',
      name,
      delta,
      value,
      id,
      timestamp: Date.now(),
      page: window.location.pathname,
      userAgent: navigator.userAgent,
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight
      }
    };

    navigator.sendBeacon('/api/telemetry', JSON.stringify(telemetry));
  }
}

// Universal event tracking function
window.trackEvent = function(eventName, properties = {}) {
  const eventData = {
    event: eventName,
    properties: {
      ...properties,
      timestamp: Date.now(),
      page: window.location.pathname,
      referrer: document.referrer,
      sessionId: getSessionId()
    }
  };

  // Google Analytics 4
  if (analyticsConfig.googleAnalytics) {
    gtag('event', eventName, {
      custom_map: {'dimension2': 'page_location'},
      page_location: window.location.href,
      ...properties
    });
  }

  // Mixpanel
  if (analyticsConfig.mixpanel) {
    mixpanel.track(eventName, properties);
  }

  // Clarity (Microsoft)
  if (analyticsConfig.clarity) {
    clarity('event', eventName);
  }

  // Send to telemetry endpoint
  if (navigator.sendBeacon) {
    navigator.sendBeacon('/api/events', JSON.stringify(eventData));
  }
};

// Session management
function getSessionId() {
  let sessionId = sessionStorage.getItem('sessionId');
  if (!sessionId) {
    sessionId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    sessionStorage.setItem('sessionId', sessionId);
  }
  return sessionId;
}

// Register Core Web Vitals metrics
onCLS(sendToAnalytics);
onFID(sendToAnalytics);
onFCP(sendToAnalytics);
onLCP(sendToAnalytics);
onTTFB(sendToAnalytics);

// Service Worker registration
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function() {
    navigator.serviceWorker.register('/sw.js')
      .then(function(registration) {
        console.log('ServiceWorker registration successful');
      })
      .catch(function(err) {
        console.log('ServiceWorker registration failed: ', err);
      });
  });
}

// Performance observer for additional metrics
if ('PerformanceObserver' in window) {
  // Largest Contentful Paint
  const lcpObserver = new PerformanceObserver((list) => {
    const entries = list.getEntries();
    const lastEntry = entries[entries.length - 1];

    sendToAnalytics({
      name: 'LCP',
      delta: lastEntry.startTime,
      value: lastEntry.startTime,
      id: 'v3-' + Date.now() + '-' + Math.floor(Math.random() * 1000)
    });
  });

  try {
    lcpObserver.observe({entryTypes: ['largest-contentful-paint']});
  } catch (e) {
    console.warn('LCP observation not supported');
  }

  // First Input Delay
  const fidObserver = new PerformanceObserver((list) => {
    const entries = list.getEntries();
    entries.forEach((entry) => {
      sendToAnalytics({
        name: 'FID',
        delta: entry.processingStart - entry.startTime,
        value: entry.processingStart - entry.startTime,
        id: 'v3-' + Date.now() + '-' + Math.floor(Math.random() * 1000)
      });
    });
  });

  try {
    fidObserver.observe({entryTypes: ['first-input']});
  } catch (e) {
    console.warn('FID observation not supported');
  }

  // Cumulative Layout Shift
  const clsObserver = new PerformanceObserver((list) => {
    let clsValue = 0;
    const entries = list.getEntries();

    entries.forEach((entry) => {
      if (!entry.hadRecentInput) {
        clsValue += entry.value;
      }
    });

    sendToAnalytics({
      name: 'CLS',
      delta: clsValue * 1000,
      value: clsValue,
      id: 'v3-' + Date.now() + '-' + Math.floor(Math.random() * 1000)
    });
  });

  try {
    clsObserver.observe({entryTypes: ['layout-shift']});
  } catch (e) {
    console.warn('CLS observation not supported');
  }
}

// Advanced User Interaction Tracking and UX Monitoring
document.addEventListener('DOMContentLoaded', function() {
  // Initialize tracking variables
  let lastScrollY = 0;
  let scrollDepths = [25, 50, 75, 90, 100];
  let trackedScrollDepths = new Set();
  let startTime = Date.now();
  let pageVisible = true;
  let clickCount = 0;
  let rageClickCount = 0;
  let lastClickTime = 0;

  // Track page visibility for time on page
  document.addEventListener('visibilitychange', function() {
    pageVisible = !document.hidden;

    // Track page visibility changes
    trackEvent('page_visibility_change', {
      visible: pageVisible,
      time_spent: Math.round((Date.now() - startTime) / 1000),
      page_type: document.body.dataset.pageType || 'unknown'
    });
  });

  // Enhanced scroll tracking with article-specific UX improvements
  let lastScrollTime = Date.now();
  let scrolledPixels = 0;
  let scrollBursts = 0;
  let readingEngagementScore = 0;
  let articleSections = [];
  let currentSection = 0;
  let sectionStartTime = Date.now();

  // Initialize article tracking for better UX monitoring
  function initializeArticleUXTracking() {
    // Check if this is an article page
    const isArticlePage = document.querySelector('article') ||
                         document.body.dataset.pageType === 'post' ||
                         document.body.classList.contains('single') ||
                         window.location.pathname.includes('/posts/');

    if (isArticlePage) {
      // Use more granular tracking for articles (10% intervals instead of 25%)
      scrollDepths = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

      // Add article section detection
      const articleContent = document.querySelector('.prose, article .content, .post-content');
      if (articleContent) {
        // Split article into sections for detailed tracking
        const paragraphs = articleContent.querySelectorAll('p, h1, h2, h3, h4, h5, h6');
        let currentOffset = 0;
        paragraphs.forEach((element, index) => {
          const rect = element.getBoundingClientRect();
          articleSections.push({
            index: index,
            element: element,
            top: currentOffset,
            height: rect.height,
            text: element.textContent.substring(0, 50) + '...'
          });
          currentOffset += rect.height;
        });
      }

      // Mark as article for enhanced tracking
      document.body.dataset.contentType = 'article';
      document.body.dataset.pageType = 'article';
    }
  }

  // Call initialization
  initializeArticleUXTracking();

  window.addEventListener('scroll', () => {
    const now = Date.now();
    const scrollTop = window.pageYOffset;
    const docHeight = Math.max(
      document.body.scrollHeight,
      document.body.offsetHeight,
      document.documentElement.clientHeight,
      document.documentElement.scrollHeight,
      document.documentElement.offsetHeight
    );
    const scrollPercent = Math.round((scrollTop / (docHeight - window.innerHeight)) * 100);

    // Track scroll depth milestones
    scrollDepths.forEach(depth => {
      if (scrollPercent >= depth && !trackedScrollDepths.has(depth)) {
        trackedScrollDepths.add(depth);
        trackEvent('scroll_depth', {
          depth: depth,
          time_to_reach: Math.round((Date.now() - startTime) / 1000),
          page_type: document.body.dataset.pageType || 'unknown',
          content_type: document.body.dataset.contentType || 'page'
        });
      }
    });

    // Advanced reading behavior analysis
    const scrollDirection = scrollTop > lastScrollY ? 'down' : 'up';
    const scrollSpeed = Math.abs(scrollTop - lastScrollY);
    const timeSinceLastScroll = now - lastScrollTime;

    // Track scroll bursts (rapid consecutive scrolls)
    if (scrollSpeed > 50 && timeSinceLastScroll < 200) {
      scrollBursts++;
    }

    // Calculate reading engagement score based on scroll patterns
    if (scrollSpeed < 20 && timeSinceLastScroll > 1000) {
      // Slow, deliberate scrolling suggests attentive reading
      readingEngagementScore += 0.1;
    } else if (scrollSpeed > 150) {
      // Fast scrolling suggests scanning
      readingEngagementScore -= 0.05;
    }

    // Track significant scroll events
    if (scrollSpeed > 150) { // Fast scroll threshold
      trackEvent('fast_scroll', {
        direction: scrollDirection,
        speed: scrollSpeed,
        percent: scrollPercent,
        burst_count: scrollBursts,
        time_since_last: timeSinceLastScroll
      });
    }

    // Article section tracking
    if (articleSections.length > 0 && document.body.dataset.contentType === 'article') {
      const viewportCenter = scrollTop + (window.innerHeight / 2);
      let newSection = 0;

      for (let i = 0; i < articleSections.length; i++) {
        const section = articleSections[i];
        const sectionTop = section.element.offsetTop;
        const sectionBottom = sectionTop + section.height;

        if (viewportCenter >= sectionTop && viewportCenter <= sectionBottom) {
          newSection = i;
          break;
        }
      }

      if (newSection !== currentSection) {
        // Track time spent in previous section
        const timeInPreviousSection = now - sectionStartTime;
        trackEvent('article_section_change', {
          previous_section: currentSection,
          new_section: newSection,
          time_in_section: Math.round(timeInPreviousSection / 1000),
          section_text_preview: articleSections[currentSection]?.text || 'N/A',
          reading_engagement: Math.round(readingEngagementScore * 100) / 100
        });

        currentSection = newSection;
        sectionStartTime = now;
      }
    }

    // Track erratic scrolling behavior (sign of disengagement)
    if (scrollBursts > 5 && (now - startTime) / 1000 > 30) {
      trackEvent('erratic_scrolling_detected', {
        burst_count: scrollBursts,
        time_on_page: Math.round((now - startTime) / 1000),
        engagement_score: Math.round(readingEngagementScore * 100) / 100
      });
      scrollBursts = 0; // Reset counter
    }

    lastScrollY = scrollTop;
    lastScrollTime = now;
    scrolledPixels += scrollSpeed;

    // Update reading progress indicator
    const readingProgress = document.querySelector('.reading-progress');
    if (readingProgress) {
      readingProgress.style.transform = `scaleX(${Math.min(scrollPercent / 100, 1)})`;
    }
  });

  // Click tracking with rage click detection
  document.addEventListener('click', function(e) {
    clickCount++;
    const currentTime = Date.now();

    // Rage click detection (multiple rapid clicks)
    if (currentTime - lastClickTime < 1000) {
      rageClickCount++;
      if (rageClickCount >= 3) {
        trackEvent('rage_click_detected', {
          element: e.target.tagName,
          class: e.target.className,
          id: e.target.id,
          total_clicks: clickCount,
          time_frame: '1_second'
        });
        rageClickCount = 0; // Reset after tracking
      }
    } else {
      rageClickCount = 0;
    }

    lastClickTime = currentTime;

    // Track specific clicks
    if (e.target.closest('a')) {
      const link = e.target.closest('a');
      trackEvent('link_click', {
        href: link.href,
        text: link.textContent.trim().substring(0, 50),
        external: link.href.startsWith('http') && !link.href.includes(window.location.hostname),
        target: link.target
      });
    } else if (e.target.closest('button') || e.target.type === 'submit') {
      const button = e.target.closest('button') || e.target;
      trackEvent('button_click', {
        text: button.textContent.trim().substring(0, 50),
        class: button.className,
        type: e.target.type || button.type
      });
    }
  });

  // Form interaction tracking
  document.addEventListener('focusin', function(e) {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') {
      trackEvent('form_field_focus', {
        field_type: e.target.type || e.target.tagName.toLowerCase(),
        field_name: e.target.name,
        field_id: e.target.id
      });
    }
  });

  // Search tracking
  const searchInputs = document.querySelectorAll('input[type="search"], .search-input');
  searchInputs.forEach(input => {
    let searchTimeout;
    input.addEventListener('input', function() {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        if (this.value.trim().length > 2) {
          trackEvent('search_query', {
            query_length: this.value.length,
            query_preview: this.value.substring(0, 20),
            search_type: 'live'
          });
        }
      }, 1000);
    });
  });

  // Newsletter signup tracking
  const newsletterForms = document.querySelectorAll('form[data-newsletter]');
  newsletterForms.forEach(form => {
    form.addEventListener('submit', function(e) {
      trackEvent('newsletter_signup_attempt', {
        form_location: this.dataset.location || 'unknown',
        referrer: document.referrer
      });
    });
  });

  // Social sharing tracking
  document.addEventListener('click', function(e) {
    const socialLinks = e.target.closest('[data-social-share]');
    if (socialLinks) {
      trackEvent('social_share_click', {
        platform: socialLinks.dataset.socialShare,
        page_url: window.location.href,
        page_title: document.title
      });
    }
  });

  // Advanced reading time estimation and engagement tracking
  function trackReadingProgress() {
    const article = document.querySelector('article, .post-content, .content');
    if (!article) return;

    const wordsPerMinute = 200; // Average reading speed
    const words = article.textContent.split(/\s+/).length;
    const estimatedReadingTime = Math.ceil(words / wordsPerMinute);
    const actualTimeOnPage = Math.round((Date.now() - startTime) / 1000);
    const readingCompletionRate = Math.min(actualTimeOnPage / (estimatedReadingTime * 60), 1);

    // Calculate reading efficiency
    let readingEfficiency = 'unknown';
    if (readingCompletionRate > 1.5) {
      readingEfficiency = 'slow_reader';
    } else if (readingCompletionRate > 0.7) {
      readingEfficiency = 'average_reader';
    } else if (readingCompletionRate > 0.3) {
      readingEfficiency = 'fast_reader';
    } else {
      readingEfficiency = 'scanner';
    }

    // Track comprehensive reading analytics
    trackEvent('content_engagement', {
      content_type: document.body.dataset.contentType || 'page',
      word_count: words,
      estimated_reading_time: estimatedReadingTime,
      actual_time_on_page: actualTimeOnPage,
      reading_completion_rate: Math.round(readingCompletionRate * 100),
      reading_efficiency: readingEfficiency,
      engagement_score: Math.round(readingEngagementScore * 100) / 100,
      scrolled_pixels: scrolledPixels,
      scroll_bursts: scrollBursts,
      sections_visited: articleSections.length > 0 ? currentSection + 1 : 0
    });

    // Track article completion milestones
    if (document.body.dataset.contentType === 'article') {
      const scrollDepth = Math.round((window.pageYOffset / (document.body.scrollHeight - window.innerHeight)) * 100);

      if (scrollDepth >= 90 && !trackedScrollDepths.has(100)) {
        trackEvent('article_near_completion', {
          words_read_estimate: Math.round(words * (scrollDepth / 100)),
          time_remaining_estimate: Math.max(0, estimatedReadingTime - Math.round(actualTimeOnPage / 60)),
          reading_efficiency: readingEfficiency,
          engagement_score: Math.round(readingEngagementScore * 100) / 100
        });
      }

      if (scrollDepth >= 100) {
        trackEvent('article_completed', {
          total_words: words,
          total_time: actualTimeOnPage,
          reading_efficiency: readingEfficiency,
          final_engagement_score: Math.round(readingEngagementScore * 100) / 100,
          scroll_pattern: scrollBursts > 10 ? 'erratic' : 'smooth'
        });
      }
    }
  }

  // Track reading progress more frequently for articles
  const trackingInterval = document.body.dataset.contentType === 'article' ? 15000 : 30000;
  setInterval(trackReadingProgress, trackingInterval);

  // Exit intent detection
  document.addEventListener('mouseout', function(e) {
    if (e.clientY < 0 && pageVisible) {
      trackEvent('exit_intent_detected', {
        mouse_position: { x: e.clientX, y: e.clientY },
        time_on_page: Math.round((Date.now() - startTime) / 1000),
        scroll_depth: Math.round((window.pageYOffset / (document.body.offsetHeight - window.innerHeight)) * 100)
      });
    }
  });

  // Device and viewport tracking
  trackEvent('page_view_enhanced', {
    device_type: getDeviceType(),
    screen_resolution: `${window.screen.width}x${window.screen.height}`,
    viewport_size: `${window.innerWidth}x${window.innerHeight}`,
    user_agent: navigator.userAgent,
    language: navigator.language,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    referrer: document.referrer,
    page_type: document.body.dataset.pageType || 'unknown'
  });

  // Lazy loading images with tracking
  const images = document.querySelectorAll('img[data-src]');
  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.classList.remove('lazy');

        // Track image load performance
        img.addEventListener('load', function() {
          trackEvent('image_loaded', {
            src: this.src.substring(0, 100),
            load_time: performance.now(),
            index: entry.target.dataset.index || 'unknown'
          });
        });

        observer.unobserve(img);
      }
    });
  });

  images.forEach((img, index) => {
    img.dataset.index = index;
    imageObserver.observe(img);
  });

  // Reading progress indicator
  const readingProgress = document.createElement('div');
  readingProgress.className = 'fixed top-0 left-0 w-full h-1 bg-blue-600 transform scale-x-0 z-40 reading-progress';
  readingProgress.style.transformOrigin = 'left';
  document.body.appendChild(readingProgress);

  // Periodic heartbeat for session tracking
  setInterval(() => {
    if (pageVisible) {
      trackEvent('session_heartbeat', {
        time_on_page: Math.round((Date.now() - startTime) / 1000),
        scroll_depth: Math.round((window.pageYOffset / (document.body.offsetHeight - window.innerHeight)) * 100),
        interactions: clickCount
      });
    }
  }, 60000); // Every minute
});

// Device type detection
function getDeviceType() {
  const ua = navigator.userAgent;
  if (/(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino/i.test(ua)) {
    return 'mobile';
  }
  return 'desktop';
}

// Performance navigation timing
if ('performance' in window && 'timing' in window.performance) {
  window.addEventListener('load', function() {
    setTimeout(() => {
      const navTiming = performance.timing;
      const pageLoadTime = navTiming.loadEventEnd - navTiming.navigationStart;
      const domReadyTime = navTiming.domContentLoadedEventEnd - navTiming.navigationStart;
      const firstPaint = performance.getEntriesByType('paint').find(entry => entry.name === 'first-paint');
      const firstContentfulPaint = performance.getEntriesByType('paint').find(entry => entry.name === 'first-contentful-paint');

      trackEvent('page_performance', {
        page_load_time: pageLoadTime,
        dom_ready_time: domReadyTime,
        first_paint: firstPaint ? firstPaint.startTime : null,
        first_contentful_paint: firstContentfulPaint ? firstContentfulPaint.startTime : null,
        dns_lookup: navTiming.domainLookupEnd - navTiming.domainLookupStart,
        tcp_connect: navTiming.connectEnd - navTiming.connectStart,
        server_response: navTiming.responseStart - navTiming.requestStart,
        page_download: navTiming.responseEnd - navTiming.responseStart,
        dom_processing: navTiming.domContentLoadedEventStart - navTiming.responseEnd
      });
    }, 0);
  });
}

// Error tracking
window.addEventListener('error', function(e) {
  trackEvent('javascript_error', {
    message: e.message,
    filename: e.filename,
    lineno: e.lineno,
    colno: e.colno,
    stack: e.error ? e.error.stack : null
  });
});

window.addEventListener('unhandledrejection', function(e) {
  trackEvent('promise_rejection', {
    reason: e.reason,
    promise: e.promise.toString()
  });
});
