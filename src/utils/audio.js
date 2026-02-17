export const AudioEngine = {
    ctx: null,
    
    init() {
        try {
            if (!this.ctx) {
                this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            }
            if (this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
        } catch (e) {
            console.error("Audio init failed", e);
        }
    },

    playTone(freq, type, duration, volume = 0.2) {
        if (!this.ctx || this.ctx.state === 'suspended') {
            this.init();
        }
        if (!this.ctx) return;

        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            gain.gain.setValueAtTime(volume, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch (e) {}
    },

    sfx: {
        hover: () => AudioEngine.playTone(400, 'sine', 0.05, 0.1),
        click: () => AudioEngine.playTone(600, 'square', 0.1, 0.2),
        // Attack sounds
        lightAtk: () => {
            AudioEngine.playTone(300, 'sawtooth', 0.1, 0.3);
            setTimeout(() => AudioEngine.playTone(400, 'sawtooth', 0.05, 0.2), 50);
        },
        heavyAtk: () => {
            AudioEngine.playTone(150, 'sawtooth', 0.3, 0.5);
            AudioEngine.playTone(100, 'square', 0.2, 0.3);
        },
        damage: () => {
            AudioEngine.playTone(100, 'triangle', 0.2, 0.4);
            AudioEngine.playTone(60, 'sawtooth', 0.3, 0.3);
        },
        error: () => AudioEngine.playTone(80, 'sawtooth', 0.4, 0.4),
        win: () => {
            AudioEngine.playTone(440, 'triangle', 0.2, 0.3);
            setTimeout(() => AudioEngine.playTone(554, 'triangle', 0.2, 0.3), 100);
            setTimeout(() => AudioEngine.playTone(659, 'triangle', 0.4, 0.3), 200);
        },
        type: () => AudioEngine.playTone(800, 'sine', 0.01, 0.05),
        tick: () => AudioEngine.playTone(1200, 'sine', 0.02, 0.1)
    }
};
