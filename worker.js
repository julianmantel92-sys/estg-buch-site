export default {
  async fetch(request, env) {
    const expectedUser = env.AUTH_USER;
    const expectedPass = env.AUTH_PASS;

    if (!expectedUser || !expectedPass) {
      return new Response(
        "Zugriff gesperrt: Bitte AUTH_USER und AUTH_PASS unter Cloudflare Settings -> Runtime variables and secrets eintragen.",
        {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" }
        }
      );
    }

    const authHeader = request.headers.get("Authorization") || "";
    if (authHeader.startsWith("Basic ")) {
      try {
        const decoded = atob(authHeader.slice(6));
        const sep = decoded.indexOf(":");
        if (sep !== -1) {
          const user = decoded.slice(0, sep);
          const pass = decoded.slice(sep + 1);
          if (user === expectedUser && pass === expectedPass) {
            return env.ASSETS.fetch(request);
          }
        }
      } catch (_) {
        // Invalid Base64 header -> fall through to 401
      }
    }

    return new Response("Bitte anmelden (EStG-Buch privat).", {
      status: 401,
      headers: {
        "WWW-Authenticate": 'Basic realm="EStG-Buch (Privat)", charset="UTF-8"',
        "Content-Type": "text/plain; charset=utf-8"
      }
    });
  }
};
