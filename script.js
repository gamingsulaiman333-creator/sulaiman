// Normalize input remove invalid chars and uppercase
function normalizeDNA(s){
  return s.toUpperCase().replace(/[^ATCG]/g, "");
}

function escapeHtml(s){
  return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
}

function highlightMatches(dna, pattern){
  if(!pattern) return escapeHtml(dna);
  const pat = pattern.toUpperCase().replace(/[^ATCG]/g,"");
  if(pat.length === 0) return escapeHtml(dna);

  // Build regex with global and overlapping matches using lookahead
  const regex = new RegExp(`(?=(${pat}))`, "g");
  let result = "";
  let lastIndex = 0;
  let matchCount = 0;

  // iterate over matches using exec with lookahead
  let m;
  while((m = regex.exec(dna)) !== null){
    const start = m.index;
    const end = start + pat.length;
    // append non-matching segment
    result += escapeHtml(dna.slice(lastIndex, start));
    // append highlighted match
    result += `<span class="match">${escapeHtml(dna.slice(start, end))}</span>`;
    lastIndex = end;
    matchCount++;
    // move regex forward by 1 to allow overlapping matches
    regex.lastIndex = start + 1;
  }
  result += escapeHtml(dna.slice(lastIndex));
  return { html: result, count: matchCount };
}

document.getElementById("matchBtn").addEventListener("click", () => {
  const raw = document.getElementById("dnaInput").value;
  const rawPattern = document.getElementById("patternInput").value;
  const dna = normalizeDNA(raw);
  const pattern = rawPattern.toUpperCase().replace(/[^ATCG]/g,"");

  const out = document.getElementById("result");
  if(dna.length === 0){
    out.innerHTML = "<em>Enter a DNA sequence first</em>";
    document.getElementById("matchCount").innerText = "Matches 0";
    document.getElementById("similarity").innerText = "Similarity 0%";
    return;
  }

  const res = highlightMatches(dna, pattern);
  if(typeof res === "string"){
    out.innerHTML = res;
    document.getElementById("matchCount").innerText = "Matches 0";
    document.getElementById("similarity").innerText = "Similarity 0%";
  } else {
    out.innerHTML = res.html;
    document.getElementById("matchCount").innerText = `Matches ${res.count}`;
    const similarity = Math.round((res.count * pattern.length) / dna.length * 100);
    document.getElementById("similarity").innerText = `Similarity ${similarity}%`;
  }
});

document.getElementById("clearBtn").addEventListener("click", () => {
  document.getElementById("dnaInput").value = "";
  document.getElementById("patternInput").value = "";
  document.getElementById("result").innerHTML = "";
  document.getElementById("matchCount").innerText = "Matches 0";
  document.getElementById("similarity").innerText = "Similarity 0%";
});