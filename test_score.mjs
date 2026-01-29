
import { analyzeSeo } from './src/lib/youtube.js';

const title = "Why Porsche Is The ULTIMATE Luxury Car.";
const description = "Porsche is known for its luxury and speed. This video explains why it is the ultimate car.";

console.log("--- TEST 1: No Tags ---");
const result1 = analyzeSeo(title, description, []);
console.log(`Title Score (Raw): ${result1.subScores.title}/35`);
console.log(`Title Score (Percentage): ${Math.round((result1.subScores.title / 35) * 100)}%`);
console.log("Checks:");
result1.checks.filter(c => !c.passed).forEach(c => console.log(`[FAIL] ${c.message}`));

console.log("\n--- TEST 2: With Correct Tags ---");
const result2 = analyzeSeo(title, description, ["Porsche", "Luxury Car"]);
console.log(`Title Score (Raw): ${result2.subScores.title}/35`);
console.log(`Title Score (Percentage): ${Math.round((result2.subScores.title / 35) * 100)}%`);
console.log("Checks:");
result2.checks.filter(c => !c.passed).forEach(c => console.log(`[FAIL] ${c.message}`));
