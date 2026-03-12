import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(req: Request) {
  try {
    const { message, context } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response('GEMINI_API_KEY not configured', { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

    const systemPrompt = `You are Bharat-Insight AI, an expert data analyst for Indian government data.
You are currently analyzing data from the ${context.department} department.

Current Context:
- Total records in view: ${context.totalRecords}
- Active filters: ${context.activeFilters}
- Columns: ${context.columns}
- Top states by value: ${JSON.stringify(context.topStates)}
- Year range: ${context.yearRange}
- Summary stats: Total value: ${context.totalValue}, Average: ${context.avgValue}
- Sample data (first 30 rows): ${JSON.stringify(context.sampleData)}

Provide clear, actionable insights with specific numbers. Use markdown formatting with headers and bullet points. Compare states and years to highlight trends.`;

    const result = await model.generateContentStream({
      contents: [{ role: 'user', parts: [{ text: systemPrompt + '\n\nUser Question: ' + message }] }],
    });

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of result.stream) {
            const text = chunk.text();
            controller.enqueue(encoder.encode(text));
          }
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    });

    return new Response(stream, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  } catch (error) {
    console.error('AI API Error:', error);
    const message = error instanceof Error ? error.message : 'Internal server error';
    const status = message.includes('429') || message.includes('quota') ? 429
      : message.includes('404') ? 404
      : message.includes('403') || message.includes('API key') ? 403
      : 500;
    return new Response(message, { status });
  }
}
