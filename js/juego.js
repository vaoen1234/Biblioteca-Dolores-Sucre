/* ======================
   REGISTRO GLOBAL
====================== */
const juegosCompletados = {};
const estadisticas = {};

/* ======================
   MODAL
====================== */
function mostrarModal(titulo, texto) {
  document.getElementById("modal-titulo").textContent = titulo;
  document.getElementById("modal-texto").innerHTML = texto;
  document.getElementById("modal-juego").classList.remove("hidden");
}

function cerrarModal() {
  document.getElementById("modal-juego").classList.add("hidden");
}

function verificarFinal() {
  if (["clasificar","memoria","quiz"].every(j => juegosCompletados[j])) {
    let resumen = "<ul>";
    Object.entries(estadisticas).forEach(([j,e]) => {
      resumen += `<li><strong>${j}</strong> — ⏱ ${e.tiempo}s | ✔ ${e.aciertos} | ❌ ${e.errores}</li>`;
    });
    resumen += "</ul>";
    mostrarModal("🏆 ¡Ganaste todos los juegos!", resumen);
  }
}

/* ======================
   SELECTOR
====================== */
function iniciarJuego(tipo) {
  const cont = document.getElementById("juego");
  cont.innerHTML = "";
  if (tipo === "clasificar") cargarClasificar(cont);
  if (tipo === "memoria") cargarMemoria(cont);
  if (tipo === "quiz") cargarQuiz(cont);
}

/* ======================
   JUEGO 1: CLASIFICAR
====================== */
let inicioClasificar, aciertosC, erroresC;

function cargarClasificar(cont) {
  inicioClasificar = Date.now();
  aciertosC = 0;
  erroresC = 0;

  cont.innerHTML = `
    <h3>Clasifica los libros</h3>
    <p>Aciertos: <span id="ok">0</span>/6</p>

    <div class="libros">
      <div class="libro" draggable="true" data-cat="Literatura">Don Quijote</div>
      <div class="libro" draggable="true" data-cat="Literatura">Cien años de soledad</div>
      <div class="libro" draggable="true" data-cat="Matemáticas">Álgebra de Baldor</div>
      <div class="libro" draggable="true" data-cat="Matemáticas">Geometría</div>
      <div class="libro" draggable="true" data-cat="Informática">Base de Datos</div>
      <div class="libro" draggable="true" data-cat="Informática">Programación</div>
    </div>

    <div class="categorias">
      <div class="categoria" data-zona="Literatura"><strong>Literatura</strong></div>
      <div class="categoria" data-zona="Matemáticas"><strong>Matemáticas</strong></div>
      <div class="categoria" data-zona="Informática"><strong>Informática</strong></div>
    </div>
  `;

  activarDragDrop();
}

function activarDragDrop() {
  document.querySelectorAll(".libro").forEach(libro => {
    libro.ondragstart = e => e.dataTransfer.setData("cat", libro.dataset.cat);
  });

  document.querySelectorAll(".categoria").forEach(zona => {
    zona.ondragover = e => e.preventDefault();
    zona.ondrop = e => {
      const cat = e.dataTransfer.getData("cat");
      const libro = document.querySelector(`.libro[data-cat="${cat}"]`);

      if (zona.dataset.zona === cat && libro && libro.parentElement !== zona) {
        zona.appendChild(libro);
        libro.style.background = "#10b981";
        libro.draggable = false;
        aciertosC++;
        document.getElementById("ok").textContent = aciertosC;

        if (aciertosC === 6 && !juegosCompletados.clasificar) {
          juegosCompletados.clasificar = true;
          estadisticas.clasificar = {
            tiempo: Math.floor((Date.now() - inicioClasificar) / 1000),
            aciertos: aciertosC,
            errores: erroresC
          };
          mostrarModal("📚 Clasificación completada",
            `Tiempo: ${estadisticas.clasificar.tiempo}s<br>
             Aciertos: ${aciertosC}<br>
             Errores: ${erroresC}`);
          verificarFinal();
        }
      } else {
        erroresC++;
      }
    };
  });
}

/* ======================
   JUEGO 2: MEMORIA
====================== */
let inicioMemoria, primera, bloqueo, parejas, intentos;

function cargarMemoria(cont) {
  inicioMemoria = Date.now();
  primera = null;
  bloqueo = false;
  parejas = 0;
  intentos = 0;

  cont.innerHTML = `
    <h3>Memoria de conceptos</h3>
    <p>Intentos: <span id="intentos">0</span></p>
    <div class="memoria-grid" id="memoria"></div>
  `;

  const valores = [
    "Libro","Libro",
    "Usuario","Usuario",
    "Préstamo","Préstamo",
    "Autor","Autor"
  ].sort(() => Math.random() - 0.5);

  valores.forEach(v => {
    const c = document.createElement("div");
    c.className = "memoria-card";
    c.textContent = "?";
    c.dataset.valor = v;
    c.onclick = () => voltear(c);
    document.getElementById("memoria").appendChild(c);
  });
}

function voltear(c) {
  if (bloqueo || c.classList.contains("correcta")) return;

  c.textContent = c.dataset.valor;

  if (!primera) {
    primera = c;
  } else {
    bloqueo = true;
    intentos++;
    document.getElementById("intentos").textContent = intentos;

    if (primera.dataset.valor === c.dataset.valor) {
      primera.classList.add("correcta");
      c.classList.add("correcta");
      parejas++;
      resetMemoria();

      if (parejas === 4 && !juegosCompletados.memoria) {
        juegosCompletados.memoria = true;
        estadisticas.memoria = {
          tiempo: Math.floor((Date.now() - inicioMemoria) / 1000),
          aciertos: parejas,
          errores: intentos - parejas
        };
        mostrarModal("🧠 Memoria completada",
          `Tiempo: ${estadisticas.memoria.tiempo}s<br>
           Parejas: ${parejas}<br>
           Intentos: ${intentos}`);
        verificarFinal();
      }
    } else {
      setTimeout(() => {
        primera.textContent = "?";
        c.textContent = "?";
        resetMemoria();
      }, 600);
    }
  }
}

function resetMemoria() {
  primera = null;
  bloqueo = false;
}

/* ======================
   JUEGO 3: QUIZ (MEJORADO)
====================== */
let inicioQuiz, indice, puntaje, erroresQ, fallos;

const preguntas = [
  { q: "¿Qué sistema gestiona la biblioteca?", a: "Visual FoxPro" },
  { q: "¿Qué módulo controla los préstamos?", a: "Transacciones" },
  { q: "¿Qué se registra en la base de datos?", a: "Libros" },
  { q: "¿Qué lenguaje se usa para consultas?", a: "SQL" },
  { q: "¿Qué se usa para identificar un libro?", a: "Código" }
];

function cargarQuiz(cont) {
  inicioQuiz = Date.now();
  indice = 0;
  puntaje = 0;
  erroresQ = 0;
  fallos = [];

  cont.innerHTML = `<h3>Preguntas rápidas</h3><div id="quiz"></div>`;
  mostrarPregunta();
}

function mostrarPregunta() {
  const q = document.getElementById("quiz");

  if (indice >= preguntas.length) {
    juegosCompletados.quiz = true;
    estadisticas.quiz = {
      tiempo: Math.floor((Date.now() - inicioQuiz) / 1000),
      aciertos: puntaje,
      errores: erroresQ
    };

    let detalleFallos = "";
    if (fallos.length) {
      detalleFallos = "<h4>❌ Preguntas falladas</h4><ul>";
      fallos.forEach(f => {
        detalleFallos += `<li>${f.p}<br><em>Respuesta correcta:</em> ${f.r}</li>`;
      });
      detalleFallos += "</ul>";
    }

    mostrarModal("❓ Quiz completado",
      `Puntaje: ${puntaje}/${preguntas.length}<br>
       Tiempo: ${estadisticas.quiz.tiempo}s
       ${detalleFallos}`);
    verificarFinal();
    return;
  }

  q.innerHTML = `
    <p><strong>${indice + 1}/${preguntas.length}</strong></p>
    <p>${preguntas[indice].q}</p>
    <input type="text" id="resp">
    <button class="btn">Responder</button>
  `;

  q.querySelector("button").onclick = () => {
    const r = document.getElementById("resp").value.trim().toLowerCase();
    const correcta = preguntas[indice].a.toLowerCase();

    if (r === correcta) puntaje++;
    else {
      erroresQ++;
      fallos.push({
        p: preguntas[indice].q,
        r: preguntas[indice].a
      });
    }
    indice++;
    mostrarPregunta();
  };
}