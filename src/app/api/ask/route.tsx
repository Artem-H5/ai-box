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
    model: 'gpt-4o-mini', // або 'gpt-3.5-turbo', якщо потрібно
    messages,
    // store: true, // якщо потрібно, але ця опція не обов'язкова
  });

  // Повертаємо лише відповідь асистента
  return Response.json({
    content: completion.choices[0].message.content,
    raw: completion,
  });
}
