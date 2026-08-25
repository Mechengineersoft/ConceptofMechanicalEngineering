import { demoAIProvider } from "./demoProvider.js";
import type { AIProvider } from "./types.js";

// ---------------------------------------------------------------
// Provider switch. Set AI_PROVIDER in .env once you have real
// credentials, and implement the matching branch below.
// The rest of the app only ever imports { aiProvider } from here.
// ---------------------------------------------------------------
function resolveProvider(): AIProvider {
  const providerName = (process.env.AI_PROVIDER || "demo").toLowerCase();

  switch (providerName) {
    case "openai": {
      // TODO: real provider.
      // const apiKey = process.env.AI_API_KEY;
      // const model = process.env.AI_MODEL || "gpt-4o-mini";
      // return { name: "openai", async ask(input) { ...call OpenAI... } };
      console.warn("[ai] AI_PROVIDER=openai but no implementation wired up yet — falling back to demo.");
      return demoAIProvider;
    }
    case "anthropic": {
      // TODO: real provider — call the Anthropic Messages API here using
      // process.env.AI_API_KEY / AI_MODEL, still returning the same
      // ChatAskResult shape (reply, sourceLessonId, sourceUrl, matched).
      console.warn("[ai] AI_PROVIDER=anthropic but no implementation wired up yet — falling back to demo.");
      return demoAIProvider;
    }
    case "demo":
    default:
      return demoAIProvider;
  }
}

export const aiProvider: AIProvider = resolveProvider();
