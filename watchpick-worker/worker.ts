export interface Env {
  TMDB_KEY: string;
  OMDB_KEY: string;
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // 🔁 Handle CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);

    // ❌ Only allow our endpoint
    if (url.pathname !== "/api/recommend") {
      return new Response("Not Found", {
        status: 404,
        headers: corsHeaders,
      });
    }

    if (request.method !== "POST") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: corsHeaders,
      });
    }

    try {
      const body = await request.json();
      const { mode, answers } = body;

      // 🔮 TEMP: return a mocked recommendation (for testing)
      // We will plug TMDB logic AFTER frontend is stable
      const result =
        mode === "tv"
          ? {
              title: "Chernobyl",
              poster:
                "https://image.tmdb.org/t/p/w500/hlLXt2tOPT6RRnjiUmoxyG1LTFi.jpg",
              why: "A powerful mini-series that matches your commitment level and mood.",
              trailer: "https://www.youtube.com/watch?v=s9APLXM9Ei8",
            }
          : {
              title: "Inception",
              poster:
                "https://image.tmdb.org/t/p/w500/qmDpIHrmpJINaRKAfWQfftjCdyi.jpg",
              why: "Fast-paced, high-energy movie that fits your available time.",
              trailer: "https://www.youtube.com/watch?v=YoHD9XEInc0",
            };

      return new Response(
        JSON.stringify({ result }),
        {
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    } catch (err) {
      return new Response(
        JSON.stringify({ error: "Server error" }),
        {
          status: 500,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }
  },
};