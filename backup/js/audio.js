export const AudioEngine = {
    ctx: null,
    
    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    },

    playTone(freq, type, duration) {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    },

    sfx: {
        hover: () => AudioEngine.playTone(400, 'sine', 0.05),
        click: () => AudioEngine.playTone(600, 'square', 0.1),
        attack: () => {
            AudioEngine.playTone(200, 'sawtooth', 0.1);
            setTimeout(() => AudioEngine.playTone(150, 'sawtooth', 0.2), 50);
        },
        error: () => AudioEngine.playTone(100, 'sawtooth', 0.3),
        win: () => {
            AudioEngine.playTone(440, 'triangle', 0.2);
            setTimeout(() => AudioEngine.playTone(554, 'triangle', 0.2), 100);
            setTimeout(() => AudioEngine.playTone(659, 'triangle', 0.4), 200);
        },
        type: () => AudioEngine.playTone(800, 'sine', 0.01)
    }
};
