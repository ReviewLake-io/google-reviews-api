// Add a business by its Google Maps link, then export its Google reviews as CSV.
//
// node get-reviews.js add cafe-001 "https://maps.app.goo.gl/…"
// node get-reviews.js read cafe-001 > reviews.csv

import { pathToFileURL } from "node:url";
import { ReviewLake } from "reviewlake";

const GOOGLE = "maps.google.com";
const COLUMNS = ["review_id", "posted_at", "rating", "author_name", "text", "owner_reply"];

export function addBusiness(client, reference, mapsUrl) {
  return client.locations.create({
    client_reference_id: reference,
    listings: [{ publisher: GOOGLE, url: mapsUrl }],
    history_months: 12, // included; older years have a one-off price
  });
}

export async function* csvRows(client, reference) {
  yield COLUMNS.join(",");
  for await (const review of client.reviews.iterate({ client_reference_id: reference, publisher: GOOGLE })) {
    const row = { ...review, owner_reply: review.owner_responses[0]?.text };
    yield COLUMNS.map((name) => csvCell(row[name])).join(",");
  }
}

function csvCell(value) {
  const text = String(value ?? "");
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

async function main([command, reference, mapsUrl]) {
  if (command === "add" && reference && mapsUrl) {
    const location = await addBusiness(new ReviewLake(), reference, mapsUrl);
    console.log(`Added ${location.location_id}. Its reviews load in the background.`);
  } else if (command === "read" && reference) {
    for await (const row of csvRows(new ReviewLake(), reference)) console.log(row);
  } else {
    throw new Error("Usage: node get-reviews.js add <your-id> <maps-link> | read <your-id>");
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message); // e.g. no business with that ID yet
    process.exitCode = 1;
  });
}
