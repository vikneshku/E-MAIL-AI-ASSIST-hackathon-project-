const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export async function askGemini(prompt, emailContext = null) {
  if (!API_KEY || API_KEY.includes("paste_your")) {
    return "⚠️ Please add your Gemini API key in .env and restart the server.";
  }

  const fullPrompt = emailContext
    ? `You are an AI Email Assistant inside a Gmail-like app.\n\nActive Email:\nFrom: ${emailContext.sender}\nSubject: ${emailContext.subject}\nBody: ${emailContext.body}\n\nUser Request: ${prompt}`
    : `You are an AI Email Assistant. User Request: ${prompt}`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: fullPrompt }] }]
      })
    }
  );

  const data = await response.json();
  if (data.error) {
    return `API Error: ${data.error.message}`;
  }
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated.";
}