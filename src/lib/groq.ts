/** Errores cuyo mensaje se puede enseñar tal cual al usuario. */
export class AIError extends Error {}

export const object = (properties: Record<string, unknown>) => ({
  type: "object", properties, required: Object.keys(properties), additionalProperties: false,
});
export const string = { type: "string" };

export async function askGroq<T>(name: string, schema: object, system: string, user: string): Promise<T> {
  const response = await fetch(`${process.env.GROQ_BASE_URL || "https://api.groq.com/openai/v1"}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(50_000),
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
      reasoning_effort: "low",
      max_completion_tokens: 2500,
      messages: [{ role: "system", content: system }, { role: "user", content: user }],
      response_format: { type: "json_schema", json_schema: { name, strict: true, schema } },
    }),
  });
  if (response.status === 429)
    throw new AIError("Se ha alcanzado el límite gratuito de la IA. Espera un minuto y vuelve a intentarlo.");
  if (!response.ok) throw new Error(`Groq ${response.status}: ${await response.text()}`);
  const choice = (await response.json()).choices?.[0];
  if (choice?.finish_reason !== "stop") throw new Error(`Respuesta incompleta: ${choice?.finish_reason}`);
  return JSON.parse(choice.message.content) as T;
}
