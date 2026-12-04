// js/audio.js
class SoundManager {
    constructor() {
        this.ctx = null;
        this.muted = false;
        this.musicTimer = null;
        this.musicPlaying = false;
        this.musicStep = 0;

        // Yumuşak gece müzik kutusu melodisi (Hz)
        this.melody = [
            523.25, 659.25, 783.99, 987.77,
            880.00, 783.99, 659.25, 0,
            587.33, 659.25, 783.99, 1046.50,
            987.77, 783.99, 659.25, 0,
            440.00, 523.25, 659.25, 880.00,
            783.99, 659.25, 587.33, 0,
            523.25, 587.33, 659.25, 783.99,
            659.25, 523.25, 0, 0
        ];

        this.bass = [
            261.63, 0, 0, 0,
            220.00, 0, 0, 0,
            196.00, 0, 0, 0,
            261.63, 0, 0, 0,
            220.00, 0, 0, 0,
            174.61, 0, 0, 0,
            196.00, 0, 0, 0,
            261.63, 0, 0, 0
        ];
    }

    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            try {
                this.ctx = new AudioCtx();
            } catch (e) {
                return;
            }
        }
        if (this.ctx && this.ctx.state === "suspended") {
            this.ctx.resume().catch(() => { });
        }
    }

    toggleMute() {
        this.init();
        this.muted = !this.muted;
        if (this.muted) {
            this.stopMusic();
        } else {
            this.startMusic();
        }
        return this.muted;
    }

    _playMusicBoxNote(freq, duration, volume = 0.035, type = "sine") {
        if (!this.ctx || this.muted || !freq) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(volume, now + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + duration + 0.03);
    }

    startMusic() {
        if (this.muted || this.musicPlaying) return;
        this.init();
        if (!this.ctx) return;

        this.musicPlaying = true;
        const playStep = () => {
            if (this.muted || !this.musicPlaying) return;
            if (!this.ctx || this.ctx.state === "suspended") return;

            const idx = this.musicStep % this.melody.length;
            const note = this.melody[idx];
            const bassNote = this.bass[idx];

            if (note > 0) {
                this._playMusicBoxNote(note, 0.85, 0.028, "sine");
                this._playMusicBoxNote(note * 2, 0.45, 0.009, "triangle");
            }
            if (bassNote > 0) {
                this._playMusicBoxNote(bassNote, 1.4, 0.018, "sine");
            }

            this.musicStep = (this.musicStep + 1) % this.melody.length;
        };

        playStep();
        this.musicTimer = setInterval(playStep, 480);
    }

    stopMusic() {
        if (this.musicTimer) {
            clearInterval(this.musicTimer);
            this.musicTimer = null;
        }
        this.musicPlaying = false;
    }

    playJump(isDouble = false) {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = isDouble ? "triangle" : "sine";

        if (isDouble) {
            osc.frequency.setValueAtTime(420, now);
            osc.frequency.exponentialRampToValueAtTime(840, now + 0.14);
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(0.1, now + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
        } else {
            osc.frequency.setValueAtTime(270, now);
            osc.frequency.exponentialRampToValueAtTime(540, now + 0.13);
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(0.09, now + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        }

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.21);

        if (isDouble) {
            const shimmer = this.ctx.createOscillator();
            const sGain = this.ctx.createGain();
            shimmer.type = "sine";
            shimmer.frequency.setValueAtTime(987.77, now + 0.04);
            shimmer.frequency.exponentialRampToValueAtTime(1318.51, now + 0.16);

            sGain.gain.setValueAtTime(0.0001, now + 0.04);
            sGain.gain.linearRampToValueAtTime(0.045, now + 0.06);
            sGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

            shimmer.connect(sGain);
            sGain.connect(this.ctx.destination);

            shimmer.start(now + 0.04);
            shimmer.stop(now + 0.22);
        }
    }

    playStar() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const notes = [1046.5, 1318.51, 1567.98];

        notes.forEach((freq, i) => {
            const t = now + i * 0.045;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = i === 2 ? "triangle" : "sine";
            osc.frequency.setValueAtTime(freq, t);

            gain.gain.setValueAtTime(0.0001, t);
            gain.gain.linearRampToValueAtTime(0.085, t + 0.012);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(t);
            osc.stop(t + 0.34);
        });
    }

    playSpring() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.exponentialRampToValueAtTime(620, now + 0.1);
        osc.frequency.exponentialRampToValueAtTime(980, now + 0.26);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.11, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.34);
    }

    playCheckpoint() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const notes = [523.25, 659.25, 783.99, 1046.5];

        notes.forEach((freq, i) => {
            const t = now + i * 0.075;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, t);

            gain.gain.setValueAtTime(0.0001, t);
            gain.gain.linearRampToValueAtTime(0.08, t + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(t);
            osc.stop(t + 0.48);
        });
    }

    playPortal() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98];

        notes.forEach((freq, i) => {
            const t = now + i * 0.085;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = i % 2 === 0 ? "sine" : "triangle";
            osc.frequency.setValueAtTime(freq, t);

            gain.gain.setValueAtTime(0.0001, t);
            gain.gain.linearRampToValueAtTime(0.09, t + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.72);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(t);
            osc.stop(t + 0.75);
        });
    }

    playFirework() {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;

        // Patlama bas vuruşu
        const boom = this.ctx.createOscillator();
        const boomGain = this.ctx.createGain();
        boom.type = "sine";
        boom.frequency.setValueAtTime(150, now);
        boom.frequency.exponentialRampToValueAtTime(38, now + 0.28);

        boomGain.gain.setValueAtTime(0.001, now);
        boomGain.gain.linearRampToValueAtTime(0.14, now + 0.012);
        boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

        boom.connect(boomGain);
        boomGain.connect(this.ctx.destination);
        boom.start(now);
        boom.stop(now + 0.36);

        // Kıvılcım ve çıtırtı gürültüsü
        const duration = 0.55;
        const bufferSize = Math.floor(this.ctx.sampleRate * duration);
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            const env = Math.pow(1 - i / bufferSize, 1.6);
            data[i] = (Math.random() * 2 - 1) * env;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(1900, now);
        filter.frequency.exponentialRampToValueAtTime(650, now + duration);
        filter.Q.setValueAtTime(0.8, now);

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.001, now);
        noiseGain.gain.linearRampToValueAtTime(0.11, now + 0.015);
        noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(this.ctx.destination);

        noise.start(now);
        noise.stop(now + duration + 0.02);

        // Üst kıvılcım çınlamaları
        const sparkles = [1174.66, 1567.98, 2093.0];
        sparkles.forEach((freq, i) => {
            const t = now + 0.05 + i * 0.06;
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, t);
            g.gain.setValueAtTime(0.0001, t);
            g.gain.linearRampToValueAtTime(0.032, t + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
            osc.connect(g);
            g.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.24);
        });
    }
}

const audio = new SoundManager();