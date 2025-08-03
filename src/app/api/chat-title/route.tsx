import OpenAI from 'openai';

if (!process.env.OPENAI_API_KEY) {
  throw new Error('OPENAI_API_KEY is not set');
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

export async function POST(req: Request) {
  const { messages } = await req.json();

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content:
          'Generate a short chat title summarizing the conversation. No quotes. Max 5 words.',
      },
      messages[0],
    ],
  });

  return Response.json({
    content: completion.choices[0].message.content,
    raw: completion,
  });
}
