export default {
  async fetch(request) {
    const url = new URL(request.url);
    const action = url.searchParams.get("action");

    // ====== LIVE STORAGE (KV / Memory Temporary) ======
    // Worker memory (temporary)
    globalThis.LIVE_ROOMS = globalThis.LIVE_ROOMS || {};

    // -----------------------------
    // 1. CREATE LIVE
    // -----------------------------
    if (action === "create_live") {
      const host = url.searchParams.get("host") || "unknown_host";

      const streamKey = Math.random().toString(36).substring(2, 12);

      LIVE_ROOMS[streamKey] = {
        host,
        views: 0,
        comments: [],
        gifts: []
      };

      return new Response(
        JSON.stringify(
          {
            status: "success",
            message: "Live created",
            stream_key: streamKey,
            rtmp_url: `rtmp://YOUR_NODE_IP/live/${streamKey}`,
            play_url: `http://YOUR_NODE_IP:8000/live/${streamKey}/index.m3u8`,
            websocket: `wss://YOUR_NODE_IP/ws/live/${streamKey}`,
            host,
            channel: "@ABDULLAH_DEVELOPER"
          },
          null,
          2
        ),
        { headers: { "Content-Type": "application/json" } }
      );
    }

    // -----------------------------
    // 2. JOIN LIVE
    // -----------------------------
    if (action === "join_live") {
      const key = url.searchParams.get("key");

      if (!key || !LIVE_ROOMS[key]) {
        return new Response(
          JSON.stringify({
            status: "error",
            message: "Invalid stream key"
          }),
          { status: 400 }
        );
      }

      LIVE_ROOMS[key].views++;

      return new Response(
        JSON.stringify(
          {
            status: "success",
            message: "Viewer joined",
            views: LIVE_ROOMS[key].views,
            websocket: `wss://YOUR_NODE_IP/ws/live/${key}`
          },
          null,
          2
        ),
        { headers: { "Content-Type": "application/json" } }
      );
    }

    // -----------------------------
    // 3. SEND COMMENT
    // -----------------------------
    if (action === "comment") {
      const key = url.searchParams.get("key");
      const user = url.searchParams.get("user");
      const text = url.searchParams.get("text");

      if (!key || !LIVE_ROOMS[key]) {
        return new Response(JSON.stringify({ status: "error", message: "Invalid key" }));
      }

      LIVE_ROOMS[key].comments.push({ user, text });

      return new Response(
        JSON.stringify(
          {
            status: "success",
            message: "Comment sent",
            comment: { user, text }
          },
          null,
          2
        ),
        { headers: { "Content-Type": "application/json" } }
      );
    }

    // -----------------------------
    // 4. SEND GIFT
    // -----------------------------
    if (action === "gift") {
      const key = url.searchParams.get("key");
      const user = url.searchParams.get("user");
      const gift = url.searchParams.get("gift");

      if (!key || !LIVE_ROOMS[key]) {
        return new Response(JSON.stringify({ status: "error", message: "Invalid key" }));
      }

      LIVE_ROOMS[key].gifts.push({ user, gift });

      return new Response(
        JSON.stringify(
          {
            status: "success",
            message: "Gift sent",
            gift: { user, gift }
          },
          null,
          2
        ),
        { headers: { "Content-Type": "application/json" } }
      );
    }

    // -----------------------------
    // 5. GET LIVE INFO
    // -----------------------------
    if (action === "info") {
      const key = url.searchParams.get("key");

      if (!key || !LIVE_ROOMS[key]) {
        return new Response(JSON.stringify({ status: "error", message: "Invalid key" }));
      }

      return new Response(
        JSON.stringify(
          {
            status: "success",
            host: LIVE_ROOMS[key].host,
            views: LIVE_ROOMS[key].views,
            comments: LIVE_ROOMS[key].comments,
            gifts: LIVE_ROOMS[key].gifts
          },
          null,
          2
        ),
        { headers: { "Content-Type": "application/json" } }
      );
    }

    // If no action matched
    return new Response(
      JSON.stringify(
        {
          status: "error",
          message: "Invalid action"
        },
        null,
        2
      ),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }
};