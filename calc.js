/* Numerologywalaa free calculator.
   Runs entirely in the browser. The date of birth is never stored or sent.

   Method (agreed with Tusharr — edit here if it changes):
   - Birth Number:   day of birth, digits added until a single digit (28 -> 2+8=10 -> 1).
   - Life Path:      every digit of the full date (DD MM YYYY) added, then reduced;
                     11, 22 and 33 are kept as master numbers.
   - Personal Year:  day + month + CURRENT calendar year (taken from the visitor's clock,
                     so it becomes 2027 automatically next year), reduced to 1–9.
*/
(() => {
  const S = window.SITE || {};
  const form = document.getElementById("calc-form");
  const caixa = document.getElementById("resultados");
  if (!form || !caixa) return;

  const somaDigitos = (n) => String(n).split("").reduce((a, d) => a + Number(d), 0);
  const reduzir = (n, mestres) => {
    while (n > 9 && !(mestres && (n === 11 || n === 22 || n === 33))) n = somaDigitos(n);
    return n;
  };

  const anoAtual = () => new Date().getFullYear();

  /* Short notes in Tusharr's voice. Please review before launch. */
  const T = {
    nascimento: {
      1: "A 1 Birth Number usually belongs to someone who starts things themselves rather than waiting to be asked. In a reading I look at where that independence helps you and where it leaves you carrying too much alone.",
      2: "A 2 Birth Number points to someone who reads a room quickly and works best alongside others. We would talk about how you balance looking after people with saying what you need.",
      3: "A 3 Birth Number often shows up as a person who expresses themselves easily, in words, humour or something they make. I like to ask where that expression has the most room in your life right now.",
      4: "A 4 Birth Number tends to mean steadiness: you like a plan and you finish what you begin. In a reading we look at where that structure supports you and where it could loosen a little.",
      5: "A 5 Birth Number belongs to someone who needs movement and variety, and who learns by trying things. We would look at how you keep that freedom while still building something lasting.",
      6: "A 6 Birth Number is the number of the person others lean on, at home and at work. I usually ask who looks after you, because 6s often forget to ask for it.",
      7: "A 7 Birth Number points to a thoughtful, questioning mind that wants to understand why. In a reading we talk about trusting your own conclusions once you have done the thinking.",
      8: "An 8 Birth Number often comes with ambition and a practical sense of money and responsibility. We would look at what you are building and what success actually means to you.",
      9: "A 9 Birth Number belongs to someone with a wide heart who feels other people's situations strongly. We would talk about giving generously without giving yourself away.",
    },
    vida: {
      1: "Life Path 1 is about learning to lead your own way: making decisions, standing by them, and growing confident in your own direction.",
      2: "Life Path 2 is about partnership and patience. Many of your lessons come through cooperation, close relationships and timing.",
      3: "Life Path 3 is about expression. Your path tends to open up when you share what you think, create and say out loud.",
      4: "Life Path 4 is about building on firm ground: steady work, reliable habits and results that come from showing up.",
      5: "Life Path 5 is about change and experience. Travel, new people and new situations are often where you learn the most.",
      6: "Life Path 6 is about care and responsibility, for family, community and the people who count on you, and learning where your limits are.",
      7: "Life Path 7 is about inner study and trust. Your path asks you to look beneath the surface and give weight to your own insight.",
      8: "Life Path 8 is about effort and its rewards: work, money and authority, and learning to handle them with balance.",
      9: "Life Path 9 is about completion and generosity. You are often the one who helps others finish a chapter, and you learn by letting go.",
      11: "Life Path 11 is a master number. It carries the 2's sensitivity with a stronger pull towards intuition and inspiring others. In a reading I look at both sides.",
      22: "Life Path 22 is a master number. It carries the 4's practicality with the drive to build something larger than yourself. In a reading I look at both sides.",
      33: "Life Path 33 is a master number. It carries the 6's care with a calling to teach and support many people. In a reading I look at both sides.",
    },
    ano: {
      1: "a Personal Year 1 is a year of beginnings. It is a good time to start the thing you have been putting off.",
      2: "a Personal Year 2 asks for patience. Relationships and cooperation matter more than speed this year.",
      3: "a Personal Year 3 favours expression and connection. Say yes to conversations, ideas and people.",
      4: "a Personal Year 4 is for groundwork. Steady effort now sets up the years that follow.",
      5: "a Personal Year 5 brings change and movement. Leave room for the unexpected.",
      6: "a Personal Year 6 centres on home, family and responsibility, and on the people who rely on you.",
      7: "a Personal Year 7 is quieter and reflective, good for study, rest and looking inward.",
      8: "a Personal Year 8 puts work, money and decisions in focus. Effort tends to show results.",
      9: "a Personal Year 9 closes a nine-year cycle. Finish what is ready to end and make space for what comes next.",
    },
  };

  const status = form.querySelector(".calc-status");
  const entrada = form.querySelector("#c-data");
  const hoje = new Date();
  entrada.max = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`;
  document.querySelectorAll("[data-ano-atual]").forEach((el) => (el.textContent = anoAtual()));

  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(entrada.value || "");
    const campo = entrada.closest(".campo");
    if (!m) { campo.classList.add("erro"); status.textContent = "Please enter your full date of birth."; status.className = "form-status calc-status falha"; return; }
    const [, a, mes, d] = m;
    const data = new Date(Number(a), Number(mes) - 1, Number(d));
    if (Number(a) < 1900 || data > hoje) { campo.classList.add("erro"); status.textContent = "Please check the date of birth."; status.className = "form-status calc-status falha"; return; }
    campo.classList.remove("erro"); status.textContent = ""; status.className = "form-status calc-status";

    const ano = anoAtual();
    const r = {
      nascimento: reduzir(Number(d), false),
      vida: reduzir(somaDigitos(d) + somaDigitos(mes) + somaDigitos(a), true),
      ano: reduzir(somaDigitos(d) + somaDigitos(mes) + somaDigitos(ano), false),
    };

    for (const k of Object.keys(r)) {
      caixa.querySelector(`[data-r="${k}"]`).textContent = r[k];
      const txt = T[k][r[k]];
      caixa.querySelector(`[data-t="${k}"]`).textContent = k === "ano" ? `In ${ano}, ${txt}` : txt;
    }
    document.querySelectorAll("[data-ano-atual]").forEach((el) => (el.textContent = ano));
    caixa.hidden = false;
    requestAnimationFrame(() => caixa.classList.add("visto"));
    caixa.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  });

  /* ── Name Number (Chaldean) ─────────────────────────────────────────────
     Letter values: 1 A I J Q Y · 2 B K R · 3 C G L S · 4 D M T · 5 E H N X
                    6 U V W · 7 O Z · 8 F P   (9 is not given to any letter)
     All letters of the name are added; the compound total is shown, then reduced
     to a single digit. Spaces, dots and other characters are ignored. */
  const CALDEU = { A:1,I:1,J:1,Q:1,Y:1, B:2,K:2,R:2, C:3,G:3,L:3,S:3, D:4,M:4,T:4,
                   E:5,H:5,N:5,X:5, U:6,V:6,W:6, O:7,Z:7, F:8,P:8 };
  const TN = {
    1: "A 1 name carries a sense of initiative. People tend to see you as someone who leads and decides. In a reading I look at whether that matches how you want to be seen.",
    2: "A 2 name reads as gentle and cooperative. It suits partnerships and roles where trust and listening matter more than standing out.",
    3: "A 3 name has a warm, expressive sound to it. It tends to suit people whose work involves speaking, teaching, writing or creating.",
    4: "A 4 name gives an impression of reliability and order. People expect you to be steady and practical, someone who gets things done.",
    5: "A 5 name feels lively and adaptable. It suits people who deal with many others, travel, sell or communicate for a living.",
    6: "A 6 name carries warmth and responsibility. It often suits family-centred people and work built on care, service or beauty.",
    7: "A 7 name has a reflective, private quality. It suits thinkers and specialists, and we would look at how it sits with your date of birth.",
    8: "An 8 name carries weight and authority. It is often linked to business and money, and in Chaldean practice I always read it alongside your birth numbers.",
    9: "A 9 name reads as generous and broad-minded. It suits people who work for a cause or with the public.",
  };
  const nForm = document.getElementById("nome-form");
  const nBox = document.getElementById("nome-resultado");
  if (nForm && nBox) {
    const nStatus = nForm.querySelector(".calc-status");
    const nInput = nForm.querySelector("#n-nome");
    nForm.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const letras = (nInput.value || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
      const validas = [...letras].filter((c) => CALDEU[c]);
      const campo = nInput.closest(".campo");
      if (validas.length < 2) {
        campo.classList.add("erro"); nStatus.textContent = "Please type your name using English letters."; nStatus.className = "form-status calc-status falha"; return;
      }
      campo.classList.remove("erro"); nStatus.textContent = ""; nStatus.className = "form-status calc-status";
      const total = validas.reduce((a, c) => a + CALDEU[c], 0);
      const raiz = reduzir(total, false);

      // Letter tiles: each word on its own row, letter with its Chaldean value beneath
      const wrap = document.getElementById("nome-letras");
      wrap.textContent = "";
      for (const palavra of letras.split(/\s+/).filter(Boolean)) {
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
      document.getElementById("nome-num").textContent = raiz;
      document.getElementById("nome-composto").textContent = total > 9 ? `Compound number ${total} · reduces to ${raiz}` : `Name number ${raiz}`;
      document.getElementById("nome-texto").textContent = TN[raiz];
      nBox.hidden = false;
      requestAnimationFrame(() => nBox.classList.add("visto"));
    });
  }

  /* WhatsApp buttons: general enquiry vs calculator follow-up (no DOB, no results) */
  const num = String((S.whatsapp && S.whatsapp.numero) || "").replace(/\D/g, "");
  document.querySelectorAll("[data-whats]").forEach((a) => {
    const msg = a.dataset.whats === "calc" ? S.whatsapp.mensagemCalculadora : S.whatsapp.mensagem;
    a.href = `https://wa.me/${num}?text=${encodeURIComponent(msg || "")}`;
  });
})();
