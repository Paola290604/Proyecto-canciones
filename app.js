/*
  🎵 Script principal del reproductor (SPA)
  Controla:
    - Navegación entre secciones
    - Renderizado de “Recomendado para ti”
    - Reproductor (play/pause, anterior/siguiente)
    - Barra de progreso y volumen
    - Mensajes de error si un MP3 no carga
*/

document.addEventListener("DOMContentLoaded", () => {
  // ===============================
  // 🎵 LISTA DE CANCIONES (Google Drive con descarga directa)
  // ===============================
  const songs = [
    {
      title: "Coraline",
      artist: "Måneskin",
      cover: "https://i.scdn.co/image/ab67616d0000b2735aa05015cfa7bd2943c29b21",
      src: "coraline.mp3"
    },
    {
      title: "Pretty isn’t pretty",
      artist: "Olivia Rodrigo",
      cover: "https://lcpantherpress.com/wp-content/uploads/2023/09/guts.jpeg",
      src: "pretty-isnt-pretty.mp3"
    },
    {
      title: "Cien años",
      artist: "Pedro Infante",
      cover: "https://i.scdn.co/image/ab67616d0000b273111ca667e0c0dd5a7e269c57",
      src: "cien-anos.mp3"
    },
    {
      title: "Amazing Day",
      artist: "Coldplay",
      cover: "https://i.scdn.co/image/ab67616d0000b2738ff7c3580d429c8212b9a3b6",
      src: "amazing-day.mp3"
    },
    {
      title: "Perfect",
      artist: "One Direction",
      cover: "https://i.ytimg.com/vi/mpWY4ck6yr4/mqdefault.jpg",
      src: "perfect.mp3"
    }
  ];

  // ===============================
  // 📌 ELEMENTOS DEL DOM (coinciden con tu HTML)
  // ===============================
  const recommendedList = document.getElementById("recommendedList");
  const playerCover = document.getElementById("playerCover");
  const playerTitle = document.getElementById("playerTitle");
  const playerArtist = document.getElementById("playerArtist");
  const audioPlayer = document.getElementById("audioPlayer");

  const playPauseBtn = document.getElementById("playPauseBtn");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const progress = document.getElementById("progress");
  const currentTimeEl = document.getElementById("currentTime");
  const totalTimeEl = document.getElementById("totalTime");
  const volumeControl = document.getElementById("volumeControl");

  const navLinks = document.querySelectorAll(".top-nav a");
  const sections = document.querySelectorAll(".section");

  // Estado
  let currentIndex = 0;
  let isPlaying = false;

  // Asegura CORS anónimo en el elemento <audio> (tu HTML ya lo tiene, reforzamos por si acaso)
  audioPlayer.crossOrigin = "anonymous";
  audioPlayer.preload = "metadata";

  // ===============================
  // 🖥️ NAVEGACIÓN SPA (SECCIONES)
  // ===============================
  navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault(); // Evita recargar la página
      const target = link.getAttribute("data-section");

      // Quitar clase "active" de todos los enlaces
      navLinks.forEach(l => l.classList.remove("active"));
      link.classList.add("active");

      // Mostrar la sección correspondiente
      sections.forEach(section => {
        if (section.id.toLowerCase() === target.toLowerCase()) {
          section.classList.add("active");
        } else {
          section.classList.remove("active");
        }
      });
    });
  });

  // ===============================
  // 🎵 MOSTRAR LISTA DE CANCIONES
  // ===============================
  function renderSongs() {
    recommendedList.innerHTML = "";
    songs.forEach((song, index) => {
      const card = document.createElement("div");
      card.className = "song-card";
      card.innerHTML = `
        <img src="${song.cover}" alt="${song.title}">
        <div class="song-info">
          <div class="song-title">${song.title}</div>
          <div class="song-artist">${song.artist}</div>
        </div>
      `;
      card.addEventListener("click", () => loadSong(index, true));
      recommendedList.appendChild(card);
    });
  }

  // ===============================
  // 🎵 CARGAR CANCIÓN EN REPRODUCTOR
  // ===============================
  function loadSong(index, play = false) {
    currentIndex = index;
    const song = songs[index];

    // Pinta datos en la barra inferior
    playerCover.src = song.cover;
    playerTitle.textContent = song.title;
    playerArtist.textContent = song.artist;

    // Cambia la fuente del audio
    audioPlayer.src = song.src;

    // Si venías de otra canción, resetea la UI de progreso
    progress.value = 0;
    currentTimeEl.textContent = "0:00";
    totalTimeEl.textContent = "0:00";

    // Si se pidió reproducir inmediatamente (por click en tarjeta o next/prev)
    if (play) {
      audioPlayer.play().then(() => {
        isPlaying = true;
        playPauseBtn.textContent = "⏸";
      }).catch(() => {
        // Algunos navegadores requieren interacción; si falla, deja el botón en "play"
        isPlaying = false;
        playPauseBtn.textContent = "▶️";
      });
    } else {
      isPlaying = false;
      playPauseBtn.textContent = "▶️";
    }
  }

  // ===============================
  // 🎵 CONTROLES DE REPRODUCCIÓN
  // ===============================
  playPauseBtn.addEventListener("click", () => {
    if (audioPlayer.paused) {
      audioPlayer.play().then(() => {
        isPlaying = true;
        playPauseBtn.textContent = "⏸";
      }).catch(() => {
        isPlaying = false;
        playPauseBtn.textContent = "▶️";
      });
    } else {
      audioPlayer.pause();
      isPlaying = false;
      playPauseBtn.textContent = "▶️";
    }
  });

  prevBtn.addEventListener("click", () => {
    currentIndex = (currentIndex - 1 + songs.length) % songs.length;
    loadSong(currentIndex, true);
  });

  nextBtn.addEventListener("click", () => {
    currentIndex = (currentIndex + 1) % songs.length;
    loadSong(currentIndex, true);
  });

  // ===============================
  // ⏱️ PROGRESO Y TIEMPOS
  // ===============================
  audioPlayer.addEventListener("loadedmetadata", () => {
    // Muestra la duración total cuando hay metadata
    if (!isNaN(audioPlayer.duration)) {
      totalTimeEl.textContent = formatTime(audioPlayer.duration);
    }
  });

  audioPlayer.addEventListener("timeupdate", () => {
    if (!isNaN(audioPlayer.duration) && audioPlayer.duration > 0) {
      progress.value = (audioPlayer.currentTime / audioPlayer.duration) * 100;
      currentTimeEl.textContent = formatTime(audioPlayer.currentTime);
      // totalTimeEl podría cambiar si la duración no estaba disponible inicialmente
      totalTimeEl.textContent = formatTime(audioPlayer.duration);
    }
  });

  progress.addEventListener("input", () => {
    if (!isNaN(audioPlayer.duration) && audioPlayer.duration > 0) {
      audioPlayer.currentTime = (progress.value / 100) * audioPlayer.duration;
    }
  });

  // ===============================
  // 🔊 VOLUMEN
  // ===============================
  volumeControl.addEventListener("input", () => {
    audioPlayer.volume = Number(volumeControl.value);
  });

  // ===============================
  // 🔁 AUTO SIGUIENTE
  // ===============================
  audioPlayer.addEventListener("ended", () => {
    nextBtn.click();
  });

  // ===============================
  // 🚨 ERRORES DE AUDIO (muestra pista si un link falla)
  // ===============================
  audioPlayer.addEventListener("error", () => {
    console.error("Error al cargar/reproducir el audio:", audioPlayer.error);
    toast("No se pudo cargar el audio. Verifica el enlace.");
  });

  // Pequeña utilidad de mensajes
  function toast(msg) {
    let el = document.getElementById("toast-msg");
    if (!el) {
      el = document.createElement("div");
      el.id = "toast-msg";
      el.style.position = "fixed";
      el.style.bottom = "80px";
      el.style.left = "50%";
      el.style.transform = "translateX(-50%)";
      el.style.background = "#222";
      el.style.color = "#fff";
      el.style.padding = "8px 12px";
      el.style.borderRadius = "8px";
      el.style.boxShadow = "0 2px 10px rgba(0,0,0,.2)";
      el.style.zIndex = "9999";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.opacity = "1";
    setTimeout(() => { el.style.opacity = "0"; }, 2500);
  }

  // mm:ss
  function formatTime(time) {
    if (isNaN(time)) return "0:00";
    const m = Math.floor(time / 60);
    const s = Math.floor(time % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }

  // ===============================
  // 🚀 INICIALIZACIÓN
  // ===============================
  renderSongs();
  loadSong(0); // No auto-play (los navegadores lo bloquean sin interacción)
});