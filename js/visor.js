// visor.js
document.addEventListener("DOMContentLoaded", () => {
  const visor = document.getElementById("visor-imagen");
  const visorImg = document.getElementById("visor-img");
  const cerrar = document.querySelector(".visor .cerrar");

  if (!visor || !visorImg || !cerrar) return;

  document.querySelectorAll(".card img").forEach(img => {
    img.addEventListener("click", () => {
      visorImg.src = img.src;
      visor.classList.remove("hidden");
    });
  });

  cerrar.addEventListener("click", () => {
    visor.classList.add("hidden");
    visorImg.src = "";
  });

  visor.addEventListener("click", e => {
    if (e.target === visor) {
      visor.classList.add("hidden");
      visorImg.src = "";
    }
  });
});