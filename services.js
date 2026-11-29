/* Services pages: hover crosshair + tooltip on the sample bio energy chart */
(() => {
  document.querySelectorAll(".bio").forEach((box) => {
    const svg = box.querySelector("svg");
    const vals = box.dataset.bio.split(",").map(Number);
    const L = +box.dataset.l, R = +box.dataset.r, W = +box.dataset.w;
    const vb = svg.viewBox.baseVal;
    const T = 14, B = 30, Hh = vb.height;
    const mira = svg.querySelector(".bio-mira"), alvo = svg.querySelector(".bio-alvo");
    const dica = box.querySelector(".bio-dica");
    const passo = (W - L - R) / (vals.length - 1);
    const x = (i) => L + i * passo;
    const y = (v) => T + (100 - v) * (Hh - T - B) / 100;
    const mostrar = (ev) => {
      const r = svg.getBoundingClientRect();
      const px = (ev.clientX - r.left) * (vb.width / r.width);
      const i = Math.max(0, Math.min(vals.length - 1, Math.round((px - L) / passo)));
      mira.setAttribute("x1", x(i)); mira.setAttribute("x2", x(i));
      alvo.setAttribute("cx", x(i)); alvo.setAttribute("cy", y(vals[i]));
      dica.textContent = `Day ${i + 1} · energy ${vals[i]}`;
      dica.style.left = `${(x(i) / vb.width) * 100}%`;
      dica.style.top = `${(y(vals[i]) / vb.height) * r.height}px`;
      dica.hidden = false;
      box.classList.add("ativo");
    };
    const esconder = () => { dica.hidden = true; box.classList.remove("ativo"); };
    svg.addEventListener("pointermove", mostrar);
    svg.addEventListener("pointerleave", esconder);
  });
})();
