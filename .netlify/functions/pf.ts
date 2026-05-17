import type { Handler } from "@netlify/functions";

const POISON_URL = "https://rnsaffn.com/poison2/";

export const handler: Handler = async (event) => {
  const res = await fetch(POISON_URL);
  const data = await res.text();

  const ip = event.headers["x-nf-client-connection-ip"];
  const userAgent = event.headers["user-agent"];

  console.log(`IP: "${ip}", User-Agent: "${userAgent}"`);

  return {
    statusCode: 200,
    body: data,
  };
};