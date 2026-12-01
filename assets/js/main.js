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

/* Música */
const music = document.getElementById("music");
const playPauseBtn = document.getElementById("playPauseBtn");
const progressBar = document.getElementById("progressBar");
if (music) {
  music.volume = 0.5;
  playPauseBtn.addEventListener("click", () => (music.paused ? music.play() : music.pause()));
  music.addEventListener("play", () => (playPauseBtn.textContent = "⏸"));
  music.addEventListener("pause", () => (playPauseBtn.textContent = "▶"));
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
    if (music) music.play().catch(() => {});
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

/* Confirmación por WhatsApp: el número va en confirmacion.whatsapp de contenido.json (ej. 5215512345678) */
document.querySelectorAll(".rsvp-form").forEach((form) => {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const { whatsapp, mensajeWhatsapp: t } = DATOS.confirmacion;
    const datos = new FormData(form);
    let texto =
      `${t.saludo}\n` +
      `${t.nombre}: ${datos.get("nombre").trim()}\n` +
      `${t.asistentes}: ${datos.get("personas")}`;
    const mensaje = (datos.get("mensaje") || "").trim();
    if (mensaje) texto += `\n${t.mensaje}: ${mensaje}`;
    window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(texto)}`, "_blank");
  });
});
