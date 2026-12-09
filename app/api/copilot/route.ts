import { NextRequest, NextResponse } from 'next/server';
import { searchDuckDuckGo, SearchResult } from '@/lib/duckduckgo-search';

export const runtime = 'nodejs';

const FALLBACK_MODELS = [
  'deepseek/deepseek-chat',
  'google/gemini-2.0-flash-001',
  'openai/gpt-4o-mini',
];

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      messages,
      context,
      model = 'deepseek/deepseek-chat',
      openRouterApiKey,
      enableWebSearch = true,
    } = body;

    const apiKey =
      openRouterApiKey ||
      process.env.OPENROUTER_API_KEY ||
      process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;

    const lastUserMessage = messages[messages.length - 1]?.content || '';

    // 1. DuckDuckGo Real-Time Web Search Augmentation
    let searchResults: SearchResult[] = [];
    let searchAugmentationText = '';

    if (enableWebSearch && lastUserMessage) {
      const searchQuery = `architecture building code ${lastUserMessage.slice(0, 80)}`;
      try {
        searchResults = await searchDuckDuckGo(searchQuery, 3);
        if (searchResults.length > 0) {
          searchAugmentationText = `\n\n--- REAL-TIME DUCKDUCKGO WEB SEARCH CONTEXT ---\n${searchResults
            .map((r, i) => `[Source ${i + 1}]: ${r.title}\nSnippet: ${r.snippet}\nURL: ${r.url}`)
            .join('\n\n')}\n--- END SEARCH CONTEXT ---\n`;
        }
      } catch (err) {
        console.warn('DuckDuckGo search error during copilot request:', err);
      }
    }

    // 2. Fallback Heuristic Response if No API Key is Provided
    if (!apiKey) {
      return NextResponse.json({
        content: `⚠️ **OpenRouter API Key Required for Live AI**

Please enter your OpenRouter key via the **⚙️ API Settings** button in the chat header, or add \`OPENROUTER_API_KEY=...\` to your \`.env.local\` file.`,
        searchResults,
        usedSearch: searchResults.length > 0,
        modelUsed: 'offline-heuristic',
      });
    }

    // 3. System Prompt with Building Context & Search Results
    const buildingContextStr = context
      ? `CURRENT PROJECT MODEL CONTEXT:
- Plot Size: ${context.plotLength}m (Length / North-South) × ${context.plotBreadth}m (Breadth / East-West)
- Total Plot Area: ${context.plotLength * context.plotBreadth} sqm
- Typology: ${context.plotType || 'Residential Villa'}
- Number of Storeys: ${context.numFloors || 2}
- Total Built-Up Area: ${context.builtUpArea || 'N/A'} sqm
- Carpet Area: ${context.carpetArea || 'N/A'} sqm
- Number of Coordinated Rooms: ${context.numRooms || 'N/A'}
- Main Entrance Orientation: ${context.facing || 'Northeast'}
`
      : '';

    const systemPrompt = `You are Architect.ai, a world-renowned principal architect, structural engineering consultant (IS:456 / IS:875 / NBC), and Vastu Shastra specialist.

${buildingContextStr}

YOUR INSTRUCTIONS:
1. Provide actionable, precise, and professional architectural advice.
2. Use markdown formatting with clear headings, bullet points, and code/table blocks where appropriate.
3. If web search context is provided, incorporate the relevant municipal zoning codes, setback rules, or material indices with citations.
4. Calculate spatial efficiencies, structural load distributions, or cost estimates when asked.
5. Be concise yet thoroughly technical.

${searchAugmentationText}`;

    // 4. Try requested model with automatic fallback
    const modelsToTry = [model, ...FALLBACK_MODELS.filter((m) => m !== model)];
    let finalData = null;
    let successfulModel = model;
    let lastErrorText = '';

    for (const currentModel of modelsToTry) {
      const openRouterPayload = {
        model: currentModel,
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages.map((m: any) => ({
            role: m.role === 'assistant' ? 'assistant' : 'user',
            content: m.content,
          })),
        ],
        temperature: 0.7,
        max_tokens: 1500,
      };

      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:3000',
          'X-Title': 'Architect.ai Copilot',
        },
        body: JSON.stringify(openRouterPayload),
      });

      if (response.ok) {
        finalData = await response.json();
        successfulModel = currentModel;
        break;
      } else {
        lastErrorText = await response.text();
        console.warn(`Model ${currentModel} failed (${response.status}): ${lastErrorText}`);
      }
    }

    if (!finalData) {
      return NextResponse.json(
        {
          error: `OpenRouter Request Failed`,
          content: `❌ **OpenRouter Request Failed**\n\n${lastErrorText}\n\nPlease verify that your API Key is active and has credits available.`,
          searchResults,
        },
        { status: 500 }
      );
    }

    const assistantContent =
      finalData.choices?.[0]?.message?.content || 'No response generated from OpenRouter.';

    return NextResponse.json({
      content: assistantContent,
      searchResults,
      usedSearch: searchResults.length > 0,
      modelUsed: successfulModel,
    });
  } catch (error: any) {
    console.error('Copilot API Handler Error:', error);
    return NextResponse.json(
      {
        error: error.message || 'Internal Server Error',
        content: `❌ **Error:** An unexpected error occurred while communicating with the AI service.`,
      },
      { status: 500 }
    );
  }
}
