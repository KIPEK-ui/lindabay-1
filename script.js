// ============================================
// LindaBay Music Player - Web Audio API
// ============================================

// DOM Elements
const audioPlayer = document.getElementById('audioPlayer');
const fileInput = document.getElementById('fileInput');
const playPauseBtn = document.getElementById('playPauseBtn');
const skipBackBtn = document.getElementById('skipBackBtn');
const skipForwardBtn = document.getElementById('skipForwardBtn');
const volumeSlider = document.getElementById('volumeSlider');
const speedSlider = document.getElementById('speedSlider');
const progressBar = document.getElementById('progressBar');
const muteBtn = document.getElementById('muteBtn');
const loopBtn = document.getElementById('loopBtn');
const currentTimeDisplay = document.getElementById('currentTime');
const durationDisplay = document.getElementById('duration');
const fileNameDisplay = document.getElementById('fileName');
const volumeValue = document.getElementById('volumeValue');
const speedValue = document.getElementById('speedValue');
const statusMessage = document.getElementById('statusMessage');
const playerContainer = document.querySelector('.player-container');

// State Variables
let isPlaying = false;
let isMuted = false;
let loopMode = 'none'; // 'none', 'all', 'one'
let previousVolume = 70;

// ============================================
// FILE LOADING
// ============================================
fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        loadAudioFile(file);
    }
});

function loadAudioFile(file) {
    const fileURL = URL.createObjectURL(file);
    audioPlayer.src = fileURL;
    fileNameDisplay.textContent = file.name;
    updateStatus(`Loaded: ${file.name}`);
    
    // Reset playback
    audioPlayer.currentTime = 0;
    isPlaying = false;
    updatePlayPauseButton();
    playerContainer.classList.remove('playing');
}

// ============================================
// PLAYBACK CONTROLS
// ============================================
playPauseBtn.addEventListener('click', togglePlayPause);

function togglePlayPause() {
    if (audioPlayer.src === '') {
        updateStatus('⚠️ Please load an audio file first');
        return;
    }

    if (isPlaying) {
        audioPlayer.pause();
        isPlaying = false;
        playerContainer.classList.remove('playing');
        updateStatus('Paused');
    } else {
        audioPlayer.play().catch(err => {
            updateStatus('⚠️ Error playing audio');
            console.error(err);
        });
        isPlaying = true;
        playerContainer.classList.add('playing');
        updateStatus('Playing');
    }
    
    updatePlayPauseButton();
}

function updatePlayPauseButton() {
    playPauseBtn.textContent = isPlaying ? '⏸️' : '▶️';
    playPauseBtn.setAttribute('aria-pressed', isPlaying);
}

// Skip backward (10 seconds)
skipBackBtn.addEventListener('click', () => {
    if (audioPlayer.src === '') {
        updateStatus('⚠️ Please load an audio file first');
        return;
    }
    audioPlayer.currentTime = Math.max(0, audioPlayer.currentTime - 10);
    updateStatus('Skipped backward 10s');
});

// Skip forward (10 seconds)
skipForwardBtn.addEventListener('click', () => {
    if (audioPlayer.src === '') {
        updateStatus('⚠️ Please load an audio file first');
        return;
    }
    audioPlayer.currentTime = Math.min(audioPlayer.duration, audioPlayer.currentTime + 10);
    updateStatus('Skipped forward 10s');
});

// ============================================
// VOLUME CONTROL
// ============================================
volumeSlider.addEventListener('input', (e) => {
    const volume = e.target.value;
    audioPlayer.volume = volume / 100;
    volumeValue.textContent = volume + '%';
    
    // Unmute if volume > 0
    if (volume > 0 && isMuted) {
        isMuted = false;
        updateMuteButton();
    }
    
    previousVolume = volume;
});

// ============================================
// MUTE / UNMUTE
// ============================================
muteBtn.addEventListener('click', toggleMute);

function toggleMute() {
    if (audioPlayer.src === '') {
        updateStatus('⚠️ Please load an audio file first');
        return;
    }

    if (isMuted) {
        // Unmute
        audioPlayer.volume = previousVolume / 100;
        volumeSlider.value = previousVolume;
        volumeValue.textContent = previousVolume + '%';
        isMuted = false;
        updateStatus('Unmuted');
    } else {
        // Mute
        previousVolume = volumeSlider.value;
        audioPlayer.volume = 0;
        isMuted = true;
        updateStatus('Muted');
    }
    
    updateMuteButton();
}

function updateMuteButton() {
    if (isMuted) {
        muteBtn.textContent = '🔇';
        muteBtn.classList.add('active');
    } else {
        muteBtn.textContent = '🔊';
        muteBtn.classList.remove('active');
    }
}

// ============================================
// LOOP / REPEAT
// ============================================
loopBtn.addEventListener('click', toggleLoop);

function toggleLoop() {
    if (audioPlayer.src === '') {
        updateStatus('⚠️ Please load an audio file first');
        return;
    }

    if (loopMode === 'none') {
        loopMode = 'all';
        updateStatus('Loop: All');
    } else if (loopMode === 'all') {
        loopMode = 'one';
        updateStatus('Loop: One');
    } else {
        loopMode = 'none';
        updateStatus('Loop: Off');
    }
    
    updateLoopButton();
}

function updateLoopButton() {
    if (loopMode === 'none') {
        loopBtn.textContent = '🔁';
        loopBtn.classList.remove('active');
    } else if (loopMode === 'all') {
        loopBtn.textContent = '🔂';
        loopBtn.classList.add('active');
    } else {
        loopBtn.textContent = '🔂';
        loopBtn.classList.add('active');
    }
}

// ============================================
// PLAYBACK SPEED CONTROL
// ============================================
speedSlider.addEventListener('input', (e) => {
    const speed = parseFloat(e.target.value);
    audioPlayer.playbackRate = speed;
    speedValue.textContent = speed.toFixed(1) + 'x';
    updateStatus(`Speed: ${speed.toFixed(1)}x`);
});

// ============================================
// PROGRESS BAR
// ============================================
progressBar.addEventListener('input', (e) => {
    if (audioPlayer.duration) {
        const percentage = e.target.value;
        audioPlayer.currentTime = (percentage / 100) * audioPlayer.duration;
    }
});

audioPlayer.addEventListener('timeupdate', () => {
    if (audioPlayer.duration) {
        const percentage = (audioPlayer.currentTime / audioPlayer.duration) * 100;
        progressBar.value = percentage;
        updateTimeDisplay();
    }
});

// ============================================
// TIME DISPLAY
// ============================================
function updateTimeDisplay() {
    currentTimeDisplay.textContent = formatTime(audioPlayer.currentTime);
    durationDisplay.textContent = formatTime(audioPlayer.duration);
}

function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
}

// Update duration when metadata is loaded
audioPlayer.addEventListener('loadedmetadata', () => {
    durationDisplay.textContent = formatTime(audioPlayer.duration);
    progressBar.max = 100;
});

// ============================================
// AUDIO EVENTS
// ============================================
audioPlayer.addEventListener('play', () => {
    isPlaying = true;
    updatePlayPauseButton();
    playerContainer.classList.add('playing');
});

audioPlayer.addEventListener('pause', () => {
    isPlaying = false;
    updatePlayPauseButton();
    playerContainer.classList.remove('playing');
});

audioPlayer.addEventListener('ended', () => {
    if (loopMode === 'one') {
        // Repeat current song
        audioPlayer.currentTime = 0;
        audioPlayer.play();
    } else if (loopMode === 'all') {
        // Loop all - go to next or restart
        audioPlayer.currentTime = 0;
        audioPlayer.play();
    } else {
        // Stop
        isPlaying = false;
        updatePlayPauseButton();
        playerContainer.classList.remove('playing');
        updateStatus('Playback ended');
    }
});

audioPlayer.addEventListener('error', () => {
    updateStatus('⚠️ Error loading audio file');
    audioPlayer.src = '';
});

// ============================================
// KEYBOARD SHORTCUTS
// ============================================
document.addEventListener('keydown', (e) => {
    // Prevent shortcuts when typing in input
    if (e.target.tagName === 'INPUT' && e.target.type !== 'range') return;

    switch(e.code) {
        case 'Space':
            e.preventDefault();
            togglePlayPause();
            break;
        case 'ArrowLeft':
            e.preventDefault();
            skipBackBtn.click();
            break;
        case 'ArrowRight':
            e.preventDefault();
            skipForwardBtn.click();
            break;
        case 'ArrowUp':
            e.preventDefault();
            volumeSlider.value = Math.min(100, parseInt(volumeSlider.value) + 5);
            volumeSlider.dispatchEvent(new Event('input'));
            break;
        case 'ArrowDown':
            e.preventDefault();
            volumeSlider.value = Math.max(0, parseInt(volumeSlider.value) - 5);
            volumeSlider.dispatchEvent(new Event('input'));
            break;
        case 'KeyM':
            e.preventDefault();
            toggleMute();
            break;
        case 'KeyL':
            e.preventDefault();
            toggleLoop();
            break;
    }
});

// ============================================
// UTILITY FUNCTIONS
// ============================================
function updateStatus(message) {
    statusMessage.textContent = '✨ ' + message;
}

// Initialize
updatePlayPauseButton();
updateMuteButton();
updateLoopButton();
volumeValue.textContent = volumeSlider.value + '%';
speedValue.textContent = parseFloat(speedSlider.value).toFixed(1) + 'x';

console.log('🎵 LindaBay Music Player loaded successfully!');
console.log('📝 Keyboard shortcuts:');
console.log('  Space - Play/Pause');
console.log('  ← → - Skip backward/forward');
console.log('  ↑ ↓ - Volume up/down');
console.log('  M - Mute/Unmute');
console.log('  L - Loop toggle');
