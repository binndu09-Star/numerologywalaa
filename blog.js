/* Numerologywalaa blog: reading progress + in-article tools.
   Everything runs in the reader's browser; nothing is stored or sent. */
(() => {
  /* ── Reading progress bar ───────────────────────────────────────────── */
  const barra = document.querySelector(".leitura-barra span");
  const artigo = document.querySelector(".artigo-painel");
  if (barra && artigo) {
    const atualizar = () => {
      const r = artigo.getBoundingClientRect();
      const total = r.height - innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
      barra.style.transform = `scaleX(${p})`;
    };
    addEventListener("scroll", () => requestAnimationFrame(atualizar), { passive: true });
    addEventListener("resize", atualizar);
    atualizar();
  }

  const somaDigitos = (n) => String(n).split("").reduce((a, d) => a + Number(d), 0);
  const reduzir = (n) => { while (n > 9) n = somaDigitos(n); return n; };
  const lerData = (input, status) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.value || "");
    const campo = input.closest(".campo");
    const falha = (t) => { campo.classList.add("erro"); status.textContent = t; status.className = "form-status calc-status falha"; return null; };
    if (!m) return falha("Please enter your full date of birth.");
    const [, a, mes, d] = m;
    if (Number(a) < 1900 || new Date(Number(a), Number(mes) - 1, Number(d)) > new Date()) return falha("Please check the date of birth.");
    campo.classList.remove("erro"); status.textContent = ""; status.className = "form-status calc-status";
    return { a, mes, d };
  };
  const hoje = new Date();
  const maxData = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`;
  document.querySelectorAll('.ferramenta input[type="date"]').forEach((i) => (i.max = maxData));

  /* ── Tool: Lo Shu grid builder ──────────────────────────────────────── */
  const ls = document.querySelector('[data-tool="loshu"]');
  if (ls) {
    const form = ls.querySelector("form"), input = ls.querySelector("input"), status = ls.querySelector(".calc-status");
    const celulas = [...ls.querySelectorAll(".ls-grade span")];
    const resumo = ls.querySelector(".ls-resumo");
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const dt = lerData(input, status); if (!dt) return;
      const digitos = (dt.d + dt.mes + dt.a).split("").map(Number).filter((n) => n > 0);
      const cont = {}; digitos.forEach((n) => (cont[n] = (cont[n] || 0) + 1));
      celulas.forEach((c) => {
        const n = Number(c.dataset.n), k = cont[n] || 0;
        c.textContent = k ? String(n).repeat(k) : n;
        c.classList.toggle("vazio", !k);
        c.classList.toggle("forte", k >= 2);
      });
      const presentes = Object.keys(cont).map(Number).sort((x, y) => x - y);
      const faltam = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => !cont[n]);
      const fortes = presentes.filter((n) => cont[n] >= 2).map((n) => `${n} (×${cont[n]})`);
      resumo.innerHTML = "";
      const linha = (rot, val) => { const p = document.createElement("p"); const b = document.createElement("b"); b.textContent = rot; p.append(b, " " + val); resumo.append(p); };
      linha("In your grid:", presentes.join(", "));
      linha("Empty squares:", faltam.length ? faltam.join(", ") : "none");
      if (fortes.length) linha("Repeated:", fortes.join(", "));
      ls.classList.add("usado");
    });
  }

  /* ── Tool: Chaldean letter tiles ────────────────────────────────────── */
  const CALDEU = { A:1,I:1,J:1,Q:1,Y:1, B:2,K:2,R:2, C:3,G:3,L:3,S:3, D:4,M:4,T:4, E:5,H:5,N:5,X:5, U:6,V:6,W:6, O:7,Z:7, F:8,P:8 };
  const PITAG = (c) => ((c.charCodeAt(0) - 65) % 9) + 1;
  const ch = document.querySelector('[data-tool="chaldean"]');
  if (ch) {
    const form = ch.querySelector("form"), input = ch.querySelector("input"), status = ch.querySelector(".calc-status");
    const wrap = ch.querySelector(".letras"), out = ch.querySelector(".ch-resultado");
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const txt = (input.value || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
      const validas = [...txt].filter((c) => CALDEU[c]);
      const campo = input.closest(".campo");
      if (validas.length < 2) { campo.classList.add("erro"); status.textContent = "Please type a name using English letters."; status.className = "form-status calc-status falha"; return; }
      campo.classList.remove("erro"); status.textContent = ""; status.className = "form-status calc-status";
      wrap.textContent = "";
      for (const palavra of txt.split(/\s+/).filter(Boolean)) {
        const fila = document.createElement("div"); fila.className = "letras-palavra";
        for (const c of palavra) {
          if (!CALDEU[c]) continue;
          const t = document.createElement("span"); t.className = "letra";
          const l = document.createElement("b"); l.textContent = c;
          const v = document.createElement("small"); v.textContent = CALDEU[c];
          t.append(l, v); fila.append(t);
        }
        if (fila.childElementCount) wrap.append(fila);
      }
      const tc = validas.reduce((a, c) => a + CALDEU[c], 0);
      const tp = validas.reduce((a, c) => a + PITAG(c), 0);
      out.innerHTML = "";
      const linha = (rot, val) => { const p = document.createElement("p"); const b = document.createElement("b"); b.textContent = rot; p.append(b, " " + val); out.append(p); };
      linha("Chaldean:", tc > 9 ? `${tc}, which reduces to ${reduzir(tc)}` : String(tc));
      linha("Pythagorean, for comparison:", tp > 9 ? `${tp}, which reduces to ${reduzir(tp)}` : String(tp));
      ch.classList.add("usado");
    });
  }

  /* ── Tool: nine-year cycle wheel ────────────────────────────────────── */
  const ro = document.querySelector('[data-tool="ciclo"]');
  if (ro) {
    const svg = ro.querySelector(".roda svg");
    const NS = "http://www.w3.org/2000/svg";
    const nos = [];
    for (let n = 1; n <= 9; n++) {
      const ang = (-90 + (n - 1) * 40) * Math.PI / 180;
      const g = document.createElementNS(NS, "g"); g.setAttribute("class", "roda-no");
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", 150 + 112 * Math.cos(ang)); c.setAttribute("cy", 150 + 112 * Math.sin(ang)); c.setAttribute("r", 22);
      const t = document.createElementNS(NS, "text");
      t.setAttribute("x", 150 + 112 * Math.cos(ang)); t.setAttribute("y", 150 + 112 * Math.sin(ang) + 8); t.setAttribute("text-anchor", "middle");
      t.textContent = n;
      g.append(c, t); svg.append(g); nos.push(g);
    }
    const centro = ro.querySelector(".roda-centro");
    const form = ro.querySelector("form"), input = ro.querySelector("input"), status = ro.querySelector(".calc-status");
    const out = ro.querySelector(".ciclo-resultado");
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const dt = lerData(input, status); if (!dt) return;
      const ano = new Date().getFullYear();
      const py = (y) => reduzir(somaDigitos(dt.d) + somaDigitos(dt.mes) + somaDigitos(y));
      const agora = py(ano), prox = py(ano + 1);
      nos.forEach((g, i) => { g.classList.toggle("ativo", i + 1 === agora); g.classList.toggle("proximo", i + 1 === prox); });
      centro.innerHTML = "";
      const big = document.createElement("strong"); big.textContent = agora;
      const small = document.createElement("span"); small.textContent = `in ${ano}`;
      centro.append(big, small);
      out.innerHTML = "";
      const p = document.createElement("p");
      p.textContent = `${ano} is your Personal Year ${agora}. On 1 January ${ano + 1} you move into Personal Year ${prox}.`;
      out.append(p);
      ro.classList.add("usado");
    });
  }
})();
