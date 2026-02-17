import { AudioEngine } from './audio.js';
import { PANELISTS, CARDS, ICONS } from './data.js';

export const game = {
    player: { hp: 100, maxHp: 100, mp: 5, maxMp: 10 },
    panel: [], // Current active panel of 3
    currentPanelistIdx: 0,
    hand: [],
    currentQ: null,
    round: 1,
    typewriterTimer: null,

    init() {
        AudioEngine.init();
        document.getElementById('start-modal').style.display = 'none';
        
        // Randomly pick 3 panelists from DB and clone them
        this.panel = [...PANELISTS]
            .sort(() => Math.random() - 0.5)
            .slice(0, 3)
            .map(p => ({
                ...p,
                hp: 100,
                maxHp: 100,
                activeQuestions: [...p.questions].sort(() => Math.random() - 0.5)
            }));
        
        this.currentPanelistIdx = 0;
        this.renderPanelRow();
        this.nextTurn();
    },

    renderPanelRow() {
        const row = document.getElementById('panel-row');
        row.innerHTML = '';
        
        this.panel.forEach((p, idx) => {
            const el = document.createElement('div');
            el.id = `panelist-${idx}`;
            el.className = `panelist ${idx === this.currentPanelistIdx ? 'active' : ''} ${p.hp <= 0 ? 'defeated' : ''}`;
            
            el.innerHTML = `
                <div class="panelist-sprite">${p.sprite}</div>
                <div class="panelist-info">
                    <h3>${p.name}</h3>
                    <small>${p.title}</small>
                    <div class="enemy-stats">
                        <div class="hp-bar enemy-hp" id="hp-bar-${idx}" style="width: ${p.hp}%"></div>
                    </div>
                </div>
            `;
            row.appendChild(el);
        });
    },

    nextTurn() {
        // Win Condition
        if (this.panel.every(p => p.hp <= 0)) {
            this.victory();
            return;
        }

        // Loss Condition
        if (this.player.hp <= 0) {
            this.gameOver();
            return;
        }

        // Check if current panelist is defeated
        const current = this.panel[this.currentPanelistIdx];
        if (current.hp <= 0 && this.currentPanelistIdx < this.panel.length - 1) {
            this.currentPanelistIdx++;
            this.renderPanelRow();
            this.spawnText("NEXT PANELIST", "gold");
            setTimeout(() => this.nextTurn(), 1000);
            return;
        }

        // Restore MP
        this.player.mp = Math.min(this.player.maxMp, this.player.mp + 3);
        
        // Pick question from current panelist
        const p = this.panel[this.currentPanelistIdx];
        if (p.activeQuestions.length === 0) {
            // Refill questions if they lasted this long
            p.activeQuestions = [...p.questions].sort(() => Math.random() - 0.5);
        }
        this.currentQ = p.activeQuestions.pop();

        this.renderUI();
        this.typeWriter(this.currentQ.text);
        this.drawHand();
    },

    renderUI() {
        document.getElementById('hp-bar').style.width = `${this.player.hp}%`;
        document.getElementById('hp-val').innerText = this.player.hp;
        document.getElementById('mp-bar').style.width = `${(this.player.mp / this.player.maxMp) * 100}%`;
        document.getElementById('mp-val').innerText = `${this.player.mp}/${this.player.maxMp}`;
        
        // Update current panelist's health bar in row
        const bar = document.getElementById(`hp-bar-${this.currentPanelistIdx}`);
        if (bar) bar.style.width = `${this.panel[this.currentPanelistIdx].hp}%`;

        document.getElementById('q-icon').innerText = ICONS[this.currentQ.type] || '❓';
    },

    drawHand(guaranteeId = null) {
        this.hand = [];
        const deck = [...CARDS];
        
        if (guaranteeId) {
            const target = deck.find(c => c.id === guaranteeId);
            if (target) this.hand.push(target);
        }

        while (this.hand.length < 4) {
            const r = deck[Math.floor(Math.random() * deck.length)];
            if (!this.hand.some(c => c.id === r.id)) {
                this.hand.push(r);
            } else if (deck.length <= 4) {
                 this.hand.push(r);
            }
        }
        this.renderHand();
    },

    renderHand() {
        const container = document.getElementById('hand');
        container.innerHTML = '';
        
        this.hand.forEach((card, idx) => {
            const el = document.createElement('div');
            const isMatch = card.id === this.currentQ.weakness;
            
            el.className = `card ${isMatch ? 'match' : ''}`;
            el.onclick = () => this.playCard(idx);
            
            if (this.player.mp < card.cost) el.style.opacity = '0.5';

            el.innerHTML = `
                <div class="card-cost">${card.cost}</div>
                <div class="card-title">${card.name}</div>
                <div class="card-type">${ICONS[card.type] || '🃏'}</div>
                <div class="card-desc">${card.desc}</div>
            `;
            container.appendChild(el);
        });
    },

    typeWriter(text) {
        const el = document.getElementById('q-text');
        el.innerHTML = '';
        let i = 0;
        const speed = 20;
        
        if (this.typewriterTimer) clearInterval(this.typewriterTimer);

        this.typewriterTimer = setInterval(() => {
            if (i < text.length) {
                el.innerHTML += text.charAt(i);
                i++;
                if (i % 3 === 0) AudioEngine.sfx.type();
            } else {
                clearInterval(this.typewriterTimer);
            }
        }, speed);
    },

    playCard(idx) {
        const card = this.hand[idx];
        
        if (this.player.mp < card.cost) {
            AudioEngine.sfx.error();
            this.shakeCamera(0.2);
            return;
        }

        this.player.mp -= card.cost;
        AudioEngine.sfx.click();

        if (card.special) {
            this.startMinigame(card.special, card.dmg);
        } else {
            let dmg = card.dmg || 0;
            
            if (card.id === this.currentQ.weakness) {
                dmg *= 2;
                this.spawnText("PERFECT ANSWER!", "#22c55e");
                AudioEngine.sfx.win();
            } else if (card.type === this.currentQ.type) {
                dmg *= 1.2;
            } else if (!card.heal) {
                dmg *= 0.5;
                this.spawnText("VAGUE...", "#f59e0b");
            }

            if (card.heal) {
                this.player.hp = Math.min(100, this.player.hp + card.heal);
                this.spawnText("RECOVERED", "#3b82f6");
            }

            this.damageEnemy(dmg);
            setTimeout(() => this.enemyAttack(), 1000);
        }
    },

    damageEnemy(amount) {
        if (amount <= 0) return;
        const current = this.panel[this.currentPanelistIdx];
        current.hp -= amount;
        
        this.shakeCamera(0.3);
        AudioEngine.sfx.attack();
        
        this.renderUI();
    },

    enemyAttack() {
        const current = this.panel[this.currentPanelistIdx];
        if (current.hp <= 0) {
            this.nextTurn();
            return;
        }

        const dmg = 8 + Math.floor(Math.random() * 8);
        this.player.hp -= dmg;
        
        this.shakeCamera(0.5);
        this.spawnText(`-${dmg} HP`, "red");
        AudioEngine.sfx.error();
        
        setTimeout(() => this.nextTurn(), 1500);
    },

    shakeCamera(intensity) {
        document.body.classList.add('camera-shake');
        setTimeout(() => document.body.classList.remove('camera-shake'), 400);
    },

    spawnText(msg, color) {
        const el = document.createElement('div');
        el.className = 'float-text';
        el.innerText = msg;
        el.style.color = color;
        el.style.left = '50%';
        el.style.top = '40%';
        el.style.marginLeft = '-100px';
        document.getElementById('fx').appendChild(el);
        setTimeout(() => el.remove(), 1200);
    },

    victory() {
        alert("🎉 DEFENSE SUCCESSFUL! You are now a Master of Information Technology.");
        location.reload();
    },

    gameOver() {
        alert("❌ DEFENSE FAILED. The panel requested major revisions.");
        location.reload();
    },

    consultAdvisor() {
        if (this.player.mp < 4) {
            alert("Not enough Cognitive Load! Needs 4 MP.");
            return;
        }
        this.player.mp -= 4;
        AudioEngine.sfx.win();
        this.drawHand(this.currentQ.weakness);
        this.renderUI();
        this.spawnText("ADVISOR CALLED", "#3b82f6");
    },

    startMinigame(type, dmg) {
        const modal = document.getElementById('minigame-modal');
        modal.innerHTML = '';
        modal.style.display = 'flex';

        if (type === 'heatmap') {
            modal.innerHTML = `
                <h2 style="color:var(--primary)">PROVE YOUR LOGIC</h2>
                <p>Where does the XS model look? (Click the Lesion, NOT the Grass)</p>
                <div class="scan-grid">
                    <div class="scan-cell" id="mg-correct">TARGET: ROT<br>(Correct)</div>
                    <div class="scan-cell mg-wrong">BACKGROUND<br>(Trap)</div>
                    <div class="scan-cell mg-wrong">HEALTHY LEAF</div>
                    <div class="scan-cell mg-wrong">SKY</div>
                </div>
            `;
            document.getElementById('mg-correct').onclick = () => this.resolveMinigame(true, dmg);
            modal.querySelectorAll('.mg-wrong').forEach(el => {
                el.onclick = () => this.resolveMinigame(false, 0);
            });
        } else if (type === 'arch') {
            modal.innerHTML = `
                <h2 style="color:var(--mana)">ASSEMBLE ARCHITECTURE</h2>
                <p>Order the MobileViTv3 Block components:</p>
                <div style="display:flex; gap:10px;">
                    <button class="btn mg-opt" data-correct="false">Global -> Local</button>
                    <button class="btn mg-opt" data-correct="true">Local -> Global -> Fuse</button>
                    <button class="btn mg-opt" data-correct="false">Fuse -> Local</button>
                </div>
            `;
            modal.querySelectorAll('.mg-opt').forEach(btn => {
                btn.onclick = () => {
                    const isCorrect = btn.getAttribute('data-correct') === 'true';
                    this.resolveMinigame(isCorrect, isCorrect ? dmg : 0);
                };
            });
        }
    },

    resolveMinigame(success, dmg) {
        document.getElementById('minigame-modal').style.display = 'none';
        if (success) {
            AudioEngine.sfx.win();
            this.spawnText("VISUAL PROOF!", "gold");
            this.damageEnemy(dmg);
            setTimeout(() => this.nextTurn(), 1000);
        } else {
            AudioEngine.sfx.error();
            this.spawnText("FAILED!", "red");
            setTimeout(() => this.enemyAttack(), 500);
        }
    }
};

window.game = game;
