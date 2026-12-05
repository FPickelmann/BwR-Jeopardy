"use strict";

const app = document.querySelector("#app");
const roundLabel = document.querySelector("#round");
const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const colors = ["🔴 Rot", "🔵 Blau", "🟢 Grün", "🟡 Gelb", "🟣 Lila", "🟠 Orange", "⚪ Weiß", "🟤 Braun"];
const seasonal = [
  ["❄️ Schneeflocken", "⛄ Schneemänner", "🧣 Schals", "🏔️ Gipfel", "🧊 Eiskristalle", "🐧 Pinguine", "🛷 Schlitten", "🌨️ Schneewolken"],
  ["🌷 Tulpen", "🐝 Bienen", "🐦 Amseln", "🌱 Keimlinge", "🦋 Falter", "🐞 Marienkäfer", "🌼 Blüten", "🐇 Hasen"],
  ["☀️ Sonnen", "🍦 Eiskugeln", "🌊 Wellen", "🍒 Kirschen", "🐚 Muscheln", "🏖️ Strände", "🌻 Sonnenblumen", "🪁 Drachen"],
  ["🍁 Blätter", "🌰 Kastanien", "🦔 Igel", "🍄 Pilze", "🎃 Kürbisse", "🐿️ Eichhörnchen", "🍎 Äpfel", "🌧️ Wolken"],
  ["🎅 Wichtel", "❄️ Schneeflocken", "🦌 Rentiere", "⭐ Sterne", "🎄 Tannen", "🔔 Glocken", "🛷 Schlitten", "🕯️ Kerzen"]
];
const state = {
  people: [], nextId: 1, teams: [], count: 4, mode: "season", size: 3, notice: "", nameNotice: "",
  deck: [], used: new Set(), scores: [], turn: 0, round: 1, view: "setup", play: null
};
let interval;
let importBusy = false;
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[c]);
const disabled = (value) => value ? " disabled" : "";
const button = (label, action, cls = "", off = false) =>
  `<button type="button" class="${cls}" data-action="${action}"${disabled(off)}>${label}</button>`;
const option = (value, label, active, off = false) =>
  `<option value="${value}"${active ? " selected" : ""}${disabled(off)}>${escapeHtml(label)}</option>`;
const shuffle = (values) => {
  const shuffled = [...values];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

function teamNames() {
  const month = new Date().getMonth();
  const season = month === 11 ? 4 : month < 2 ? 0 : month < 5 ? 1 : month < 8 ? 2 : 3;
  const pool = state.mode === "color" ? shuffle(colors) : state.mode === "season" ? shuffle(seasonal[season]) : [...letters];
  return Array.from({ length: state.count }, (_, i) => state.mode === "custom" ? `Team ${i + 1}` : pool[i]);
}

function resetTeams() {
  state.teams = teamNames().map((name) => ({ name, captain: null }));
  state.people.forEach((person) => { if (person.team >= state.count) person.team = -1; });
}

function enrolled() {
  return state.people.filter((person) => !person.excluded);
}

function addNames(values) {
  const names = values.map((value) => String(value ?? "").normalize("NFC").trim().replace(/\s+/g, " "))
    .filter((name) => name && name.length <= 70 && !/^(?:vorname|vornamen|name|namen)$/i.test(name));
  const distinct = new Set(state.people.map((person) => person.name.toLocaleLowerCase("de")));
  let added = 0;
  for (const name of names) {
    const key = name.toLocaleLowerCase("de");
    if (distinct.has(key) || state.people.length >= 100) continue;
    state.people.push({ id: state.nextId++, name, team: -1, excluded: false });
    distinct.add(key);
    added++;
  }
  return added;
}

function clearCaptain(person) {
  if (state.teams[person.team]?.captain === person.id) state.teams[person.team].captain = null;
}

function renderPerson(person) {
  const teamOptions = option(-1, "Nicht zugeteilt", person.team === -1) +
    state.teams.map(({ name }, i) => option(i, name, person.team === i)).join("");
  const captain = state.teams[person.team]?.captain === person.id;
  return `<div class="person">
    <div class="row"><strong>${escapeHtml(person.name)}</strong>${captain ? '<span class="captain">★ Captain</span>' : ""}</div>
    ${person.excluded ? button("Wieder aufnehmen", `include:${person.id}`) :
    `<select data-person="${person.id}" aria-label="Team für ${escapeHtml(person.name)}">${teamOptions}</select>`}
    <div class="row">${person.excluded ? "" : button("Ausschließen", `exclude:${person.id}`, "quiet")}
    ${button("Entfernen", `remove:${person.id}`, "quiet")}</div>
  </div>`;
}

function renderSetup() {
  state.view = "setup";
  roundLabel.textContent = "";
  const available4 = quizEdition.categories.length >= 16;
  const teamOptions = [
    ["season", "Saisonale Namen"], ["color", "Farben"], ["letter", "Buchstaben"], ["custom", "Eigene Namen"]
  ].map(([value, name]) => option(value, name, state.mode === value)).join("");
  const boardOptions = option(2, "2 × 2 · Schnellrunde", state.size === 2) +
    option(3, "3 × 3 · 27 Fragen", state.size === 3) +
    option(4, available4 ? "4 × 4 · 48 Fragen" : "4 × 4 · benötigt 16 Kategorien", state.size === 4, !available4);
  const pool = (name, people) => people.length ? `<section class="panel"><h3>${name}</h3>${people.map(renderPerson).join("")}</section>` : "";
  app.innerHTML = `<section class="setup stack">
    <div><h1>Teams aufstellen</h1><p class="muted">${escapeHtml(quizEdition.title)}</p></div>
    <section class="panel stack">
      <div id="name-drop" class="name-drop">
        <p><strong>Namensdatei hierher ziehen</strong></p>
        <p class="muted">Excel (.xlsx), CSV oder TXT</p>
        <button type="button" class="primary" data-action="pick-names" aria-describedby="name-notice"${disabled(importBusy)}>Datei auswählen</button>
        <input type="file" id="import" accept=".xlsx,.csv,.txt" hidden>
      </div>
      <p id="name-notice" role="status">${escapeHtml(state.nameNotice)}</p>
      <form id="add-form" class="inline">
        <label>Namen eingeben oder einfügen<textarea name="names" rows="2" placeholder="Ein Vorname pro Zeile"></textarea></label>
        <button class="primary">Hinzufügen</button>
      </form>
    </section>
    <section class="panel stack">
      <div class="settings">
        <label>Teamanzahl<select id="team-count">${Array.from({ length: 7 }, (_, i) => option(i + 2, i + 2, state.count === i + 2)).join("")}</select></label>
        <label>Teamnamen<select id="name-mode">${teamOptions}</select></label>
        <label>Spielbrett<select id="board-size">${boardOptions}</select></label>
      </div>
      <div class="row">
        ${button("Zufällig zuteilen", "assign", "primary", enrolled().length < state.count)}
        ${button("Captains auslosen", "captains", "", state.teams.some((_, i) => !enrolled().some((p) => p.team === i)))}
        ${state.mode === "color" || state.mode === "season" ? button("Teamnamen neu losen", "rename", "quiet") : ""}
      </div>
      <p class="muted">Für die manuelle Zuteilung wähle bei jedem Namen ein Team aus.</p>
    </section>
    <div class="roster">
      ${pool("Noch nicht zugeteilt", enrolled().filter((person) => person.team < 0))}
      ${state.teams.map((team, i) => `<section class="panel">
        ${state.mode === "custom" ? `<label>Team ${i + 1}<input maxlength="32" data-team="${i}" value="${escapeHtml(team.name)}"></label>` : `<h3>${escapeHtml(team.name)}</h3>`}
        ${enrolled().filter((person) => person.team === i).map(renderPerson).join("") || '<p class="muted">Noch keine Mitglieder</p>'}
      </section>`).join("")}
      ${pool("Ausgeschlossen", state.people.filter((person) => person.excluded))}
    </div>
    <p id="notice" role="status">${escapeHtml(state.notice)}</p>
    <div>${button("Teams bestätigen und Spiel starten", "start-game", "primary")}</div>
  </section>`;
}

function startGame() {
  const names = state.teams.map(({ name }) => name.trim());
  if (names.some((name) => !name) || new Set(names.map((name) => name.toLocaleLowerCase("de"))).size !== names.length) {
    return showSetupNotice("Jedes Team braucht einen eigenen Namen.");
  }
  if (enrolled().some(({ team }) => team < 0)) return showSetupNotice("Teile alle mitspielenden Personen einem Team zu.");
  if (state.teams.some(({ captain }, team) => !enrolled().some((p) => p.team === team && p.id === captain))) {
    return showSetupNotice("Jedes Team braucht einen Captain. Klicke auf „Captains auslosen“.");
  }
  state.teams.forEach((team, i) => { team.name = names[i]; });
  state.deck = state.size === 2 ? quizEdition.quick.map((index) => quizEdition.categories[index]) : quizEdition.categories.slice(0, state.size ** 2);
  state.used = new Set();
  state.scores = state.teams.map(() => 0);
  state.turn = 0;
  state.round = 1;
  renderBoard();
}

function showSetupNotice(message) {
  state.notice = message;
  const notice = document.querySelector("#notice");
  notice.textContent = message;
  notice.scrollIntoView({ block: "nearest" });
}

function fullTeamName(index) {
  return escapeHtml(state.teams[index].name);
}

function captainName(index) {
  return escapeHtml(state.people.find((p) => p.id === state.teams[index].captain)?.name ?? "");
}

function isUsed(category, index) {
  return state.used.has(`${category}:${index}`);
}

function renderBoard() {
  state.view = "board";
  roundLabel.textContent = `Runde ${state.round}`;
  app.innerHTML = `<div class="board-layout">
    <section><div class="board-title"><h1>Team ${fullTeamName(state.turn)} ist dran</h1><p>Wählt eine Kategorie</p></div>
      <div class="board" style="--columns:${state.size}">
        ${state.deck.map(([name, icon, color, questions], i) => {
          const played = questions.every((_, j) => isUsed(i, j));
          return `<button class="category" style="--color:${color}" data-action="category:${i}"${disabled(played)}>
          <span class="symbol" aria-hidden="true">${icon}</span><span>${escapeHtml(name)}</span>${played ? '<small>Gespielt</small>' : ""}</button>`;
        }).join("")}
      </div>
    </section>
    <aside class="score panel"><h2>Spielstand</h2>
      ${state.teams.map((_, i) => `<div class="entry ${i === state.turn ? "active" : ""}">
        <div><strong>${fullTeamName(i)}</strong><div class="captain">★ ${captainName(i)}</div></div><strong>${state.scores[i]}</strong>
      </div>`).join("")}
      ${button("Spiel beenden und Spielstand anzeigen", "end-dialog", "quiet end")}
    </aside>
  </div><dialog id="dialog"></dialog>`;
}

function openCategory(i) {
  const [name, icon, color, questions] = state.deck[i];
  const dialog = document.querySelector("#dialog");
  dialog.innerHTML = `<h2>${icon} ${escapeHtml(name)}</h2><p>Wählt ein Punktefeld</p>
  <div class="points">${questions.map((_, j) => `<button type="button" style="--tone:color-mix(in srgb,${color},#111a38 ${28 - j * 12}%)"
    data-action="question:${i}:${j}"${disabled(isUsed(i,j))}>${(j + 1) * 100}</button>`).join("")}</div>
  ${button("Zurück zum Spielbrett", "close-dialog", "quiet")}`;
  dialog.showModal();
}

function booking(rows) {
  return `<span class="booking">${rows.map(([debit, amount, credit, total]) =>
    `<span>${debit}</span><span class="amount">${amount}</span><span class="an">${credit ? "an" : ""}</span><span>${credit ?? ""}</span><span class="amount">${total ?? ""}</span>`).join("")}</span>`;
}

function table(title, cols, rows) {
  return `<strong>${title}</strong><table><thead><tr>${cols.map((cell) => `<th scope="col">${cell}</th>`).join("")}</tr></thead>
  <tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}

function mediaContent(type, reveal = false) {
  switch (type) {
    case "org": return '<div class="diagram" aria-label="Unternehmensleitung über Einkauf und Produktion. Dem Einkauf ist der Bestellservice zugeordnet, der Produktion die Werkstatt."><strong>Unternehmensleitung</strong><span aria-hidden="true">↙　　　　　　　↘</span><div class="row"><strong>Einkauf</strong><strong>Produktion</strong></div><span aria-hidden="true">↓　　　　　　　↓</span><div class="row"><strong>Bestellservice</strong><strong>Werkstatt</strong></div></div>';
    case "multi": return '<div class="diagram"><div class="row"><strong>Einkauf</strong><strong>Produktionsleitung</strong></div><span aria-hidden="true">↘　　　　↙</span><strong>Mitarbeiterin</strong></div>';
    case "cases": return '<div class="case-grid"><p><strong>Fall 1</strong><br>Leitung und Team vereinbaren ein messbares Ziel. Das Team wählt den Weg dorthin.</p><p><strong>Fall 2</strong><br>Das Team arbeitet selbstständig. Die Leitung greift nur bei größeren Abweichungen ein.</p></div>';
    case "private": return `<table class="account" aria-label="Privatkonto 3001 P"><caption><strong>3001 P</strong></caption>
      <thead><tr><th scope="col">Soll</th><th scope="col">Haben</th></tr></thead>
      <tbody><tr><td>BK · 7.000,00 €</td><td>KA · 2.000,00 €</td></tr>
      <tr><td>&nbsp;</td><td>${reveal ? "EK · 5.000,00 €" : "&nbsp;"}</td></tr>
      <tr class="sum"><td>${reveal ? "7.000,00 €" : "&nbsp;"}</td><td>${reveal ? "7.000,00 €" : "&nbsp;"}</td></tr></tbody></table>`;
    case "desks": return table("Eingangsrechnung · Büromöbel", ["Position", "Betrag"], [["3 Büroschreibtische · netto", "3.060,00 €"], ["19 % USt", "581,40 €"], ["Rechnungsbetrag", "3.641,40 €"]]);
    case "tax": return table("Bescheid · 3,5 % Grunderwerbsteuer", ["Kaufpreisanteil", "Betrag"], [["Grundstück", "200.000,00 €"], ["Betriebsgebäude", "300.000,00 €"]]);
    case "devices": return table("Eingangsrechnung · Computerladen", ["Artikel", "Stück", "Netto je Stück"], [["Tablet", "3", "650,00 €"], ["Laptop", "2", "1.100,00 €"]]);
    case "asset": return table("Anlagenkarte · Maschine", ["Stichtag", "Abschreibung", "Restbuchwert"], [["31.12.2024", "6.000,00 €", "?"], ["31.12.2025", "6.000,00 €", "24.000,00 €"]]);
    case "months": return "<p><strong>September → Oktober → November → Dezember</strong></p>";
    default: return "";
  }
}

function openQuestion(category, index) {
  if (isUsed(category, index)) return;
  document.querySelector("#dialog").close();
  state.play = { category, index, team: state.turn, extra: false, excluded: -1,
    selected: -1, phase: "ready", seconds: 30, message: "", explanation: false };
  renderQuestion();
}

function questionData() {
  const { category, index } = state.play;
  return state.deck[category][3][index];
}

function renderQuestion() {
  state.view = "question";
  const play = state.play;
  const [name, icon, color] = state.deck[play.category];
  const [prompt, options, correct, reason, visual, solution, extraVisual] = questionData();
  const finished = play.phase === "done";
  const bookingOptions = Array.isArray(options[0]);
  const answerList = options.map((answer, i) => {
    const excluded = i === play.excluded;
    const used = play.phase !== "running" || excluded;
    const marks = [i === play.selected ? "selected" : "", excluded ? "excluded" : "",
      finished && i === correct ? "correct" : "",
      (finished || play.phase === "offer") && i === play.selected && i !== correct ? "wrong" : ""];
    const label = finished && i === correct ? "Richtig" : excluded ? "Ausgeschlossen" : "";
    return `<button data-action="answer:${i}" type="button" class="answer ${marks.join(" ")}"
      aria-pressed="${i === play.selected}"${disabled(used)}>
      <span class="letter">${letters[i]}</span>${bookingOptions ? booking(answer) : `<span>${escapeHtml(answer)}</span>`}
      ${label ? `<small>${label}</small>` : ""}</button>`;
  }).join("");
  const controls = play.phase === "offer" ?
    `${button("An nächstes Team weitergeben", "pass", "primary")} ${button("Frage fallen lassen", "drop", "quiet")}` :
    finished ? `${button(play.explanation ? "Begründung ausblenden" : "Begründung anzeigen", "explain", "primary")} ${button("Zurück zum Spielbrett", "next", "quiet")}` : "";
  const help = play.explanation ? `<section class="panel explanation"><h2>Begründung</h2><p>${escapeHtml(reason)}</p>
    ${solution ? booking(solution) : ""}${extraVisual ? mediaContent(extraVisual) : ""}</section>` : "";
  app.innerHTML = `<section>
    <div class="question-bar"><strong>${icon} ${escapeHtml(name)}</strong><span class="point-tag">${(play.index + 1) * 100} Punkte</span>
      <strong class="turn gold">${play.extra ? "Zusatzversuch · " : ""}Team ${fullTeamName(play.team)} · <span class="captain">★ ${captainName(play.team)}</span></strong></div>
    <div class="question-grid"><div>
      <h1 class="question-title" style="--color:${color}">${escapeHtml(prompt)}</h1>
      ${visual ? `<div class="panel media">${mediaContent(visual, play.explanation)}</div>` : ""}
      <div class="answers ${bookingOptions ? "booking-options" : ""}">${answerList}</div>
      <p class="result" role="status">${escapeHtml(play.message)}</p>
      ${controls ? `<div class="actions">${controls}</div>` : ""}${help}
    </div><aside class="panel timer-panel">
      <div class="timer" style="--progress:${play.seconds / 30 * 100}%"><span class="timer-inner"><strong class="seconds">${play.seconds}</strong><span>Sekunden</span></span></div>
      ${play.phase === "ready" ? button("Start", "start-clock", "primary") : ""}
      ${button("Antwort bestätigen", "confirm", "primary", play.phase !== "running" || play.selected < 0)}
    </aside></div>
  </section>`;
}

function stopTimer() {
  clearInterval(interval);
  interval = undefined;
}

function clockTick() {
  const play = state.play;
  play.seconds = Math.max(0, Math.ceil((play.deadline - Date.now()) / 1000));
  const timer = document.querySelector(".timer");
  timer.style.setProperty("--progress", `${play.seconds / 30 * 100}%`);
  timer.querySelector(".seconds").textContent = play.seconds;
  if (play.seconds) return;
  stopTimer();
  play.selected = -1;
  if (play.extra) {
    finishQuestion("Zeit abgelaufen · 0 Punkte");
    return;
  }
  play.phase = "offer";
  play.message = "Zeit abgelaufen · keine Antwort bestätigt";
  renderQuestion();
}

function startClock() {
  const play = state.play;
  if (play.phase !== "ready") return;
  play.phase = "running";
  play.deadline = Date.now() + 30000;
  play.message = "";
  renderQuestion();
  interval = setInterval(clockTick, 100);
}

function finishQuestion(message) {
  const play = state.play;
  state.used.add(`${play.category}:${play.index}`);
  play.phase = "done";
  play.message = message;
  renderQuestion();
}

function confirmAnswer() {
  const play = state.play;
  if (play.phase !== "running" || play.selected < 0) return;
  if (Date.now() >= play.deadline) return clockTick();
  stopTimer();
  play.phase = "checking";
  play.message = "Antwort eingeloggt …";
  renderQuestion();
  setTimeout(() => {
    const [, options, correct] = questionData();
    if (play.selected === correct) {
      const points = (play.index + 1) * 100;
      state.scores[play.team] += points;
      finishQuestion(`✓ Richtig · +${points} Punkte`);
    } else if (!play.extra && options.length >= 4) {
      play.phase = "offer";
      play.message = "✕ Falsch · 0 Punkte";
      renderQuestion();
    } else {
      finishQuestion("✕ Falsch · 0 Punkte");
    }
  }, 2000);
}

function passQuestion() {
  const play = state.play;
  if (play.phase !== "offer" || play.extra) return;
  play.excluded = play.selected;
  play.selected = -1;
  play.extra = true;
  play.team = (state.turn + 1) % state.teams.length;
  play.phase = "ready";
  play.seconds = 30;
  play.message = `Zusatzversuch für Team ${state.teams[play.team].name}`;
  renderQuestion();
}

function advanceBoard() {
  if (state.play.phase !== "done") return;
  state.play = null;
  if (state.used.size === state.deck.length * 3) return finishGame();
  state.turn = (state.turn + 1) % state.teams.length;
  if (state.turn) return renderBoard();
  state.view = "interim";
  app.innerHTML = `<section class="final panel"><h1>Zwischenstand</h1><p>Runde ${state.round} ist beendet.</p>
    <div class="rank-list">${rankings().map(rankRow).join("")}</div>${button("Weiter", "continue", "primary")}</section>`;
  setTimeout(() => { if (state.view === "interim") nextRound(); }, 4200);
}

function nextRound() {
  state.round++;
  renderBoard();
}

function rankings() {
  const ordered = state.scores.map((points, index) => ({ points, index })).sort((a, b) => b.points - a.points);
  const groups = [];
  ordered.forEach(({ points, index }, i) => {
    const last = groups.at(-1);
    if (last?.points === points) last.teams.push(fullTeamName(index));
    else groups.push({ place: i + 1, points, teams: [fullTeamName(index)] });
  });
  return groups;
}

function rankRow(group) {
  return `<div class="rank-row"><strong>Platz ${group.place} · ${group.teams.join(" und ")}</strong><span>${group.points} Punkte</span></div>`;
}

function confetti() {
  const colors = ["#ffda69", "#fa4da5", "#6ddb65", "#31baff", "#b58dff"];
  return `<div class="confetti" aria-hidden="true">${Array.from({ length: 60 }, (_, i) =>
    `<i style="left:${Math.random() * 100}%;background:${colors[i % colors.length]};--time:${2.5 + Math.random() * 2}s;
      --delay:${Math.random()}s;--drift:${Math.random() * 190 - 95}px"></i>`).join("")}</div>`;
}

function finishGame() {
  stopTimer();
  state.view = "final";
  roundLabel.textContent = "";
  const remaining = rankings();
  const shown = [];
  app.innerHTML = '<section class="final panel"><h1>Endstand</h1><div id="reveals" class="rank-list"></div><div id="feature" class="rank-feature"></div><div id="new"></div></section>';
  const feature = document.querySelector("#feature");
  const reveal = () => {
    const group = remaining.pop();
    feature.className = "rank-feature enter";
    feature.innerHTML = `<h2>${group.place === 1 ? "🏆 " : ""}Platz ${group.place}</h2>
      <h1>${group.teams.join(" und ")}</h1><div class="rank-points">${group.points} Punkte</div>`;
    if (group.place === 1) {
      feature.insertAdjacentHTML("beforeend", "<p>Herzlichen Glückwunsch!</p>");
      document.querySelector("#new").innerHTML = `<div class="actions">${button("Neue Partie", "reset", "primary")}</div>`;
      app.insertAdjacentHTML("beforeend", confetti());
      return;
    }
    setTimeout(() => { feature.className = "rank-feature leave"; }, 1200);
    setTimeout(() => {
      shown.unshift(group);
      document.querySelector("#reveals").innerHTML = shown.map(rankRow).join("");
      reveal();
    }, 1500);
  };
  reveal();
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("button[data-action]");
  if (!target || target.disabled) return;
  const [action, first, second] = target.dataset.action.split(":");
  const index = Number(first);
  const play = state.play;
  switch (action) {
    case "pick-names":
      document.querySelector("#import").click();
      return;
    case "assign":
      shuffle(enrolled()).forEach((person, i) => { person.team = i % state.count; });
      state.teams.forEach((team) => { team.captain = null; });
      state.notice = "Teams wurden möglichst gleichmäßig zusammengestellt.";
      return renderSetup();
    case "rename":
      teamNames().forEach((name, i) => { state.teams[i].name = name; });
      return renderSetup();
    case "captains":
      state.teams.forEach((team, i) => { team.captain = shuffle(enrolled().filter((person) => person.team === i))[0]?.id ?? null; });
      state.notice = "Captains wurden ausgelost.";
      return renderSetup();
    case "exclude":
    case "include":
    case "remove": {
      const person = state.people.find(({ id }) => id === index);
      clearCaptain(person);
      if (action === "remove") state.people = state.people.filter(({ id }) => id !== index);
      else {
        person.excluded = action === "exclude";
        person.team = -1;
      }
      return renderSetup();
    }
    case "start-game": return startGame();
    case "category": return openCategory(index);
    case "close-dialog": return document.querySelector("#dialog").close();
    case "question": return openQuestion(index, Number(second));
    case "start-clock": return startClock();
    case "answer":
      if (play.phase !== "running" || index === play.excluded) return;
      if (Date.now() >= play.deadline) return clockTick();
      play.selected = index;
      renderQuestion();
      return document.querySelector(`[data-action="answer:${index}"]`).focus();
    case "confirm": return confirmAnswer();
    case "pass": return passQuestion();
    case "drop": return finishQuestion("Frage beendet · 0 Punkte");
    case "explain":
      play.explanation = !play.explanation;
      return renderQuestion();
    case "next": return advanceBoard();
    case "continue": return nextRound();
    case "end-dialog": {
      const dialog = document.querySelector("#dialog");
      dialog.innerHTML = `<h2>Spiel beenden?</h2><p>Die Platzierungen werden mit dem aktuellen Spielstand aufgelöst.</p>
      <div class="actions">${button("Endstand zeigen", "finish", "primary")} ${button("Weiterspielen", "close-dialog", "quiet")}</div>`;
      return dialog.showModal();
    }
    case "finish": return finishGame();
    case "reset":
      state.notice = "";
      state.play = null;
      return renderSetup();
    default: return;
  }
});

document.addEventListener("input", (event) => {
  if (event.target.dataset.team !== undefined) state.teams[Number(event.target.dataset.team)].name = event.target.value;
});

document.addEventListener("change", (event) => {
  const target = event.target;
  if (target.id === "team-count" || target.id === "name-mode") {
    if (target.id === "team-count") state.count = Number(target.value);
    else state.mode = target.value;
    resetTeams();
    return renderSetup();
  }
  if (target.id === "board-size") {
    state.size = Number(target.value);
    return;
  }
  if (target.id === "import") {
    const file = target.files[0];
    target.value = "";
    return importNames(file);
  }
  if (target.dataset.team !== undefined) {
    document.querySelectorAll("select[data-person]").forEach((select) => {
      select.options[Number(target.dataset.team) + 1].textContent = target.value;
    });
  }
  if (target.dataset.person !== undefined) {
    const person = state.people.find(({ id }) => id === Number(target.dataset.person));
    clearCaptain(person);
    person.team = Number(target.value);
    renderSetup();
  }
});

document.addEventListener("submit", (event) => {
  if (event.target.id !== "add-form") return;
  event.preventDefault();
  const added = addNames(event.target.elements.names.value.split(/[\r\n;,]+/));
  state.nameNotice = added ? `${added} Namen hinzugefügt. ${enrolled().length} spielen mit.` : "Keine neuen Namen gefunden.";
  renderSetup();
});

function parseDelimited(text, separator) {
  const rows = [];
  let row = [], cell = "", quoted = false;
  const endRow = () => { rows.push([...row, cell]); row = []; cell = ""; };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"' && quoted && text[i + 1] === '"') { cell += '"'; i++; }
    else if (c === '"' && (quoted || cell === "")) quoted = !quoted;
    else if (!quoted && c === separator) { row.push(cell); cell = ""; }
    else if (!quoted && (c === "\n" || c === "\r")) {
      endRow();
      if (c === "\r" && text[i + 1] === "\n") i++;
    } else cell += c;
  }
  if (row.length || cell) endRow();
  return rows;
}

const firstHeaders = new Set(["vorname", "vornamen", "firstname", "givenname"]);
const lastHeaders = new Set(["nachname", "familienname", "lastname", "surname"]);
const fullHeaders = new Set(["name", "namen", "vollständigername", "vollername", "fullname", "schülername", "schülernamen", "schüler", "schülerin", "vorundnachname", "vornamenachname", "vornameundnachname"]);
function namesFromRows(rows) {
  const populated = rows.filter((row) => row.some((v) => v?.trim()));
  const fields = populated.slice(0, 8).map((row) => row.map((v) =>
    (v || "").toLocaleLowerCase("de").replace(/[^\p{L}]/gu, "")
  ));
  const headerIndex = fields.findIndex((row) => row.some((v) => firstHeaders.has(v) || lastHeaders.has(v) || fullHeaders.has(v)));
  if (headerIndex >= 0) {
    const head = fields[headerIndex];
    const first = head.findIndex((v) => firstHeaders.has(v));
    const last = head.findIndex((v) => lastHeaders.has(v));
    const full = head.findIndex((v) => fullHeaders.has(v));
    return populated.slice(headerIndex + 1).map((row) => {
      if (first >= 0) return [row[first], row[last >= 0 ? last : full]].filter(Boolean).join(" ");
      return row[full >= 0 ? full : last] || "";
    });
  }
  return populated.map((row) => {
    const cells = row.filter((v) => v?.trim());
    const looksLikeName = (v) => /\p{L}/u.test(v) && !/[\d@]/.test(v);
    if (cells.length === 2 && cells.every(looksLikeName)) return cells.join(" ");
    return cells.find(looksLikeName) || "";
  });
}

async function textRows(file, extension) {
  const bytes = await file.arrayBuffer();
  const utf16 = new Uint8Array(bytes, 0, Math.min(bytes.byteLength, 2));
  const encoding = utf16[0] === 255 && utf16[1] === 254 ? "utf-16le" :
    utf16[0] === 254 && utf16[1] === 255 ? "utf-16be" : "utf-8";
  let text;
  try { text = new TextDecoder(encoding, {fatal:true}).decode(bytes); }
  catch { text = new TextDecoder("windows-1252").decode(bytes); }
  const choices = extension === "csv" ? [";", "\t", ","] : ["\t", ";"];
  const candidates = choices.map((separator) => parseDelimited(text, separator));
  return candidates.reduce((best, rows) => rows.filter((row) => row.length > 1).length >
    best.filter((row) => row.length > 1).length ? rows : best);
}

function zipText(zip, path) {
  const entry = zip.file(path);
  if (!entry) return Promise.resolve(null);
  return new Promise((resolve, reject) => {
    const stream = entry.internalStream("string");
    let xml = "", tooLarge = false;
    stream.on("data", (part) => {
      xml += part;
      if (xml.length > 5000000) {
        tooLarge = true;
        stream.pause();
        reject(new Error("Die Excel-Tabelle ist zu groß."));
      }
    });
    stream.on("error", reject);
    stream.on("end", () => { if (!tooLarge) resolve(xml); });
    stream.resume();
  });
}

let zipLoad;
function loadZip() {
  if (globalThis.JSZip) return Promise.resolve();
  zipLoad ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://fpickelmann.github.io/BwR-Abfragen/jszip-3.10.1.min.js";
    script.onload = resolve;
    script.onerror = () => {
      script.remove();
      zipLoad = null;
      reject(new Error("Die Excel-Unterstützung konnte nicht geladen werden."));
    };
    document.head.append(script);
  });
  return zipLoad;
}

async function excelRows(file) {
  await loadZip();
  if (typeof JSZip === "undefined") throw new Error("Der Excel-Import ist gerade nicht verfügbar. Verwende CSV oder TXT.");
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const parser = new DOMParser();
  const read = async (path) => {
    const xml = await zipText(zip, path);
    if (!xml) return null;
    const doc = parser.parseFromString(xml, "application/xml");
    if (doc.querySelector("parsererror")) throw new Error("Die Excel-Datei konnte nicht gelesen werden.");
    return doc;
  };
  const elements = (node, tag) => Array.from(node?.getElementsByTagNameNS("*", tag) || []);
  const string = (node) => elements(node, "t").map((t) => t.textContent).join("");
  const [workbook, relations, strings] = await Promise.all(
    ["xl/workbook.xml", "xl/_rels/workbook.xml.rels", "xl/sharedStrings.xml"].map(read)
  );
  const sheet = elements(workbook, "sheet").find((item) => !["hidden", "veryHidden"].includes(item.getAttribute("state")));
  const relId = sheet?.getAttribute("r:id") || sheet?.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id");
  const rel = elements(relations, "Relationship").find((item) => item.getAttribute("Id") === relId);
  const target = rel?.getAttribute("Target");
  const path = target ? (target.startsWith("/") ? target.slice(1) : "xl/" + target) : "xl/worksheets/sheet1.xml";
  const worksheet = await read(path);
  if (!worksheet) throw new Error("In der Excel-Datei wurde kein Tabellenblatt gefunden.");
  const shared = elements(strings, "si").map(string);
  return elements(worksheet, "row").map((row) => {
    const cells = [];
    for (const cell of elements(row, "c")) {
      const column = cell.getAttribute("r")?.match(/^[A-Z]+/)?.[0];
      const index = column ? [...column].reduce((n, char) => n * 26 + char.charCodeAt(0) - 64, 0) - 1 : cells.length;
      const type = cell.getAttribute("t");
      const value = elements(cell, "v")[0]?.textContent || "";
      cells[index] = type === "s" ? (shared[Number(value)] || "") : type === "inlineStr" ? string(cell) : value;
    }
    return cells;
  });
}

function showNameNotice(message) {
  state.nameNotice = message;
  const notice = document.querySelector("#name-notice");
  if (notice) notice.textContent = message;
}

async function importNames(file) {
  if (!file || importBusy) return;
  const extension = file.name.trim().toLowerCase().split(".").pop();
  if (!["xlsx", "csv", "txt"].includes(extension)) {
    return showNameNotice("Bitte wähle eine .xlsx-, .csv- oder .txt-Datei.");
  }
  if (file.size > 4000000) return showNameNotice("Wähle eine Namensliste mit höchstens 4 MB.");

  importBusy = true;
  document.querySelector('[data-action="pick-names"]').disabled = true;
  showNameNotice("Die Namensliste wird eingelesen …");
  try {
    const rows = await (extension === "xlsx" ? excelRows(file) : textRows(file, extension));
    if (state.view !== "setup") return;
    const names = namesFromRows(rows);
    const added = addNames(names);
    showNameNotice(added ? `${added} Namen importiert. ${enrolled().length} spielen mit.` :
      names.some(Boolean) ? "Keine neuen Namen gefunden. Prüfe, ob sie bereits in der Liste stehen." :
      "In der Datei wurden keine Namen gefunden.");
  } catch (error) {
    if (state.view === "setup") {
      showNameNotice(error instanceof Error && /^(Die Excel-|In der Excel-|Der Excel-)/.test(error.message) ?
        error.message : "Die Datei konnte nicht gelesen werden. Prüfe das Dateiformat.");
    }
  } finally {
    importBusy = false;
    if (state.view === "setup") {
      renderSetup();
      document.querySelector('[data-action="pick-names"]').focus({ preventScroll: true });
    }
  }
}

app.addEventListener("dragover", (event) => {
  const drop = event.target.closest("#name-drop");
  if (!drop) return;
  event.preventDefault();
  drop.classList.add("name-drop-over");
});

app.addEventListener("dragleave", (event) => {
  const drop = event.target.closest("#name-drop");
  if (drop && !drop.contains(event.relatedTarget)) drop.classList.remove("name-drop-over");
});

app.addEventListener("drop", (event) => {
  const drop = event.target.closest("#name-drop");
  if (!drop) return;
  event.preventDefault();
  drop.classList.remove("name-drop-over");
  importNames(event.dataTransfer.files[0]);
});

resetTeams();
renderSetup();
