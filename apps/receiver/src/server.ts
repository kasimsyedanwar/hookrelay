import { createServer } from "node:http";
import {
  BodyTooLargeError,
  InvalidJsonError,
  parseJson,
  readBody,
} from "./body.ts";

const port = 4100;
const isBroken = process.argv.includes("--broken");

const server = createServer(async (request, response) => {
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

  try {
    const text = await readBody(request);
    const event = parseJson(text);
    console.log("event:", event);

    if (isBroken) {
      console.log("pretending to be broken: answering 503");
      response.writeHead(503);
      response.end();
      return;
    }

    response.writeHead(204);
    response.end();
  } catch (error) {
    if (error instanceof BodyTooLargeError) {
      console.log("refused: the body is too large");
      request.resume();
      response.writeHead(413);
      response.end();
      return;
    }

    if (error instanceof InvalidJsonError) {
      console.log("refused: the body is not valid JSON");
      response.writeHead(400);
      response.end();
      return;
    }

    console.log("the sender disconnected before the end");
    response.destroy();
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Receiver is listening on http://127.0.0.1:${port}`);
});