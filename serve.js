// Optional helper: a tiny zero-dependency static file server.
// Browsers block `type="module"` imports over file://, so opening index.html
// by double-click fails in most browsers. If you have Node.js installed,
// run `node serve.js` in this folder and open http://localhost:5173
// (see README.md for this and other ways to run the game).
const http = require("http");
const fs = require("fs");
const path = require("path");

const root = __dirname;
const port = process.env.PORT || 5173;

const types = {
  ".html": "text/html", ".css": "text/css", ".js": "application/javascript",
  ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg",
};

http.createServer((req, res) => {
  const urlPath = req.url.split("?")[0];
  let filePath = path.join(root, decodeURIComponent(urlPath));
  if (urlPath === "/") filePath = path.join(root, "index.html");
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); res.end("Not found"); return; }
    const ext = path.extname(filePath);
    res.writeHead(200, { "Content-Type": types[ext] || "application/octet-stream" });
    res.end(data);
  });
}).listen(port, () => console.log(`Dev server running at http://localhost:${port}`));
