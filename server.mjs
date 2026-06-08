import { createServer } from "https";
import { readFileSync } from "fs";
import next from "next";

const app = next({ dev: true, hostname: "localhost", port: 3443 });
const handle = app.getRequestHandler();

const httpsOptions = {
  key: readFileSync("./certificates/localhost-key.pem"),
  cert: readFileSync("./certificates/localhost.pem"),
};

app.prepare().then(() => {
  createServer(httpsOptions, (req, res) => {
    handle(req, res);
  }).listen(3443, () => {
    console.log("> ✅ HTTPS Ready on https://localhost:3443");
  });
});
