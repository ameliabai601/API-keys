export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { imageData } = req.body;

  if (!imageData) {
    return res.status(400).json({ error: 'No image data provided' });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'API key not configured' });
  }

  const prompt = `You are a mysterious oracle. A user has drawn something on a dark canvas.
Read their drawing as if you can see through it into their fate or inner world.
Rules:
- 2 to 4 sentences, poetic and powerful
- Speak in a mysterious, slightly archaic tone
- Do not literally describe what you see — elevate it into symbol or prophecy
- End with an unsettling question or warning
Now speak your prophecy:`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: prompt },
              { inline_data: { mime_type: 'image/jpeg', data: imageData } }
            ]
          }]
        })
      }
    );

    const data = await response.json();

    if (data.error) {
      return res.status(500).json({ error: data.error.message });
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || 'The stars reveal nothing tonight…';
    return res.status(200).json({ text });

  } catch (err) {
    return res.status(500).json({ error: 'Failed to contact the oracle.' });
  }
}
