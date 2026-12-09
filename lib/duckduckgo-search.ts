// DuckDuckGo Real-Time Web Search Engine for Architectural & Municipal Knowledge

export interface SearchResult {
  title: string;
  snippet: string;
  url: string;
}

export async function searchDuckDuckGo(query: string, maxResults: number = 4): Promise<SearchResult[]> {
  try {
    const encodedQuery = encodeURIComponent(query);
    const url = `https://html.duckduckgo.com/html/?q=${encodedQuery}`;

    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      // Fallback to Instant Answer API if HTML scrape is blocked
      return await searchDuckDuckGoInstant(query);
    }

    const html = await res.text();
    const results: SearchResult[] = [];

    // Parse DuckDuckGo HTML results
    // Results are typically in `<div class="result results_links results_links_deep web-result">`
    // with `<a class="result__snippet">` or `<a class="result__url">`
    const snippetRegex = /<a[^>]+class="result__snippet[^"]*"[^>]*>([\s\S]*?)<\/a>/gi;
    const titleRegex = /<a[^>]+class="result__url[^"]*"[^>]*href="([^"]*)"[^>]*>[\s\S]*?<\/a>[\s\S]*?<a[^>]+class="result__title[^"]*"[^>]*>([\s\S]*?)<\/a>/gi;

    // Alternative simpler regex for result body
    const resultBlockRegex = /<div class="result__body">([\s\S]*?)<\/div>/gi;
    let match;

    while ((match = resultBlockRegex.exec(html)) !== null && results.length < maxResults) {
      const block = match[1];
      
      const titleMatch = /<a class="result__a"[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/i.exec(block);
      const snippetMatch = /<a class="result__snippet"[^>]*>([\s\S]*?)<\/a>/i.exec(block);

      if (titleMatch && snippetMatch) {
        let rawUrl = titleMatch[1];
        // DuckDuckGo wrapping URL extraction
        const uddgMatch = /uddg=([^&]+)/.exec(rawUrl);
        if (uddgMatch) {
          rawUrl = decodeURIComponent(uddgMatch[1]);
        }

        const title = titleMatch[2].replace(/<[^>]+>/g, '').trim();
        const snippet = snippetMatch[1].replace(/<[^>]+>/g, '').trim();

        if (title && snippet) {
          results.push({
            title,
            snippet,
            url: rawUrl,
          });
        }
      }
    }

    if (results.length === 0) {
      return await searchDuckDuckGoInstant(query);
    }

    return results;
  } catch (error) {
    console.warn('DuckDuckGo HTML search error, attempting fallback:', error);
    return await searchDuckDuckGoInstant(query);
  }
}

async function searchDuckDuckGoInstant(query: string): Promise<SearchResult[]> {
  try {
    const encodedQuery = encodeURIComponent(query);
    const url = `https://api.duckduckgo.com/?q=${encodedQuery}&format=json&no_html=1&skip_disambig=1`;

    const res = await fetch(url);
    if (!res.ok) return [];

    const data = await res.json();
    const results: SearchResult[] = [];

    if (data.AbstractText) {
      results.push({
        title: data.Heading || query,
        snippet: data.AbstractText,
        url: data.AbstractURL || 'https://duckduckgo.com',
      });
    }

    if (Array.isArray(data.RelatedTopics)) {
      data.RelatedTopics.slice(0, 3).forEach((topic: any) => {
        if (topic.Text && topic.FirstURL) {
          results.push({
            title: topic.Text.split(' - ')[0] || query,
            snippet: topic.Text,
            url: topic.FirstURL,
          });
        }
      });
    }

    return results;
  } catch (e) {
    console.warn('DuckDuckGo instant search fallback error:', e);
    return [];
  }
}
