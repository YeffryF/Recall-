export const demo = import.meta.env.DEV && import.meta.env.MODE === 'demo';

export const localTools = demo && !import.meta.env.DEMO_GEMINI;
export const canRecord = !demo || import.meta.env.DEMO_GROQ;

export async function request(path, options) {
  if (demo) {
    if (path.startsWith('/api/ai/') && (path.endsWith('/transcribe') ? canRecord : !localTools)) {
      const response = await fetch(path, options);
      if (!response.ok) throw new Error('AI service unavailable');
      return response;
    }
    const { demoRequest } = await import('./demo');
    return demoRequest(path, options);
  }
  const base = import.meta.env.VITE_API_URL || 'http://localhost:8080';
  return fetch(base + path, options);
}
