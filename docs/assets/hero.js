/* Cards lean toward your pointer, the foil shifts with them, and the back shows the measured result. */
(() => {
  const cards = [...document.querySelectorAll(".tc")], calm = matchMedia("(prefers-reduced-motion: reduce)").matches, all = document.querySelector("#flip-all");
  const flip = (c, on) => { c.classList.toggle("flip", on); c.setAttribute("aria-pressed", c.classList.contains("flip")); all.textContent = cards.every(x => x.classList.contains("flip")) ? "Turn them back" : "Show all the results"; };
  cards.forEach(c => { c.onclick = () => flip(c); if (calm) return;
    c.addEventListener("pointermove", e => { const b = c.getBoundingClientRect(), x = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), y = Math.min(1, Math.max(0, (e.clientY - b.top) / b.height)); c.classList.add("go"); c.style.setProperty("--ry", (x - .5) * 34 + "deg"); c.style.setProperty("--rx", (.5 - y) * 26 + "deg"); c.style.setProperty("--px", x * 100 + "%"); c.style.setProperty("--py", y * 100 + "%"); });
    c.addEventListener("pointerleave", () => { c.classList.remove("go"); for (const k of ["--rx", "--ry"]) c.style.setProperty(k, "0deg"); }); });
  all.onclick = () => { const on = !cards.every(c => c.classList.contains("flip")); cards.forEach((c, i) => setTimeout(() => flip(c, on), calm ? 0 : i * 130)); };
  /* A slow drift of light when nobody is touching them. */
  if (!calm) (function f(t) { cards.forEach((c, i) => { if (!c.classList.contains("go")) { c.style.setProperty("--px", 50 + Math.sin(t / 2100 + i) * 42 + "%"); c.style.setProperty("--py", 45 + Math.cos(t / 2700 + i * 1.4) * 38 + "%"); } }); requestAnimationFrame(f); })(0);
})();
