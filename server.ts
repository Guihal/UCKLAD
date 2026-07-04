Bun.serve({
  port: 3001,
  async fetch(req) {
    const url = new URL(req.url);

    // CORS headers
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "*",
      "Access-Control-Allow-Private-Network": "true",
    };

    // Preflight request
    if (req.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    const filePath = `app${url.pathname}`;

    if (url.pathname === "/") {
      return new Response(Bun.file("app/index.html"), { headers: corsHeaders });
    }

    const file = Bun.file(filePath);
    if (await file.exists()) {
      return new Response(file, { headers: corsHeaders });
    }
    return new Response("Not Found", { status: 404, headers: corsHeaders });
  },
});
