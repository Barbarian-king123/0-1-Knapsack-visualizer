const speedSlider = document.getElementById("speed");
const speedLabel  = document.getElementById("speed-label");

function updateSpeedLabel() {
  const v = parseInt(speedSlider.value);
  if (v < 300)       speedLabel.textContent = "Fast";
  else if (v < 650)  speedLabel.textContent = "Medium";
  else               speedLabel.textContent = "Slow";
}
speedSlider.addEventListener("input", updateSpeedLabel);
updateSpeedLabel();

function start() {
  let p    = document.getElementById("profit").value.trim();
  let w    = document.getElementById("weight").value.trim();
  let maxw = document.getElementById("maxw").value.trim();

  if (!p || !w || !maxw) {
    alert("Please fill all fields!");
    return;
  }

  maxw = parseInt(maxw);
  p = p.split(/\s+/).map(Number);
  w = w.split(/\s+/).map(Number);

  if (p.length !== w.length) {
    alert("Profit and Weight arrays must have the same number of items!");
    return;
  }

  const n = w.length;
  knapsack(n, w, p, maxw);
  setTimeout(() => animate(n, maxw, w), 1100);
}

function knapsack(n, w, p, maxw) {
  const dp = Array.from({ length: n + 1 }, () => new Array(maxw + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= maxw; j++) {
      dp[i][j] = w[i-1] <= j
        ? Math.max(dp[i-1][j], p[i-1] + dp[i-1][j - w[i-1]])
        : dp[i-1][j];
    }
  }

  createTable(dp, n, maxw);

  let maxProfit = dp[n][maxw];
  let items = [];
  let tempW = maxw, tempP = maxProfit;

  for (let i = n; i > 0; i--) {
    if (tempP !== dp[i-1][tempW]) {
      items.push(i);
      tempW -= w[i-1];
      tempP -= p[i-1];
    }
  }

  const ansBox = document.getElementById("ans");
  ansBox.classList.remove("hidden");
  ansBox.innerHTML =
    `Max Profit: <span class="profit-num">${maxProfit}</span> &nbsp;|&nbsp; Items included: <span class="items-num">${items.reverse().join(", ")}</span>`;
}

function createTable(dp, n, maxw) {
  const data2 = document.getElementById("data2");
  const old   = document.getElementById("table");

  if (old) {
    data2.style.opacity = 0;
    setTimeout(() => old.remove(), 600);
  }

  const table = document.createElement("table");
  table.id = "table";

  for (let i = 0; i <= n; i++) {
    const row = document.createElement("tr");
    for (let j = 0; j <= maxw; j++) {
      const cell = document.createElement("td");
      cell.textContent = dp[i][j];
      cell.classList.add("hide");
      row.appendChild(cell);
    }
    table.appendChild(row);
  }

  const wrap = data2.querySelector(".table-wrap") || data2;
  setTimeout(() => {
    wrap.innerHTML = "";
    wrap.appendChild(table);
    data2.style.opacity = 1;
    document.getElementById("legend").classList.remove("hidden");
  }, old ? 700 : 0);
}

function animate(n, maxw, w) {
  const table = document.getElementById("table");
  if (!table) return;

  const speed = parseInt(document.getElementById("speed").value);
  const rows  = table.getElementsByTagName("tr");

  const cell = (r, c) => rows[r]?.getElementsByTagName("td")[c];

  // reveal row 0 and col 0 immediately
  for (let i = 0; i <= n; i++)    { const c = cell(i,0); if(c) c.classList.remove("hide"); }
  for (let j = 0; j <= maxw; j++) { const c = cell(0,j); if(c) c.classList.remove("hide"); }

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= maxw; j++) {
      const t = speed * (maxw) * (i-1) + speed * (j-1);
      const cur  = cell(i, j);
      const ref1 = cell(i-1, j);
      const ref2 = w[i-1] <= j ? cell(i-1, j - w[i-1]) : null;

      setTimeout(() => {
        if (!cur) return;
        cur.classList.remove("hide");
        cur.classList.add("cola");
        if (ref1) ref1.classList.add("colb");
        if (ref2) ref2.classList.add("colb");
      }, t);

      setTimeout(() => {
        if (!cur) return;
        cur.classList.remove("cola");
        if (ref1) ref1.classList.remove("colb");
        if (ref2) ref2.classList.remove("colb");
      }, t + speed);
    }
  }
}