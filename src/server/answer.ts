import "server-only";

/**
 * An answer that says how long it is. Next.js takes `Content-Length` out of every streamed answer, because it can't know whether the number is right.
 * Here it is, and without it no browser could say how long a folder of 50 GB still takes. The framework looks for the name in small letters only.
 * Should it ever look closer, the length is missing again and everything else goes on as before; a browser test notices.
 */
export function measured(body: ReadableStream | null, length: number | null, init: ResponseInit): Response {
  const out = new Response(body, init), each = out.headers.forEach.bind(out.headers);
  if (length !== null) out.headers.forEach = (f, self) => { each(f, self); f(String(length), "Content-Length", out.headers); };
  return out;
}
