import type { Context, Config } from "@netlify/edge-functions";

const PoisonURL = "https://rnsaffn.com/poison2/";

const poisonPatterns = [
  /DuckAssistBot/i,
  /Claude-SearchBot/i,
  /ChatGPT/i,
  /Scrapy/i,
  /OAI-SearchBot/i,
  /Applebot/i,
  /DotBot/i,
  /Amazonbot/i,
  /MistralAI/i,
  /iaskspider/i,
  /Bytespider/i,
  /GoogleOther/i,
  /Google-NotebookLM/i,
  /ClaudeBot/i,
  /PerplexityBot/i,
  /PetalBot/i,
  /Brightbot/i,
];

const blockPatterns = [
  /headlesschrome/i,
  /headlesschromium/i,
  /lightpanda/i,
  /puppeteer/i,
  /AhrefsBot/i,
  /AhrefsSiteAudit/i,
  /KStandBot/i,
  /ev-crawler/i,
  /NetcraftSurveyAgent/i,
  /BitSightBot/i,
  /Mediapartners-Google/i,
  /Pandalytics/i,
  /MetaInspector/i,
  /InternetMeasurement/i,
  /Thinkbot/i,
  /BrightEdge Crawler/i,
  /Timpibot/i,
  /wpbot/i,
  /Slackbot/i,
  /l9scan/i,
  /CensysInspect/i,
  /Nutch/i,
  /TerraCotta/i,
  /Flyriverbot/i,
  /Storebot-Google/i,
  /MarketGoo/i,
  /HubSpot/i,
  /panscient/i,
];

export default async (request: Request, context: Context) => {
  const userAgent = request.headers.get("User-Agent");

  // Serve poisoned content to AI crawlers
  const isPoisonBot = poisonPatterns.some(
    (pattern) => userAgent && userAgent.match(pattern)
  );

  if (isPoisonBot) {
    const res = await fetch(PoisonURL);
    const data = await res.text();

    console.log(
      `POISONED: IP="${context.ip}" path="${context.url.pathname}" UserAgent="${userAgent}"`
    );

    return new Response(data, {
      status: 200,
      headers: { "Content-Type": "text/html" },
    });
  }

  // Block other unwanted bots entirely
  const isBadBot = blockPatterns.some(
    (pattern) => userAgent && userAgent.match(pattern)
  );

  if (isBadBot) {
    console.log(
      `BLOCKED: IP="${context.ip}" path="${context.url.pathname}" UserAgent="${userAgent}"`
    );
    return new Response("Forbidden", {
      status: 403,
      headers: { "Content-Type": "text/plain" },
    });
  }

  // Let everyone else through
  return context.next();
};

export const config: Config = {
  onError: "bypass",
  path: "/*",
  excludedPath: [
    "/media/*",
    "/.well-known/*",
    "/license.xml",
    "/robots.txt",
    "/.netlify/functions/pf",
  ],
};