// worker.js
var worker_default = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    const headers = {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*"
    };

    // Root check
    if (request.method === "GET" && url.pathname === "/") {
      return new Response(
        JSON.stringify({ ok: true, status: "Web2Zip API Online" }),
        { headers }
      );
    }

    // Options endpoint
    if (request.method === "GET" && url.pathname === "/options") {
      const options = {
        renameAssets: {
          type: "boolean",
          default: true,
          description: "Rename assets to local paths"
        },
        saveStructure: {
          type: "boolean",
          default: true,
          description: "Keep original folder structure"
        },
        alternativeAlgorithm: {
          type: "boolean",
          default: true,
          description: "Use different crawling algorithm"
        },
        mobileVersion: {
          type: "boolean",
          default: true,
          description: "Scrape as a mobile device"
        }
      };

      return new Response(JSON.stringify({ ok: true, options }), { headers });
    }

    // Docs endpoint
    if (request.method === "GET" && url.pathname === "/docs") {
      const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Web2Zip API Docs</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 40px; background:#0f172a; color:#e2e8f0; }
    h1, h2 { color:#38bdf8; }
    code { background:#1e293b; padding:4px 6px; border-radius:6px; }
    pre { background:#1e293b; padding:12px; border-radius:10px; overflow:auto; }
    .box { margin-bottom:30px; padding:20px; border:1px solid #334155; border-radius:12px; }
  </style>
</head>
<body>
  <h1>📦 Web2Zip API Documentation</h1>

  <div class="box">
    <h2>GET /</h2>
    <p>Check API status</p>
    <pre>{
  "ok": true,
  "status": "Web2Zip API Online"
}</pre>
  </div>

  <div class="box">
    <h2>GET /options</h2>
    <p>Returns available scraping options</p>
  </div>

  <div class="box">
    <h2>POST /start</h2>
    <p>Start scraping a website</p>
    <pre>{
  "url": "https://example.com",
  "renameAssets": true,
  "saveStructure": true,
  "alternativeAlgorithm": true,
  "mobileVersion": true
}</pre>
  </div>

  <div class="box">
    <h2>GET /status/:id</h2>
    <p>Check scraping progress</p>
    <p><code>/status/{md5}</code></p>
    <pre>{
  "ok": true,
  "data": {
    "isFinished": true,
    "success": true,
    "archiveUrl": "download link"
  }
}</pre>
  </div>

  <div class="box">
    <h2>Workflow</h2>
    <ol>
      <li>POST /start</li>
      <li>Get task ID (md5)</li>
      <li>Poll /status/:id</li>
      <li>Download ZIP when finished</li>
    </ol>
  </div>
</body>
</html>
      `;

      return new Response(html, {
        headers: {
          "Content-Type": "text/html;charset=UTF-8",
          "Access-Control-Allow-Origin": "*"
        }
      });
    }

    // Start scraping
    if (request.method === "POST" && url.pathname === "/start") {
      try {
        const body = await request.json();

        const res = await fetch(
          "https://copier.saveweb2zip.com/api/copySite",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Origin": "https://saveweb2zip.com",
              "Referer": "https://saveweb2zip.com/"
            },
            body: JSON.stringify({
              url: body.url,
              renameAssets:
                body.renameAssets !== undefined
                  ? body.renameAssets
                  : true,
              saveStructure:
                body.saveStructure !== undefined
                  ? body.saveStructure
                  : true,
              alternativeAlgorithm:
                body.alternativeAlgorithm !== undefined
                  ? body.alternativeAlgorithm
                  : true,
              mobileVersion:
                body.mobileVersion !== undefined
                  ? body.mobileVersion
                  : true
            })
          }
        );

        const data = await res.json();
        return new Response(JSON.stringify({ ok: true, data }), { headers });
      } catch (e) {
        return new Response(
          JSON.stringify({ ok: false, error: e.message }),
          { headers }
        );
      }
    }

    // Status check
    if (request.method === "GET" && url.pathname.startsWith("/status/")) {
      try {
        const md5 = url.pathname.replace("/status/", "");

        const res = await fetch(
          `https://copier.saveweb2zip.com/api/getStatus/${md5}`,
          {
            headers: {
              "Origin": "https://saveweb2zip.com",
              "Referer": "https://saveweb2zip.com/"
            }
          }
        );

        const data = await res.json();

        if (data.isFinished && data.success && !data.archiveUrl) {
          data.archiveUrl = `https://copier.saveweb2zip.com/api/downloadArchive/${md5}`;
        }

        return new Response(JSON.stringify({ ok: true, data }), { headers });
      } catch (e) {
        return new Response(
          JSON.stringify({ ok: false, error: e.message }),
          { headers }
        );
      }
    }

    // Fallback
    return new Response(
      JSON.stringify({ ok: false, error: "Not found" }),
      { status: 404, headers }
    );
  }
};

export { worker_default as default };

//# sourceMappingURL=worker.js.map 
