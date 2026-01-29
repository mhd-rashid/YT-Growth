
const verifyUnicode = (title) => {
  console.log(`Title: "${title}"`);

  // Logic from page.js (Updated)
  const words = title.split(/\s+/).map(w => w.replace(/[^\p{L}\p{N}]/gu, '')).filter(w => w.length > 3);

  console.log(`Extracted Keywords: ${JSON.stringify(words)}`);

  if (words.length > 0) {
    const bestKeyword = words.reduce((a, b) => a.length >= b.length ? a : b, "");
    console.log(`Best Keyword: "${bestKeyword}"`);
    return bestKeyword;
  }
  return null;
};

console.log("--- TEST: Malayalam Title ---");
const k1 = verifyUnicode("ലക്ഷറിയുടെ അടയാളം പോർഷെ");
if (k1 === "ലക്ഷറിയുടെ" || k1 === "അടയാളം" || k1 === "പോർഷെ") {
  console.log("[PASS] Successfully extracted Malayalam keyword.");
} else {
  console.log("[FAIL] Failed to extract keyword.");
}
