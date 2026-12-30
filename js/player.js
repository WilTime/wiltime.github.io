/*
 * WilTime Radio
 * Put your own audio files in /music and add them to songsList.
 * Example:
 * { name: "Heart-Shaped Box", artist: "Nirvana", src: "music/heart-shaped-box.mp3",
 *   cover: "images/album-covers/in-utero.jpg" }
 */
(function () {
  "use strict";

  // Add tracks here. File paths are relative to index.html.
  var songsList = [
    // { name: "Song Title", artist: "Artist Name", src: "music/song-name.mp3", cover: "images/album-covers/cover.jpg" }
  ];

  var player = document.getElementById("wiltime-player");
  if (!player) return;

  var audio = document.getElementById("radio-audio");
  var artistName = document.getElementById("radio-artist");
  var songName = document.getElementById("radio-song");
  var cover = document.getElementById("radio-cover");
  var disk = document.getElementById("radio-disk");
  var playButton = document.getElementById("radio-play");
  var prevButton = document.getElementById("radio-prev");
  var nextButton = document.getElementById("radio-next");
  var progress = document.getElementById("radio-progress");
  var currentTimeLabel = document.getElementById("radio-current-time");
  var durationLabel = document.getElementById("radio-duration");
  var shuffleButton = document.getElementById("radio-shuffle");
  var repeatButton = document.getElementById("radio-repeat");
  var playlistButton = document.getElementById("radio-playlist-toggle");
  var playlistPanel = document.getElementById("radio-playlist");
  var playlistItems = document.getElementById("radio-playlist-items");
  var trackCount = document.getElementById("radio-track-count");
  var status = document.getElementById("radio-status");

  var currentSong = -1;
  var playing = false;
  var shuffle = false;
  var repeatMode = "off"; // off, all, one

  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) return "0:00";
    var minutes = Math.floor(seconds / 60);
    var secs = Math.floor(seconds % 60);
    return minutes + ":" + (secs < 10 ? "0" : "") + secs;
  }

  function setStatus(message) {
    status.textContent = message;
  }

  function updateControls() {
    var hasSongs = songsList.length > 0;
    playButton.disabled = !hasSongs;
    prevButton.disabled = !hasSongs;
    nextButton.disabled = !hasSongs;
    progress.disabled = !hasSongs;
    shuffleButton.disabled = !hasSongs;
    repeatButton.disabled = !hasSongs;
  }

  function updatePlaylistSelection() {
    var buttons = playlistItems.querySelectorAll("button");
    Array.prototype.forEach.call(buttons, function (button, index) {
      var selected = index === currentSong;
      button.classList.toggle("current", selected);
      if (selected) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
  }

  function renderPlaylist() {
    trackCount.textContent = songsList.length + (songsList.length === 1 ? " TRACK" : " TRACKS");
    while (playlistItems.firstChild) playlistItems.removeChild(playlistItems.firstChild);

    if (!songsList.length) {
      var empty = document.createElement("li");
      empty.className = "radio-empty";
      empty.textContent = "The playlist is empty. Add MP3 files to /music, then add them to js/player.js.";
      playlistItems.appendChild(empty);
      return;
    }

    songsList.forEach(function (track, index) {
      var item = document.createElement("li");
      var button = document.createElement("button");
      button.type = "button";
      button.textContent = (index + 1) + ". " + (track.artist || "Unknown artist") + " - " + (track.name || "Untitled");
      button.addEventListener("click", function () {
        loadSong(index, true);
      });
      item.appendChild(button);
      playlistItems.appendChild(item);
    });

    updatePlaylistSelection();
  }

  function loadSong(index, autoplay) {
    if (!songsList.length) return;
    currentSong = (index + songsList.length) % songsList.length;

    var track = songsList[currentSong];
    audio.src = track.src;
    audio.load();

    artistName.textContent = track.artist || "Unknown artist";
    songName.textContent = track.name || "Untitled";
    currentTimeLabel.textContent = "0:00";
    durationLabel.textContent = "0:00";
    progress.value = 0;

    if (track.cover) {
      cover.src = track.cover;
      cover.alt = "Album artwork for " + (track.name || "this song");
      cover.style.display = "block";
      cover.onerror = function () {
        cover.style.display = "none";
      };
    } else {
      cover.removeAttribute("src");
      cover.alt = "";
      cover.style.display = "none";
    }

    updatePlaylistSelection();
    setStatus("READY");
    if (autoplay) startPlayback();
  }

  function startPlayback() {
    if (!songsList.length) {
      setStatus("ADD SONGS TO js/player.js");
      return;
    }
    if (currentSong < 0) loadSong(0, false);

    var result = audio.play();
    if (result && typeof result.catch === "function") {
      result.catch(function () {
        setStatus("COULDN'T PLAY THIS FILE - CHECK THE MP3 PATH");
      });
    }
  }

  function chooseNextIndex() {
    if (shuffle && songsList.length > 1) {
      var next;
      do {
        next = Math.floor(Math.random() * songsList.length);
      } while (next === currentSong);
      return next;
    }
    return currentSong + 1;
  }

  function nextSong(autoplay) {
    if (!songsList.length) return;
    var next = chooseNextIndex();

    if (next >= songsList.length) {
      if (repeatMode === "all") next = 0;
      else {
        audio.pause();
        audio.currentTime = 0;
        progress.value = 0;
        setStatus("END OF PLAYLIST");
        return;
      }
    }
    loadSong(next, autoplay);
  }

  function previousSong() {
    if (!songsList.length) return;
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    loadSong(currentSong <= 0 ? songsList.length - 1 : currentSong - 1, true);
  }

  playButton.addEventListener("click", function () {
    if (audio.paused) startPlayback();
    else audio.pause();
  });

  prevButton.addEventListener("click", previousSong);
  nextButton.addEventListener("click", function () { nextSong(true); });

  progress.addEventListener("input", function () {
    if (isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = (Number(progress.value) / 1000) * audio.duration;
    }
  });

  shuffleButton.addEventListener("click", function () {
    shuffle = !shuffle;
    shuffleButton.setAttribute("aria-pressed", shuffle ? "true" : "false");
    setStatus(shuffle ? "SHUFFLE ON" : "SHUFFLE OFF");
  });

  repeatButton.addEventListener("click", function () {
    repeatMode = repeatMode === "off" ? "all" : (repeatMode === "all" ? "one" : "off");
    repeatButton.textContent = "REPEAT: " + repeatMode.toUpperCase();
    repeatButton.setAttribute("aria-pressed", repeatMode !== "off" ? "true" : "false");
    setStatus("REPEAT " + repeatMode.toUpperCase());
  });

  playlistButton.addEventListener("click", function () {
    var willOpen = playlistPanel.hidden;
    playlistPanel.hidden = !willOpen;
    playlistButton.setAttribute("aria-expanded", willOpen ? "true" : "false");
  });

  audio.addEventListener("loadedmetadata", function () {
    durationLabel.textContent = formatTime(audio.duration);
  });

  audio.addEventListener("timeupdate", function () {
    if (isFinite(audio.duration) && audio.duration > 0) {
      progress.value = Math.round((audio.currentTime / audio.duration) * 1000);
      currentTimeLabel.textContent = formatTime(audio.currentTime);
      durationLabel.textContent = formatTime(audio.duration);
    }
  });

  audio.addEventListener("play", function () {
    playing = true;
    disk.classList.add("is-playing");
    playButton.textContent = "Ⅱ";
    playButton.setAttribute("aria-label", "Pause");
    setStatus("NOW PLAYING");
  });

  audio.addEventListener("pause", function () {
    playing = false;
    disk.classList.remove("is-playing");
    playButton.textContent = "▶";
    playButton.setAttribute("aria-label", "Play");
  });

  audio.addEventListener("ended", function () {
    if (repeatMode === "one") {
      audio.currentTime = 0;
      startPlayback();
    } else {
      nextSong(true);
    }
  });

  audio.addEventListener("error", function () {
    setStatus("FILE COULD NOT BE LOADED - CHECK THE PATH");
  });

  updateControls();
  renderPlaylist();
  if (songsList.length) loadSong(0, false);
  else setStatus("RADIO READY - NO SONGS LOADED");
})();