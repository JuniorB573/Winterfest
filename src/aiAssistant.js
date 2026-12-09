/**
 * Optional Gemini AI Assistant (uses user-supplied API key stored ONLY in browser localStorage).
 * Never stores or commits keys in source files.
 */

export async function askGemini({ apiKey, prompt, context }) {
  const cleanKey = String(apiKey || '').trim();
  if (!cleanKey) {
    throw new Error('NO_KEY');
  }

  const systemContext =
    `You are NordSecours AI, a concise, practical winter emergency assistant. ` +
    `Respond in ${context.langName || 'English'}. ` +
    `Context: Country=${context.countryName} (${context.countryCode}), City=${context.city}, ` +
    `Temp=${context.tempC}°C, Wind=${context.windKmh} km/h, Active incidents=${context.incidentSummary}. ` +
    `Give clear, safe, actionable bullet points. Never tell people to use generators indoors or rub frostbite.`;

  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=` +
    encodeURIComponent(cleanKey);

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: `${systemContext}\n\nUser request: ${prompt}` }],
        },
      ],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 450,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`API_${res.status}: ${errText.slice(0, 140)}`);
  }

  const data = await res.json();
  const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!reply) throw new Error('EMPTY_REPLY');
  return reply.trim();
}
