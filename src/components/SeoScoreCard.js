
// Helper to determine score color based on percentage of max
const getScoreColor = (score, max) => {
  const percentage = (score / max) * 100;
  if (percentage >= 80) return "text-green-500";
  if (percentage >= 50) return "text-yellow-500";
  return "text-red-500";
};

export default function SeoScoreCard({ analysis }) {
  if (!analysis) return null;

  const { score, subScores, checks } = analysis;

  // Determine color based on score
  let scoreColor = "text-red-500";
  let borderColor = "border-red-500";
  if (score >= 50) { scoreColor = "text-yellow-500"; borderColor = "border-yellow-500"; }
  if (score >= 80) { scoreColor = "text-green-500"; borderColor = "border-green-500"; }

  return (
    <div className="glass-panel p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold">SEO Score</h3>
        <div className={`text-4xl font-bold ${scoreColor} border-2 rounded-full w-20 h-20 flex items-center justify-center ${borderColor}`}>
          {score}
        </div>
      </div>

      {/* Sub Scores */}
      {subScores && (
        <div className="grid grid-cols-3 gap-2 mb-6">
          <div className="text-center p-2 bg-gray-800 rounded-lg border border-gray-700">
            <div className="text-[10px] text-gray-400 font-bold tracking-wider mb-1 uppercase">Title</div>
            <div className={`text-xl font-bold ${getScoreColor(subScores.title, 35)}`}>
              {subScores.title}<span className="text-gray-600 text-sm">/35</span>
            </div>
          </div>
          <div className="text-center p-2 bg-gray-800 rounded-lg border border-gray-700">
            <div className="text-[10px] text-gray-400 font-bold tracking-wider mb-1 uppercase">Desc</div>
            <div className={`text-xl font-bold ${getScoreColor(subScores.description, 35)}`}>
              {subScores.description}<span className="text-gray-600 text-sm">/35</span>
            </div>
          </div>
          <div className="text-center p-2 bg-gray-800 rounded-lg border border-gray-700">
            <div className="text-[10px] text-gray-400 font-bold tracking-wider mb-1 uppercase">Tags</div>
            <div className={`text-xl font-bold ${getScoreColor(subScores.tags, 30)}`}>
              {subScores.tags}<span className="text-gray-600 text-sm">/30</span>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3">
        {checks.map((check, index) => (
          <div key={index} className="flex items-start gap-3 p-3 rounded bg-[var(--background)]">
            <div className={`mt-1 ${check.passed ? "text-green-500" : "text-red-500"}`}>
              {check.passed ? "✔" : "✘"}
            </div>
            <div>
              <div className={`text-sm font-bold ${check.passed ? "text-foreground" : (check.message.includes("CRITICAL") ? "text-red-400" : "text-muted")}`}>
                {check.message}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
