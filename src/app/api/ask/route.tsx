import OpenAI from 'openai';

if (!process.env.OPENAI_API_KEY) {
  throw new Error('OPENAI_API_KEY is not set');
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

export async function POST(req: Request) {
  try {
    const { messages, tone } = await req.json();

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

    const chatMessages = [
      {
        role: 'system',
        content: stylePrompt,
      },
      ...messages,
    ];

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: chatMessages,
    });

    return new Response(
      JSON.stringify({
        content: completion.choices[0].message.content,
        raw: completion,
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
