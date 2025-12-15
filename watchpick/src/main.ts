type Mode = "movie" | "tv";
type Answers = Record<string, string>;

const QUESTIONS = {
  movie: [
    {
      k: "mood",
      q: "Mood",
      opts: ["happy", "romantic", "thrilling", "chill", "curious"],
    },
    { k: "time", q: "Time", opts: ["quick", "standard", "long"] },
    {
      k: "company",
      q: "Company",
      opts: ["alone", "date", "friends", "family"],
    },
    { k: "energy", q: "Energy", opts: ["low", "medium", "high"] },
    { k: "language", q: "Language", opts: ["original", "local", "foreign"] },
  ],
  tv: [
    {
      k: "commitment",
      q: "Commitment",
      opts: ["one-ep", "mini", "short", "deep"],
    },
    { k: "binge", q: "Binge", opts: ["single", "bingable", "slow-burn"] },
    {
      k: "mood",
      q: "Mood",
      opts: ["fun", "dark", "cozy", "intense", "educational"],
    },
    { k: "epLength", q: "Episode Length", opts: ["short", "normal", "long"] },
    {
      k: "format",
      q: "Format",
      opts: ["local", "international", "animated", "docu"],
    },
  ],
};

const state = { mode: "movie" as Mode, step: 0, answers: {} as Answers };

const questionEl = document.getElementById("question")!;
const chipsEl = document.getElementById("chips")!;
const nextBtn = document.getElementById("nextBtn") as HTMLButtonElement;
const regenBtn = document.getElementById("regenBtn") as HTMLButtonElement;
const modeToggle = document.getElementById("modeToggle") as HTMLButtonElement;
const resultSec = document.getElementById("result")!;
const titleEl = document.getElementById("title")!;
const whyEl = document.getElementById("why")!;
const posterEl = document.getElementById("poster") as HTMLImageElement;
const trailerBtn = document.getElementById("trailer") as HTMLAnchorElement;

function renderStep() {
  const qset = QUESTIONS[state.mode];
  const s = qset[state.step];
  questionEl.textContent = s.q;
  chipsEl.innerHTML = "";
  s.opts.forEach((opt) => {
    const b = document.createElement("button");
    b.className = "option";
    b.textContent = opt;
    b.onclick = () => {
      // single-choice
      state.answers[s.k] = opt;
      Array.from(chipsEl.children).forEach((c) => c.classList.remove("active"));
      b.classList.add("active");
    };
    chipsEl.appendChild(b);
  });
}

modeToggle.onclick = () => {
  state.mode = state.mode === "movie" ? "tv" : "movie";
  modeToggle.textContent = state.mode === "movie" ? "Movie" : "TV";
  state.step = 0;
  state.answers = {};
  renderStep();
};

nextBtn.onclick = async () => {
  const qset = QUESTIONS[state.mode];
  if (!state.answers[qset[state.step].k]) {
    alert("Pick an option to continue");
    return;
  }
  state.step++;
  if (state.step >= qset.length) {
    // ask backend (your proxy) for recommendation
    await requestRecommendation();
    state.step = 0;
  } else renderStep();
};

regenBtn.onclick = async () => {
  await requestRecommendation({ regenerate: true });
};

async function requestRecommendation(opts = { regenerate: false }) {
  const payload = {
    mode: state.mode,
    answers: state.answers,
    regenerate: opts.regenerate,
  };
  // call your worker / proxy endpoint (set to YOUR_WORKER_URL)
const WORKER =
  "https://watchpick-api.watchpick-api-tharindu.workers.dev/api/recommend";
  const res = await fetch(WORKER, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    alert("Failed to get recommendation");
    return;
  }
  const data = await res.json();
  showResult(data.result);
}

function showResult(r: any) {
  resultSec.classList.remove("hidden");
  titleEl.textContent = r.title;
  whyEl.textContent = r.why || "";
  posterEl.src = r.poster || "";
  trailerBtn.href = r.trailer || "#";
}

// initial render
renderStep();
