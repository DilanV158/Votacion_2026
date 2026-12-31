// Proxy de voz IA para los Vázquez Awards (Cloudflare Workers, plan gratis).
// La clave de OpenAI vive SOLO aquí (como secreto), nunca en la página.
// Variables a configurar en Cloudflare:
//   OPENAI_API_KEY (secreto)  ALLOWED_ORIGIN = https://dilanv158.github.io   VOICE (opcional, ej. ash / onyx / echo)
const IN = {
  norm:  'Habla en español de México como un presentador profesional de una gala de premios: voz masculina cálida, natural y carismática.',
  hype:  'Habla en español de México como el presentador estrella de una gala de premios: energético, alegre y carismático, con mucho entusiasmo y entonación expresiva, sin sonar apresurado.',
  susp:  'Habla en español de México como presentador de gala anunciando al ganador: ritmo lento, voz baja y llena de suspenso, con pausas dramáticas.',
  win:   'Habla en español de México como presentador de los Oscar revelando al ganador: explosión de emoción y alegría, voz alta y festiva.',
  calm:  'Habla en español de México con voz cálida, serena y profundamente emotiva, como quien dedica unas palabras sinceras a su familia. Ritmo pausado.',
  tie:   'Habla en español de México con sorpresa y emoción enormes, como presentador que acaba de ver un empate inesperado.'
};
export default {
  async fetch(req, env) {
    const allowed = env.ALLOWED_ORIGIN || '*';
    const cors = { 'Access-Control-Allow-Origin': allowed, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return new Response('ok', { headers: cors });
    if (allowed !== '*' && req.headers.get('Origin') !== allowed) return new Response('forbidden', { status: 403, headers: cors });
    let b; try { b = await req.json(); } catch (e) { return new Response('bad', { status: 400, headers: cors }); }
    const text = String(b.text || '').slice(0, 600);
    if (!text) return new Response('bad', { status: 400, headers: cors });
    const r = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + env.OPENAI_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'gpt-4o-mini-tts', voice: env.VOICE || 'ash', input: text, instructions: IN[b.style] || IN.norm, response_format: 'mp3' })
    });
    if (!r.ok) return new Response('tts error', { status: 502, headers: cors });
    return new Response(r.body, { headers: { ...cors, 'Content-Type': 'audio/mpeg' } });
  }
};
