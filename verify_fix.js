
const { analyzeSeo } = require('./src/lib/youtube.js');

const title = "പോർഷെ: ലക്ഷ്വറിയുടെ രാജാവ്!"; // "Porsche: King of Luxury!"
const description = "This is a video about Porsche cars. പോർഷെ കാറുകളെക്കുറിച്ചുള്ള വീഡിയോ.";
const tags = ["Porsche", "Cars", "Luxury"];

console.log("Testing Malayalam Title Support...");
const result = analyzeSeo(title, description, tags);

console.log("\n--- SCORES ---");
console.log("Total Score:", result.score);
console.log("Title Score:", result.subScores.title);
console.log("Desc Score:", result.subScores.description);
console.log("Tags Score:", result.subScores.tags);

console.log("\n--- CHECKS ---");
result.checks.forEach(c => {
  console.log(`[${c.passed ? "PASS" : "FAIL"}] ${c.message}`);
});
