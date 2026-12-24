/* Los datos vienen de contenido.json (los carga motor.js en window.INVITACION) */
const DATOS = window.INVITACION;

/* Cuenta regresiva: la fecha se cambia en evento.inicio de contenido.json */
const fechaEvento = new Date(DATOS.evento.inicio).getTime();
const ids = ["dias", "horas", "minutos", "segundos"];
const timer =
  document.getElementById("dias") &&
  setInterval(() => {
    const d = Math.max(0, fechaEvento - Date.now());
    const valores = [
      Math.floor(d / 86400000),
      Math.floor((d % 86400000) / 3600000),
      Math.floor((d % 3600000) / 60000),
      Math.floor((d % 60000) / 1000),
    ];
    ids.forEach((id, i) => (document.getElementById(id).innerText = valores[i]));
    if (d === 0) clearInterval(timer);
  }, 1000);

/* Música: solo suena cuando el invitado toca la snitch; tocarla otra vez pausa */
const music = document.getElementById("music");
const playPauseBtn = document.getElementById("playPauseBtn");
const progressBar = document.getElementById("progressBar");
if (music) {
  music.volume = 0.5;
  const seccion = document.getElementById("seccionMusica");
  playPauseBtn.addEventListener("click", () => (music.paused ? music.play() : music.pause()));
  const cambiar = (sonando) => {
    seccion.classList.toggle("sonando", sonando);
    if (sonando) playPauseBtn.classList.add("tocada");
    playPauseBtn.setAttribute("aria-pressed", sonando);
  };
  music.addEventListener("play", () => cambiar(true));
  music.addEventListener("pause", () => cambiar(false));
  music.addEventListener("timeupdate", () => {
    progressBar.style.width = (music.currentTime / music.duration) * 100 + "%";
  });
}

/* Sobre */
/* Se rompe el sello, se abre la solapa, sube la carta y después se lee la carta con tinta animada */
document.getElementById("openEnvelope").addEventListener(
  "click",
  () => {
    document.querySelector(".envelope").classList.add("open");
    setTimeout(() => {
      document.getElementById("invitationContent").classList.remove("hidden");
      document.getElementById("envelopeScreen").classList.add("fade-out");
      window.scrollTo({ top: 0, behavior: "instant" });
      const carta = document.getElementById("carta");
      // La tinta empieza cuando termina el acercamiento (~1.4 s)
      carta.querySelectorAll(".tinta").forEach((linea, i) => (linea.style.animationDelay = 1.4 + i * 0.55 + "s"));
      carta.classList.add("leyendo");
    }, 1900);
  },
  { once: true }
);

/* Al dar clic al final de la carta: baja suave a la invitación y luego quita la carta para no poder regresar */
document.querySelector(".carta-desliza").addEventListener("click", (e) => {
  e.preventDefault();
  const invitacion = document.getElementById("invitacion");
  invitacion.scrollIntoView({ behavior: "smooth" });
  const inicio = Date.now();
  (function esperar() {
    // Termina cuando la invitación llega arriba (o a los 2 s, por si el navegador no anima)
    if (Math.abs(invitacion.getBoundingClientRect().top) > 2 && Date.now() - inicio < 2000) return requestAnimationFrame(esperar);
    document.getElementById("carta").remove();
    window.scrollTo({ top: 0, behavior: "instant" });
  })();
});

/* Galería */
const sliderTrack = document.getElementById("sliderTrack");
if (sliderTrack) {
  const total = sliderTrack.children.length;
  const contenedor = sliderTrack.parentElement;
  let actual = 0;
  const ajustarAltura = () => {
    const alto = sliderTrack.children[actual].offsetHeight;
    if (alto) contenedor.style.height = alto + "px";
  };
  [...sliderTrack.children].forEach((img) => img.addEventListener("load", ajustarAltura));
  window.addEventListener("resize", ajustarAltura);
  setInterval(() => {
    actual = (actual + 1) % total;
    sliderTrack.style.transform = `translateX(-${actual * 100}%)`;
    ajustarAltura();
  }, 3500);
}

/* Escenarios: cada sección se revela como tinta la primera vez que entra en pantalla */
const escenas = document.querySelectorAll(".escena");
if ("IntersectionObserver" in window) {
  const vigia = new IntersectionObserver(
    (entradas) =>
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("en-vista");
        vigia.unobserve(e.target);
      }),
    { threshold: 0.15 }
  );
  escenas.forEach((escena) => vigia.observe(escena));
} else escenas.forEach((escena) => escena.classList.add("en-vista"));

/* Gringotts: la rueda gira, la puerta se abre y luego aparece la información de regalos */
const bovedaPuerta = document.getElementById("bovedaPuerta");
if (bovedaPuerta) {
  const boveda = bovedaPuerta.closest(".boveda");
  const info = document.getElementById("bovedaInfo");
  let espera;
  bovedaPuerta.addEventListener("click", () => {
    const abrir = !boveda.classList.contains("abierta");
    boveda.classList.toggle("abierta", abrir);
    bovedaPuerta.setAttribute("aria-expanded", abrir);
    clearTimeout(espera);
    if (abrir) espera = setTimeout(() => (info.hidden = false), 1300);
    else info.hidden = true;
  });
}

/* Boleto: al tocar "Ver ubicación" el botón suelta una bocanada de vapor (el enlace se abre normal) */
document.querySelectorAll(".boleto-btn").forEach((boton) =>
  boton.addEventListener("click", () => {
    boton.classList.remove("pitando");
    void boton.offsetWidth; // reinicia la animación si se toca varias veces
    boton.classList.add("pitando");
  })
);

/* Mapa: se despliega y deja usar el formulario (antes está "inert" para que el teclado no entre) */
const abrirMapa = document.getElementById("abrirMapa");
if (abrirMapa) {
  abrirMapa.addEventListener("click", () => {
    const formulario = document.getElementById("rsvpForm");
    document.getElementById("mapaMerodeador").classList.add("abierto");
    abrirMapa.setAttribute("aria-expanded", "true");
    formulario.inert = false;
    setTimeout(() => formulario.querySelector("input").focus({ preventScroll: true }), 1300);
  });
}

/* Menú de escenarios: abre y cierra con el botón, con Escape o al elegir un escenario */
const menuBoton = document.getElementById("menuBoton");
if (menuBoton) {
  const lista = document.getElementById("menuLista");
  const cerrar = () => {
    lista.hidden = true;
    menuBoton.setAttribute("aria-expanded", "false");
  };
  menuBoton.addEventListener("click", () => {
    const abrir = lista.hidden;
    lista.hidden = !abrir;
    menuBoton.setAttribute("aria-expanded", abrir);
  });
  lista.addEventListener("click", (e) => e.target.closest("a") && cerrar());
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || lista.hidden) return;
    cerrar();
    menuBoton.focus();
  });
}

/* Confirmación por WhatsApp: el número va en confirmacion.whatsapp de contenido.json (ej. 5215512345678).
   No se guarda nada en un servidor: se abre WhatsApp con la respuesta lista para enviar. */
document.querySelectorAll(".rsvp-form").forEach((form) => {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const { whatsapp, si, no, mensajeWhatsapp: t } = DATOS.confirmacion;
    const datos = new FormData(form);
    const asiste = datos.get("asistencia") === "si";
    const lineas = [
      t.saludo,
      `${t.nombre}: ${datos.get("nombre").trim()}`,
      `${t.asistencia}: ${asiste ? si : no}`,
    ];
    if (asiste) lineas.push(`${t.asistentes}: ${datos.get("personas") || 0}`);
    const mensaje = (datos.get("mensaje") || "").trim();
    if (mensaje) lineas.push(`${t.mensaje}: ${mensaje}`);
    const texto = lineas.join("\n");
    window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(texto)}`, "_blank");
  });
});

/* Calendario: el mes, los días y los botones salen de evento.inicio */
(function () {
  const contenedor = document.getElementById("calendarioDias");
  if (!contenedor) return;
  const fecha = new Date(DATOS.evento.inicio);
  const anio = fecha.getFullYear(), mes = fecha.getMonth();
  document.getElementById("calendarioMes").textContent = fecha.toLocaleDateString("es-MX", { month: "long", year: "numeric" });
  let celdas = "<span></span>".repeat(new Date(anio, mes, 1).getDay());
  for (let d = 1, total = new Date(anio, mes + 1, 0).getDate(); d <= total; d++)
    celdas += d === fecha.getDate() ? '<span class="gran-dia">' + d + "</span>" : "<span>" + d + "</span>";
  contenedor.innerHTML = celdas;

  const pad = (n) => String(n).padStart(2, "0");
  const formato = (f) => f.getFullYear() + pad(f.getMonth() + 1) + pad(f.getDate()) + "T" + pad(f.getHours()) + pad(f.getMinutes()) + "00";
  const fin = new Date(fecha.getTime() + (DATOS.evento.duracionHoras || 6) * 3600000);
  const { evento: titulo, detalles, lugar } = DATOS.calendario;
  document.getElementById("calendarioBoton").href =
    "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(titulo) +
    "&dates=" + formato(fecha) + "/" + formato(fin) + "&details=" + encodeURIComponent(detalles) + "&location=" + encodeURIComponent(lugar);

  /* Archivo .ics para Apple y Outlook, con aviso un día antes */
  const limpio = (t) => t.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");
  document.getElementById("descargarIcs").addEventListener("click", () => {
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Mirai//Invitacion//ES", "BEGIN:VEVENT",
      "UID:" + Date.now() + "@mirai", "DTSTAMP:" + new Date().toISOString().replace(/[-:]|\.\d+/g, ""),
      "DTSTART:" + formato(fecha), "DTEND:" + formato(fin), "SUMMARY:" + limpio(titulo),
      "DESCRIPTION:" + limpio(detalles), "LOCATION:" + limpio(lugar),
      "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:" + limpio(titulo), "END:VALARM",
      "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    enlace.download = "evento.ics";
    enlace.click();
  });
})();

/* Acentos en los títulos con la tipografía del dueño (no trae á, é, í, ó, ú ni ñ):
   se escribe la letra base y el acento se dibuja encima con CSS. Los lectores de pantalla leen el título original. */
(function () {
  const mapa = { á: "a´", é: "e´", í: "ı´", ó: "o´", ú: "u´", ñ: "n˜", Á: "A´", É: "E´", Í: "I´", Ó: "O´", Ú: "U´", Ñ: "N˜" };
  const inicio = document.getElementById("seccionMusica");
  if (!inicio) return;
  const zona = [inicio, ...document.querySelectorAll("#seccionMusica ~ *")];
  zona.forEach((raiz) =>
    raiz.querySelectorAll("h2, h3, p, span, strong").forEach((el) => {
      if (!/Harry Potter/.test(getComputedStyle(el).fontFamily) || !/[áéíóúñÁÉÍÓÚÑ]/.test(el.textContent)) return;
      if (el.querySelector("*:not(br)")) return; // solo textos simples
      el.setAttribute("aria-label", el.textContent.trim());
      el.innerHTML = el.innerHTML.replace(/[áéíóúñÁÉÍÓÚÑ]/g, (c) => {
        const [base, marca] = mapa[c];
        return `<span class="acento${c === c.toUpperCase() ? " mayuscula" : ""}" data-acento="${marca}" aria-hidden="true">${base}</span>`;
      });
    })
  );
})();
