import { querySearch } from "./lib/search.js";
import { queryFactCheck } from "./lib/factcheck.js";
import { queryNews } from "./lib/news.js";
import { config } from "dotenv";

config({ path: ".env.local" });

async function run() {
  const claim = "Drinking warm water kills covid-19";
  console.log("Testing:", claim);

  console.log("\n--- Fact Check API ---");
  const fc = await queryFactCheck(claim);
  console.log(JSON.stringify(fc, null, 2));

  console.log("\n--- News API ---");
  const news = await queryNews(claim);
  console.log(JSON.stringify(news, null, 2));

  console.log("\n--- Search API ---");
  const search = await querySearch(claim);
  console.log(JSON.stringify(search, null, 2));
}

run().catch(console.error);
