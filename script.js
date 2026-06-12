// Moved from inline <script> in music.html

// ---------- PROFESSIONAL MUSIC PLAYER WITH ENHANCED GLOW & WHITE VOLUME BAR ----------

// Expanded default playlist
let playlist = [
  { id: 'default1', title: "Midnight Dreams", artist: "Aurora Waves", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", isExternal: true },
  { id: 'default2', title: "Neon Pulse", artist: "Electro Soul", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3", isExternal: true },
  { id: 'default3', title: "Velvet Skies", artist: "Luna Echo", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3", isExternal: true },
  { id: 'default4', title: "Golden Hour", artist: "Coastline", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3", isExternal: true },
  { id: 'default5', title: "Starlight Glow", artist: "Ambient Drift", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3", isExternal: true },
  { id: 'default6', title: "Echoes of Tomorrow", artist: "Dreamscape", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3", isExternal: true },
  { id: 'default7', title: "Urban Reflections", artist: "City Pulse", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3", isExternal: true },
  { id: 'default8', title: "Tranquil Waters", artist: "Nature Harmony", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3", isExternal: true }
];

let currentTrackIndex = 0;
let isPlaying = false;
let isPlaylistOpen = false;
let currentAudio = new Audio();

// DOM Elements
const songTitleEl = document.getElementById('songTitle');
const artistNameEl = document.getElementById('artistName');
const playPauseBtn = document.getElementById('playPauseBtn');
const playIcon = document.getElementById('playIcon');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const progressFill = document.getElementById('progressFill');
const progressBarBg = document.getElementById('progressBarBg');
const currentTimeSpan = document.getElementById('currentTime');
const durationSpan = document.getElementById('durationTime');
const volumeSlider = document.getElementById('volumeSlider');
const playlistToggleBtn = document.getElementById('playlistToggleBtn');
const playlistPanel = document.getElementById('playlistPanel');
const playlistContainer = document.getElementById('playlistContainer');
const fileInput = document.getElementById('fileInput');
const uploadBtn = document.getElementById('uploadBtn');
const musicPlayerDiv = document.getElementById('musicPlayer');

function formatTime(seconds) {
  if (isNaN(seconds) || seconds === Infinity) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function loadTrack(index) {
  if (index < 0) index = 0;
  if (index >= playlist.length) index = 0;
  currentTrackIndex = index;
  const track = playlist[currentTrackIndex];
  if (!track) return;

  const wasPlaying = isPlaying;
  currentAudio.pause();
  currentAudio = new Audio(track.src);
  currentAudio.volume = parseFloat(volumeSlider.value);

  songTitleEl.innerText = track.title;
  artistNameEl.innerText = track.artist || "Unknown Artist";

  currentAudio.addEventListener('loadedmetadata', () => {
    durationSpan.innerText = formatTime(currentAudio.duration);
    if (!track.duration) track.duration = currentAudio.duration;
    renderPlaylist();
  });

  currentAudio.addEventListener('timeupdate', updateProgress);
  currentAudio.addEventListener('ended', () => { nextTrack(); });
  currentAudio.addEventListener('error', (e) => {
    console.error("Audio error", e);
    alert("Cannot play this track. It might be corrupted or unsupported format.");
    nextTrack();
  });

  currentAudio.load();
  if (wasPlaying) {
    currentAudio.play().then(() => {
      isPlaying = true;
      playIcon.className = 'fas fa-pause';
      musicPlayerDiv.classList.add('playing');
    }).catch(err => {
      console.log("Autoplay blocked:", err);
      isPlaying = false;
      playIcon.className = 'fas fa-play';
      musicPlayerDiv.classList.remove('playing');
    });
  } else {
    isPlaying = false;
    playIcon.className = 'fas fa-play';
    musicPlayerDiv.classList.remove('playing');
  }
  updateProgress();
  renderPlaylist();
}

function updateProgress() {
  if (currentAudio.duration && !isNaN(currentAudio.duration)) {
    const percent = (currentAudio.currentTime / currentAudio.duration) * 100;
    progressFill.style.width = `${percent}%`;
    currentTimeSpan.innerText = formatTime(currentAudio.currentTime);
    durationSpan.innerText = formatTime(currentAudio.duration);
  } else {
    progressFill.style.width = '0%';
  }
}

function setProgress(e) {
  const rect = progressBarBg.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  const width = rect.width;
  const percent = Math.min(1, Math.max(0, clickX / width));
  if (currentAudio.duration) {
    currentAudio.currentTime = percent * currentAudio.duration;
    updateProgress();
  }
}

function togglePlayPause() {
  if (isPlaying) {
    currentAudio.pause();
    isPlaying = false;
    playIcon.className = 'fas fa-play';
    musicPlayerDiv.classList.remove('playing');
  } else {
    currentAudio.play().then(() => {
      isPlaying = true;
      playIcon.className = 'fas fa-pause';
      musicPlayerDiv.classList.add('playing');
    }).catch(err => {
      console.warn("Playback error:", err);
      alert("Unable to play. Check file format or try another song.");
    });
  }
}

function nextTrack() {
  if (playlist.length === 0) return;
  currentTrackIndex = (currentTrackIndex + 1) % playlist.length;
  loadTrack(currentTrackIndex);
}

function prevTrack() {
  if (playlist.length === 0) return;
  currentTrackIndex = (currentTrackIndex - 1 + playlist.length) % playlist.length;
  loadTrack(currentTrackIndex);
}

function setVolume(value) {
  const vol = parseFloat(value);
  currentAudio.volume = vol;
  volumeSlider.value = vol;
}

function renderPlaylist() {
  if (!playlistContainer) return;
  playlistContainer.innerHTML = '';
  playlist.forEach((track, idx) => {
    const item = document.createElement('div');
    item.className = 'playlist-item';
    if (idx === currentTrackIndex) item.classList.add('active-track');
    item.innerHTML = `
      <div class="track-info" style="flex:1; cursor:pointer;">
        <div class="track-title">${escapeHtml(track.title)}</div>
        <div class="track-artist">${escapeHtml(track.artist || 'Local file')}</div>
      </div>
      ${!track.isExternal ? '<button class="delete-track" data-idx="'+idx+'"><i class="fas fa-trash"></i></button>' : ''}
    `;

    const infoDiv = item.querySelector('.track-info');
    infoDiv.addEventListener('click', (e) => {
      e.stopPropagation();
      if (currentTrackIndex === idx && isPlaying) {
        // same track
      } else {
        currentTrackIndex = idx;
        loadTrack(currentTrackIndex);
      }
      if (window.innerWidth <= 600) {
        playlistPanel.classList.remove('open');
        isPlaylistOpen = false;
      }
    });

    const deleteBtn = item.querySelector('.delete-track');
    if (deleteBtn) {
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteTrack(idx);
      });
    }

    playlistContainer.appendChild(item);
  });
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>]/g, function(m) {
    if (m === '&') return '&amp;';
    if (m === '<') return '<';
    if (m === '>') return '>';
    return m;
  });
}

function deleteTrack(indexToDelete) {
  if (playlist[indexToDelete].isExternal) return;
  const wasPlayingCurrent = (currentTrackIndex === indexToDelete);
  playlist.splice(indexToDelete, 1);
  if (playlist.length === 0) {
    currentAudio.pause();
    isPlaying = false;
    playIcon.className = 'fas fa-play';
    musicPlayerDiv.classList.remove('playing');
    songTitleEl.innerText = 'No tracks';
    artistNameEl.innerText = 'Add music to start';
    currentTimeSpan.innerText = '0:00';
    durationSpan.innerText = '0:00';
    progressFill.style.width = '0%';
    currentTrackIndex = -1;
  } else {
    if (wasPlayingCurrent) {
      if (currentTrackIndex >= playlist.length) currentTrackIndex = playlist.length - 1;
      loadTrack(currentTrackIndex);
    } else if (currentTrackIndex > indexToDelete) {
      currentTrackIndex--;
      renderPlaylist();
    } else {
      renderPlaylist();
    }
  }
  renderPlaylist();
}

function handleFileUpload(files) {
  const audioFiles = Array.from(files).filter(file => file.type.startsWith('audio/'));
  if (audioFiles.length === 0) {
    alert("Please select valid audio files (MP3, WAV, OGG).");
    return;
  }

  audioFiles.forEach(file => {
    const objectURL = URL.createObjectURL(file);
    const fileName = file.name.replace(/\.[^/.]+$/, "");
    const newTrack = {
      id: 'local_' + Date.now() + '_' + Math.random(),
      title: fileName,
      artist: "Local File",
      src: objectURL,
      isExternal: false,
      fileObj: file
    };
    playlist.push(newTrack);
  });

  renderPlaylist();
  if (playlist.length === audioFiles.length && (currentTrackIndex === -1 || !currentAudio.src)) {
    currentTrackIndex = 0;
    loadTrack(0);
  } else {
    renderPlaylist();
  }
}

function togglePlaylist() {
  isPlaylistOpen = !isPlaylistOpen;
  if (isPlaylistOpen) playlistPanel.classList.add('open');
  else playlistPanel.classList.remove('open');
}

function setupKeyboardShortcuts() {
  window.addEventListener('keydown', (e) => {
    const key = e.key;
    if (key === ' ' || key === 'Space') {
      e.preventDefault();
      togglePlayPause();
    } else if (key === 'ArrowRight') {
      e.preventDefault();
      nextTrack();
    } else if (key === 'ArrowLeft') {
      e.preventDefault();
      prevTrack();
    } else if (key === 'ArrowUp') {
      e.preventDefault();
      let newVol = Math.min(1, currentAudio.volume + 0.05);
      setVolume(newVol);
    } else if (key === 'ArrowDown') {
      e.preventDefault();
      let newVol = Math.max(0, currentAudio.volume - 0.05);
      setVolume(newVol);
    }
  });
}

function init() {
  if (playlist.length > 0) {
    currentTrackIndex = 0;
    loadTrack(0);
  } else {
    currentTrackIndex = -1;
  }

  currentAudio.volume = 0.7;
  volumeSlider.value = "0.7";

  playPauseBtn.addEventListener('click', togglePlayPause);
  prevBtn.addEventListener('click', prevTrack);
  nextBtn.addEventListener('click', nextTrack);
  progressBarBg.addEventListener('click', setProgress);
  volumeSlider.addEventListener('input', (e) => setVolume(e.target.value));
  playlistToggleBtn.addEventListener('click', togglePlaylist);
  uploadBtn.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length) handleFileUpload(e.target.files);
    fileInput.value = '';
  });

  setupKeyboardShortcuts();
  renderPlaylist();
}

window.addEventListener('beforeunload', () => {
  playlist.forEach(track => {
    if (!track.isExternal && track.src.startsWith('blob:')) {
      URL.revokeObjectURL(track.src);
    }
  });
});

init();