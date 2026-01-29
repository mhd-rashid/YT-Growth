
// Simulate the self-healing logic
const verifyHealing = (title, tags) => {
  console.log(`Title: "${title}"`);
  console.log(`Initial Tags: ${JSON.stringify(tags)}`);

  let parsedTags = tags.map(t => ({ text: t, score: null }));
  const decodedTitle = title.toLowerCase();

  // Logic from page.js
  const matchIndex = parsedTags.findIndex(t => decodedTitle.includes(t.text.toLowerCase()));

  if (matchIndex > 0) {
    const match = parsedTags[matchIndex];
    parsedTags.splice(matchIndex, 1);
    parsedTags.unshift(match);
    console.log(`[ACTION] Moved "${match.text}" to top.`);
  } else if (matchIndex === 0) {
    console.log(`[OK] Match "${parsedTags[0].text}" is already at top.`);
  } else {
    console.log(`[WARN] No match found.`);
  }

  console.log(`Final Tags: ${JSON.stringify(parsedTags.map(t => t.text))}`);
  return parsedTags[0].text;
};

console.log("--- TEST 1: Match is buried ---");
const t1 = verifyHealing("Why Porsche Is The ULTIMATE Luxury Car", ["Cars", "Speed", "Porsche", "Review"]);
if (t1 === "Porsche") console.log("[PASS] Porsche moved to top.");
else console.log("[FAIL] Expected Porsche at top.");

console.log("\n--- TEST 2: Match is already top ---");
const t2 = verifyHealing("Why Porsche Is The ULTIMATE Luxury Car", ["Porsche", "Speed"]);
if (t2 === "Porsche") console.log("[PASS] Porsche stayed at top.");

console.log("\n--- TEST 3: No match ---");
verifyHealing("Why Porsche Is The ULTIMATE Luxury Car", ["Ferrari", "Speed"]);
