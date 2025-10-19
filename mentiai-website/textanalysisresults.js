async function analyzeText() {
  const text = document.getElementById("textInput").value;
  const resultsDiv = document.getElementById("results");

  if (!text.trim()) {
    resultsDiv.innerHTML = '<div class="alert alert-warning text-center">⚠️ Please enter some text first.</div>';
    return;
  }

  resultsDiv.innerHTML = `<div class="text-center"><div class="loader"></div><p>Analyzing...</p></div>`;

  try {
    const response = await fetch("http://localhost:3000/api/analyze-text", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });

    if (!response.ok) throw new Error(`Server returned ${response.status}`);

    const result = await response.json();

    if (!result.success || !result.analysis) {
      resultsDiv.innerHTML = `<div class="alert alert-danger text-center">❌ Analysis failed</div>`;
      return;
    }

    const analysis = result.analysis;

    resultsDiv.innerHTML = `
      <div class="alert alert-info">
        <strong>Sentiment:</strong> ${analysis.sentiment}<br>
        <strong>Confidence:</strong> ${(parseFloat(analysis.confidence)*100).toFixed(1)}%<br>
        <strong>Word Count:</strong> ${analysis.wordCount}<br>
        <strong>Keywords:</strong> ${analysis.keywords.join(", ")}
      </div>
    `;

  } catch (err) {
    resultsDiv.innerHTML = `<div class="alert alert-danger text-center">❌ Error: ${err.message}</div>`;
  }
}

function clearText() {
  document.getElementById("textInput").value = "";
  document.getElementById("results").innerHTML = "";
}
