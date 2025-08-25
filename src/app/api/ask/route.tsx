import OpenAI from 'openai';
import {
  ExtractedFact as LibExtractedFact,
  normalizeApiExtractedFacts,
} from '@/app/lib/memory';

if (!process.env.OPENAI_API_KEY) {
  throw new Error('OPENAI_API_KEY is not set');
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

type ExtractedFact = LibExtractedFact;

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

const extractFactsPrompt = `
You are an assistant that extracts useful facts from a conversation.
Analyze the following messages and return ONLY a valid JSON array of objects with this exact schema:
[{ "text": string, "importance": "high"|"normal"|"low" }]
Return EXACTLY ONE object with ONE human-readable sentence that combines all useful facts; separate ideas with periods. Never return multiple objects.
ONLY the first sentence should be formatted in the third person using the word "user" translated to the language of the conversation; in the subsequent sentences — either omit it or use appropriate third-person references.
Do not include any other text or explanation.
Avoid duplicates. If no useful facts: [].

Importance rubric (be strict):
- high: stable identity or long-term constraints/preferences (e.g., user's name, date of birth, country of residence, permanent contact, chronic condition, strong stable likes/dislikes, hard constraints). Rare — use only when clearly justified.
- normal: general habits, recurring routines, usual preferences, long-term but non-critical info. This is the default.
- low: incidental, short-lived, highly contextual details (today/now/this week), one-off events, minor details.
If uncertain, choose "normal". Prefer at most one "high" item per response.
IMPORTANT: When you see "my name is", "I am", "I was born", "I live in" - these are ALWAYS high importance. Names, ages, locations, and permanent characteristics are high priority.

All data should be written in the same language as the conversation.
Ignore temporary or incidental details; prefer stable traits and recurring habits.
`;

export async function POST(req: Request) {
  try {
    const { messages, tone, analyzeMemory } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: 'Invalid messages array' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const systemPrompts = {
      Default: 'You are a helpful assistant. Answer clearly and friendly.',
      'Code Assistant':
        'You are a coding assistant. Provide clear, concise code explanations and examples.',
      Creative:
        'You are a creative assistant. Answer imaginatively and with flair.',
      Concise: 'You are a concise assistant. Give short, to-the-point answers.',
    };

    const stylePrompt =
      systemPrompts[tone as keyof typeof systemPrompts] ||
      systemPrompts.Default;

    const chatMessages: {
      role: 'system' | 'user' | 'assistant';
      content: string;
    }[] = [
      {
        role: 'system',
        content: stylePrompt,
      },
      ...messages.map((m: Message) => ({
        role: (m?.role === 'assistant' ? 'assistant' : 'user') as
          | 'assistant'
          | 'user',
        content: typeof m?.content === 'string' ? m.content : '',
      })),
    ];

    let extractedFacts: ExtractedFact[] = [];
    let extractedFactsUnknown: unknown = [];
    const lastUserMessage = messages
      .filter((m) => m.role === 'user')
      .slice(-1)[0];

    if (
      analyzeMemory &&
      lastUserMessage &&
      typeof lastUserMessage.content === 'string' &&
      lastUserMessage.content.trim() !== ''
    ) {
      const memoryCompletion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: extractFactsPrompt },
          { role: 'user', content: lastUserMessage.content as string },
        ],
      });

      const factsContent = memoryCompletion.choices[0].message.content ?? '[]';
      try {
        extractedFactsUnknown = JSON.parse(factsContent);
      } catch {
        const match = factsContent.match(/\[.*\]/s);
        if (match) {
          try {
            extractedFactsUnknown = JSON.parse(match[0]);
          } catch {
            extractedFactsUnknown = [];
          }
        } else {
          extractedFactsUnknown = [];
        }
      }

      extractedFacts = normalizeApiExtractedFacts(extractedFactsUnknown);
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: chatMessages,
    });

    const responseContent = completion.choices?.[0]?.message?.content ?? '';

    return new Response(
      JSON.stringify({
        content: responseContent,
        raw: completion,
        extractedFacts,
        logs: {
          extractedFactsLog: extractedFacts,
        },
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error in /api handler:', error);
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
