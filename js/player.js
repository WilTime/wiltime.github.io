/*
 * WilTime Player - self-hosted HTML5 audio.
 * Put audio files in /music, then add each track below.
 * Optional cover art is intentionally omitted from this compact Winamp-style layout.
 */
(function () {
  "use strict";

  // Add only audio you created or have permission to publish.
  // Filenames and capitalization must match the files in /music exactly.
  // Example:
  // { title: "My Song", artist: "Your Name", src: "music/my-song.mp3" }
  // Your cover recordings. Keep filenames exactly as they appear in /music.
  var songs = [
    {
      title: "Aneurysm",
      artist: "Nirvana (cover)",
      src: "music/Aneurysm.mp3"
    },
    {
      title: "Please Please Please Let Me Get What I Want",
      artist: "Deftones (cover)",
      src: "music/Please Please Please Let Me Get What I Want.mp3"
    },
    {
      title: "Sergeant Politeness",
      artist: "Failure (cover)",
      src: "music/Sergeant Politeness.mp3"
    },
    {
      title: "When You Sleep",
      artist: "My Bloody Valentine (cover)",
      src: "music/When You Sleep.mp3"
    },
    {
      title: "Room",
      artist: "Superheaven (cover)",
      src: "music/Superheaven.mp3"
    }
  ];

  var root = document.getElementById("wiltime-player");
  if (!root) return;

  var audio = document.getElementById("wp-audio");
  var title = document.getElementById("wp-track-title");
  var time = document.getElementById("wp-time");
  var progress = document.getElementById("wp-progress");
  var volume = document.getElementById("wp-volume");
  var muteButton = document.getElementById("wp-mute");
  var playButton = document.getElementById("wp-play");
  var stopButton = document.getElementById("wp-stop");
  var prevButton = document.getElementById("wp-prev");
  var nextButton = document.getElementById("wp-next");
  var shuffleButton = document.getElementById("wp-shuffle");
  var repeatButton = document.getElementById("wp-repeat");
  var playlist = document.getElementById("wp-playlist");
  var trackCount = document.getElementById("wp-track-count");
  var playlistPosition = document.getElementById("wp-playlist-position");
  var status = document.getElementById("wp-status");

  var currentIndex = -1;
  var shuffle = false;
  var repeatMode = "off"; // off, all, one

  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) return "00:00";
    var min = Math.floor(seconds / 60);
    var sec = Math.floor(seconds % 60);
    return (min < 10 ? "0" : "") + min + ":" + (sec < 10 ? "0" : "") + sec;
  }

  function setStatus(message) {
    status.textContent = message;
  }

  function updateTime() {
    time.textContent = formatTime(audio.currentTime);
  }

  function updatePlaylistSelection() {
    var buttons = playlist.querySelectorAll("button[data-track-index]");
    Array.prototype.forEach.call(buttons, function (button) {
      var index = Number(button.getAttribute("data-track-index"));
      button.classList.toggle("current", index === currentIndex);
    });
    playlistPosition.textContent = currentIndex < 0
      ? "-- / --"
      : (currentIndex + 1) + " / " + songs.length;
  }

  function renderPlaylist() {
    trackCount.textContent = songs.length + (songs.length === 1 ? " TRACK" : " TRACKS");
    while (playlist.firstChild) playlist.removeChild(playlist.firstChild);

    if (!songs.length) {
      var empty = document.createElement("li");
      empty.className = "wp-empty";
      empty.textContent = "Playlist empty. Add MP3 files to /music and list them in js/player.js.";
      playlist.appendChild(empty);
      return;
    }

    songs.forEach(function (track, index) {
      var item = document.createElement("li");
      var button = document.createElement("button");
      button.type = "button";
      button.setAttribute("data-track-index", String(index));
      button.textContent = (track.artist || "Unknown artist") + " - " + (track.title || "Untitled");
      button.addEventListener("click", function () {
        loadTrack(index, true);
      });
      item.appendChild(button);
      playlist.appendChild(item);
    });

    updatePlaylistSelection();
  }

  function updateButtons() {
    var enabled = songs.length > 0;
    [playButton, stopButton, prevButton, nextButton, shuffleButton, repeatButton].forEach(function (button) {
      button.disabled = !enabled;
    });
    progress.disabled = !enabled;
  }

  function loadTrack(index, shouldPlay) {
    if (!songs.length) return;
    currentIndex = (index + songs.length) % songs.length;
    var track = songs[currentIndex];

    audio.src = track.src;
    audio.load();

    title.textContent = (track.artist ? track.artist + " - " : "") + (track.title || "Untitled");
    progress.value = 0;
    time.textContent = "00:00";
    updatePlaylistSelection();
    setStatus("READY");

    if (shouldPlay) play();
  }

  function play() {
    if (!songs.length) {
      setStatus("ADD TRACKS TO js/player.js");
      return;
    }
    if (currentIndex < 0) loadTrack(0, false);

    var attempt = audio.play();
    if (attempt && typeof attempt.catch === "function") {
      attempt.catch(function () {
        setStatus("UNABLE TO PLAY - CHECK THE FILE PATH");
      });
    }
  }

  function pause() {
    audio.pause();
  }

  function nextIndex() {
    if (shuffle && songs.length > 1) {
      var candidate;
      do {
        candidate = Math.floor(Math.random() * songs.length);
      } while (candidate === currentIndex);
      return candidate;
    }
    return currentIndex + 1;
  }

  function nextTrack(manual) {
    if (!songs.length) return;
    var next = nextIndex();

    if (next >= songs.length) {
      if (repeatMode === "all" || manual) next = 0;
      else {
        audio.pause();
        audio.currentTime = 0;
        progress.value = 0;
        updateTime();
        setStatus("END OF PLAYLIST");
        return;
      }
    }
    loadTrack(next, true);
  }

  function previousTrack() {
    if (!songs.length) return;
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      updateTime();
      return;
    }
    loadTrack(currentIndex <= 0 ? songs.length - 1 : currentIndex - 1, true);
  }

  playButton.addEventListener("click", function () {
    if (audio.paused) play();
    else pause();
  });

  stopButton.addEventListener("click", function () {
    audio.pause();
    audio.currentTime = 0;
    progress.value = 0;
    updateTime();
    setStatus("STOPPED");
  });

  prevButton.addEventListener("click", previousTrack);
  nextButton.addEventListener("click", function () { nextTrack(true); });

  shuffleButton.addEventListener("click", function () {
    shuffle = !shuffle;
    shuffleButton.setAttribute("aria-pressed", shuffle ? "true" : "false");
    shuffleButton.setAttribute("aria-label", shuffle ? "Random on" : "Random off");
    setStatus(shuffle ? "RANDOM PLAY ON" : "RANDOM PLAY OFF");
  });

  repeatButton.addEventListener("click", function () {
    repeatMode = repeatMode === "off" ? "all" : (repeatMode === "all" ? "one" : "off");
    repeatButton.setAttribute("aria-pressed", repeatMode !== "off" ? "true" : "false");
    repeatButton.setAttribute("aria-label", "Repeat " + repeatMode);
    setStatus("REPEAT " + repeatMode.toUpperCase());
  });

  muteButton.addEventListener("click", function () {
    audio.muted = !audio.muted;
    muteButton.setAttribute("aria-pressed", audio.muted ? "true" : "false");
    muteButton.setAttribute("aria-label", audio.muted ? "Unmute" : "Mute");
  });

  progress.addEventListener("input", function () {
    if (isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = (Number(progress.value) / 1000) * audio.duration;
      updateTime();
    }
  });

  volume.addEventListener("input", function () {
    audio.volume = Number(volume.value);
    if (audio.volume > 0 && audio.muted) {
      audio.muted = false;
      muteButton.setAttribute("aria-pressed", "false");
      muteButton.setAttribute("aria-label", "Mute");
    }
  });

  audio.addEventListener("loadedmetadata", function () {
    updateTime();
  });

  audio.addEventListener("timeupdate", function () {
    if (isFinite(audio.duration) && audio.duration > 0) {
      progress.value = Math.round((audio.currentTime / audio.duration) * 1000);
    }
    updateTime();
  });

  audio.addEventListener("play", function () {
    root.classList.add("is-playing");
    playButton.textContent = "Ⅱ";
    playButton.setAttribute("aria-label", "Pause");
    setStatus("PLAYING");
  });

  audio.addEventListener("pause", function () {
    root.classList.remove("is-playing");
    playButton.textContent = "▶";
    playButton.setAttribute("aria-label", "Play");
  });

  audio.addEventListener("ended", function () {
    if (repeatMode === "one") {
      audio.currentTime = 0;
      play();
    } else {
      nextTrack(false);
    }
  });

  audio.addEventListener("error", function () {
    setStatus("AUDIO FILE NOT FOUND - CHECK THE PATH");
  });

  audio.volume = Number(volume.value);
  updateButtons();
  renderPlaylist();
  if (songs.length) loadTrack(0, false);
  else {
    title.textContent = "Current Selection";
    setStatus("READY - NO TRACKS IN PLAYLIST");
  }
})();
