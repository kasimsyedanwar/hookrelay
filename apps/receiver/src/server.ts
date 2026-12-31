import { createServer } from "node:http";

const port = 4100;

const server = createServer((request, response) => {
  console.log(request.method, request.url);

  if (request.url !== "/hooks") {
    response.writeHead(404);
    response.end();
    return;
  }

  if (request.method !== "POST") {
    response.writeHead(405, { Allow: "POST" });
    response.end();
    return;
  }

  response.writeHead(204);
  response.end();
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Receiver is listening on http://127.0.0.1:${port}`);
});