import { createMessage } from '../utils/groq.js';

export async function handle(query) {
  try {
    const searchResults = await searchAgent(query);
    const summary = await summaryAgent(query, searchResults);
    const verified = await factCheckAgent(summary, searchResults);
    
    return verified;
  } catch (error) {
    console.error('Error in research agent:', error);
    return `Research error: ${error.message}`;
  }
}

async function searchAgent(query) {
  try {
    if (!process.env.BRAVE_API_KEY) {
      return [
        { title: 'Brave API Key Missing', snippet: 'Please set BRAVE_API_KEY in your .env file to enable web search.' }
      ];
    }
    
    const response = await fetch(
      `https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(query)}&count=5`,
      {
        headers: {
          'Accept': 'application/json',
          'X-Subscription-Token': process.env.BRAVE_API_KEY
        }
      }
    );
    
    if (!response.ok) {
      throw new Error(`Brave API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (!data.web || !data.web.results) {
      return [{ title: 'No results', snippet: 'No search results found.' }];
    }
    
    return data.web.results.map(r => ({
      title: r.title,
      snippet: r.description || r.snippet || ''
    }));
  } catch (error) {
    console.error('Search agent error:', error);
    return [
      { title: 'Search Error', snippet: `Could not perform web search: ${error.message}` }
    ];
  }
}

async function summaryAgent(query, results) {
  const context = results
    .map(r => `${r.title}: ${r.snippet}`)
    .join('\n');
  
  const response = await createMessage(
    [{ role: 'user', content: `Query: ${query}\n\nSearch Results:\n${context}` }],
    {
      system: 'You are a research summarizer. Synthesize the search results to clearly answer the user\'s query. Be concise and informative.',
      max_tokens: 800
    }
  );
  
  return response.content[0].text;
}

async function factCheckAgent(summary, sources) {
  const sourceText = sources
    .map(r => r.snippet)
    .join('\n');
  
  const response = await createMessage(
    [{ role: 'user', content: `Summary to verify:\n${summary}\n\nOriginal sources:\n${sourceText}` }],
    {
      system: `You are a fact-checker. Review the summary against the source material.
      
Start your response with [Confidence: HIGH/MEDIUM/LOW] based on how well the summary is supported by the sources.
Then provide the verified summary with any necessary corrections or caveats.`,
      max_tokens: 1000
    }
  );
  
  return response.content[0].text;
}
