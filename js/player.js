/*
 * WilTime Media Player
 * Add your own MP3s to /music, then add them to the playlist below.
 * Example:
 * { title: "Heart-Shaped Box", artist: "Nirvana", src: "music/heart-shaped-box.mp3",
 *   cover: "images/album-covers/in-utero.jpg" }
 */
(function () {
  "use strict";

  // Add tracks here. Paths are relative to index.html.
  var tracks = [
    // { title: "Song Title", artist: "Artist Name", src: "music/song-name.mp3", cover: "images/album-covers/cover.jpg" }
  ];

  var player = document.getElementById("wiltime-player");
  if (!player) return;

  var audio = document.getElementById("wmp-audio");
  var title = document.getElementById("wmp-track-title");
  var artist = document.getElementById("wmp-track-artist");
  var marquee = document.getElementById("wmp-marquee");
  var status = document.getElementById("wmp-status");
  var playlist = document.getElementById("wmp-playlist");
  var playButton = document.getElementById("wmp-play");
  var stopButton = document.getElementById("wmp-stop");
  var previousButton = document.getElementById("wmp-previous");
  var nextButton = document.getElementById("wmp-next");
  var shuffleButton = document.getElementById("wmp-shuffle");
  var repeatButton = document.getElementById("wmp-repeat");
  var seek = document.getElementById("wmp-seek");
  var elapsed = document.getElementById("wmp-elapsed");
  var duration = document.getElementById("wmp-duration");
  var volume = document.getElementById("wmp-volume");
  var cover = document.getElementById("wmp-art");
  var disc = document.getElementById("wmp-disc");

  var currentIndex = -1;
  var shuffle = false;
  var repeatMode = "off"; // off -> all -> one

  function setStatus(message) {
    status.textContent = message;
  }

  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) return "0:00";
    var mins = Math.floor(seconds / 60);
    var secs = Math.floor(seconds % 60);
    return mins + ":" + (secs < 10 ? "0" : "") + secs;
  }

  function updateButtons() {
    var hasTracks = tracks.length > 0;
    playButton.disabled = !hasTracks;
    stopButton.disabled = !hasTracks;
    previousButton.disabled = !hasTracks;
    nextButton.disabled = !hasTracks;
    seek.disabled = !hasTracks;
    shuffleButton.disabled = !hasTracks;
    repeatButton.disabled = !hasTracks;
  }

  function renderPlaylist() {
    document.getElementById("wmp-track-count").textContent = tracks.length + (tracks.length === 1 ? " TRACK" : " TRACKS");
    while (playlist.firstChild) playlist.removeChild(playlist.firstChild);

    if (!tracks.length) {
      var empty = document.createElement("li");
      empty.className = "wmp-empty";
      empty.textContent = "No tracks yet. Add MP3 files to /music, then edit js/player.js.";
      playlist.appendChild(empty);
      return;
    }

    tracks.forEach(function (track, index) {
      var item = document.createElement("li");
      var button = document.createElement("button");
      button.type = "button";
      button.textContent = (index + 1) + ". " + track.artist + " - " + track.title;
      button.addEventListener("click", function () {
        loadTrack(index, true);
      });
      item.appendChild(button);
      playlist.appendChild(item);
    });

    updatePlaylistHighlight();
  }

  function updatePlaylistHighlight() {
    var buttons = playlist.querySelectorAll("button");
    Array.prototype.forEach.call(buttons, function (button, index) {
      if (index === currentIndex) {
        button.classList.add("current");
        button.setAttribute("aria-current", "true");
      } else {
        button.classList.remove("current");
        button.removeAttribute("aria-current");
      }
    });
  }

  function loadTrack(index, autoplay) {
    if (!tracks.length) return;
    currentIndex = (index + tracks.length) % tracks.length;

    var track = tracks[currentIndex];
    audio.src = track.src;
    audio.load();

    title.textContent = track.title || "Untitled";
    artist.textContent = track.artist || "Unknown artist";
    marquee.textContent = (track.artist || "Unknown artist") + "  -  " + (track.title || "Untitled");

    if (track.cover) {
      cover.src = track.cover;
      cover.alt = "Album artwork for " + (track.title || "this track");
      cover.style.display = "block";
      disc.style.display = "none";
      cover.onerror = function () {
        cover.style.display = "none";
        disc.style.display = "block";
      };
    } else {
      cover.removeAttribute("src");
      cover.style.display = "none";
      disc.style.display = "block";
    }

    elapsed.textContent = "0:00";
    duration.textContent = "0:00";
    seek.value = 0;
    updatePlaylistHighlight();
    setStatus("READY");

    if (autoplay) startPlayback();
  }

  function startPlayback() {
    if (!tracks.length) {
      setStatus("ADD TRACKS TO THE PLAYLIST IN js/player.js");
      return;
    }
    if (currentIndex === -1) loadTrack(0, false);

    var attempt = audio.play();
    if (attempt && typeof attempt.catch === "function") {
      attempt.catch(function () {
        setStatus("COULDN'T PLAY FILE - CHECK THE MP3 PATH");
      });
    }
  }

  function playNext(autoplay) {
    if (!tracks.length) return;
    var nextIndex;

    if (shuffle && tracks.length > 1) {
      do {
        nextIndex = Math.floor(Math.random() * tracks.length);
      } while (nextIndex === currentIndex);
    } else {
      nextIndex = currentIndex + 1;
      if (nextIndex >= tracks.length) {
        if (repeatMode === "all") nextIndex = 0;
        else {
          setStatus("END OF PLAYLIST");
          audio.pause();
          return;
        }
      }
    }
    loadTrack(nextIndex, autoplay);
  }

  playButton.addEventListener("click", function () {
    if (audio.paused) startPlayback();
    else audio.pause();
  });

  stopButton.addEventListener("click", function () {
    audio.pause();
    audio.currentTime = 0;
    seek.value = 0;
    elapsed.textContent = "0:00";
    setStatus("STOPPED");
  });

  previousButton.addEventListener("click", function () {
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    loadTrack(currentIndex <= 0 ? tracks.length - 1 : currentIndex - 1, true);
  });

  nextButton.addEventListener("click", function () {
    playNext(true);
  });

  shuffleButton.addEventListener("click", function () {
    shuffle = !shuffle;
    shuffleButton.classList.toggle("active", shuffle);
    shuffleButton.setAttribute("aria-pressed", shuffle ? "true" : "false");
    setStatus(shuffle ? "SHUFFLE ON" : "SHUFFLE OFF");
  });

  repeatButton.addEventListener("click", function () {
    repeatMode = repeatMode === "off" ? "all" : (repeatMode === "all" ? "one" : "off");
    repeatButton.textContent = "REP: " + repeatMode.toUpperCase();
    repeatButton.classList.toggle("active", repeatMode !== "off");
    repeatButton.setAttribute("aria-pressed", repeatMode !== "off" ? "true" : "false");
    setStatus("REPEAT " + repeatMode.toUpperCase());
  });

  seek.addEventListener("input", function () {
    if (isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = (Number(seek.value) / 1000) * audio.duration;
    }
  });

  volume.addEventListener("input", function () {
    audio.volume = Number(volume.value);
  });

  audio.addEventListener("loadedmetadata", function () {
    duration.textContent = formatTime(audio.duration);
  });

  audio.addEventListener("timeupdate", function () {
    if (isFinite(audio.duration) && audio.duration > 0) {
      seek.value = Math.round((audio.currentTime / audio.duration) * 1000);
      elapsed.textContent = formatTime(audio.currentTime);
      duration.textContent = formatTime(audio.duration);
    }
  });

  audio.addEventListener("play", function () {
    player.classList.add("is-playing");
    playButton.textContent = "Ⅱ PAUSE";
    setStatus("PLAYING");
  });

  audio.addEventListener("pause", function () {
    player.classList.remove("is-playing");
    playButton.textContent = "▶ PLAY";
  });

  audio.addEventListener("ended", function () {
    if (repeatMode === "one") {
      audio.currentTime = 0;
      startPlayback();
    } else {
      playNext(true);
    }
  });

  audio.addEventListener("error", function () {
    setStatus("FILE COULD NOT BE LOADED - CHECK THE PATH");
  });

  audio.volume = Number(volume.value);
  updateButtons();
  renderPlaylist();
  if (tracks.length) loadTrack(0, false);
  else setStatus("PLAYER READY - NO TRACKS LOADED");
})();