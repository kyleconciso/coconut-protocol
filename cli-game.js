import readline from 'readline';
import { GameEngine } from './src/utils/gameEngine.js';

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

let state = null;

const log = (msg, color = '\x1b[37m') => console.log(`${color}${msg}\x1b[0m`);

const init = async () => {
    console.clear();
    log("=== THE COCONUT PROTOCOL: CLI DEBUGGER ===", '\x1b[36m');
    log("1: EASY (Undergrad) | 2: MEDIUM (Master's) | 3: HARD (Ph.D.)", '\x1b[90m');
    
    rl.question('\nSelect Difficulty (1-3): ', (input) => {
        const diffs = ['EASY', 'MEDIUM', 'HARD'];
        const choice = parseInt(input) - 1;
        state = GameEngine.createInitialState(diffs[choice] || 'MEDIUM');
        renderUI();
    });
};

const renderUI = () => {
    if (state.gameState === 'WON') return endGame(true);
    if (state.gameState === 'LOST') return endGame(false);

    const active = state.panel[state.currentPanelistIdx];
    
    console.log("\n" + "=".repeat(60));
    log(`PANELIST: ${active.name} (${active.title})`, '\x1b[35m');
    log(`HP: [${"█".repeat(Math.floor(active.hp/10))}${"-".repeat(Math.floor((active.maxHp-active.hp)/10))}] ${active.hp}/${active.maxHp}`, '\x1b[31m');
    console.log("-".repeat(60));
    log(`QUESTION: "${state.currentQ.text}"`, '\x1b[37m');
    log(`[DEBUG] Weakness ID: ${state.currentQ.weakness}`, '\x1b[90m');
    console.log("-".repeat(60));
    log(`PLAYER: CREDIBILITY ${state.player.hp}/100 | FOCUS ${state.player.mp}/5`, '\x1b[36m');
    console.log("\nYOUR HAND:");
    state.hand.forEach((c, i) => {
        log(`${i + 1}: [${c.id}] ${c.name} (Cost: ${c.cost})`, '\x1b[32m');
    });
    log(`8: CYCLE (Cost: 1) - Redraw hand (Current Deck: ${state.deck.length} cards left)`);
    
    askMove();
};

const askMove = () => {
    rl.question('\nChoose action (1-8): ', (input) => {
        const choice = parseInt(input);
        
        if (choice >= 1 && choice <= state.hand.length) {
            handlePlayCard(choice - 1);
        } else if (choice === 8) {
            handleCycle();
        } else {
            log("Invalid choice.", '\x1b[31m');
            askMove();
        }
    });
};

const handlePlayCard = (idx) => {
    state = GameEngine.playCard(state, idx);
    
    if (state.lastAction.type === 'ERROR') {
        log(`!!! ${state.lastAction.msg} !!!`, '\x1b[31m');
        // Let enemy attack anyway to avoid softlock
        setTimeout(() => {
            log("\nSilence is an admission of weakness! Panelist attacks!", '\x1b[31m');
            state = GameEngine.enemyAttack(state);
            log(`-${state.lastAction.dmg} CREDIBILITY`, '\x1b[31m');
            state = GameEngine.calculateNextTurn(state);
            renderUI();
        }, 1000);
        return;
    }

    if (state.lastAction.type === 'ADVISOR') {
        log(`\nADVISOR: "Try mentioning the ${state.hand[0].name}!"`, '\x1b[33m');
        return renderUI();
    }

    log(`\n> You played: ${state.lastAction.type === 'CRITICAL' ? 'CRITICAL DEFENSE!' : 'Normal Defense'}`);
    if (state.lastAction.response) log(`RESPONSE: "${state.lastAction.response}"`, '\x1b[36m');
    log(`Dealt ${state.lastAction.dmg} damage.`, '\x1b[33m');

    setTimeout(() => {
        if (state.panel[state.currentPanelistIdx].hp <= 0) {
            state = GameEngine.calculateNextTurn(state);
            log("\n>>> PANELIST DEFEATED! Recovering Focus...", '\x1b[32m');
            renderUI();
        } else {
            state = GameEngine.enemyAttack(state);
            log(`\n${state.panel[state.currentPanelistIdx].name} counters! -${state.lastAction.dmg} CREDIBILITY`, '\x1b[31m');
            
            setTimeout(() => {
                state = GameEngine.calculateNextTurn(state);
                renderUI();
            }, 1000);
        }
    }, 1000);
};

const handleCycle = () => {
    const newState = GameEngine.cycleHand(state);
    if (newState === state) {
        log("No Focus to cycle.", '\x1b[31m');
        // Let enemy attack
        state = GameEngine.enemyAttack(state);
        log(`\n${state.panel[state.currentPanelistIdx].name} attacks while you struggle! -${state.lastAction.dmg} CREDIBILITY`, '\x1b[31m');
        state = GameEngine.calculateNextTurn(state);
        return renderUI();
    }
    state = newState;
    log("Strategy rebooted. Hand refreshed.", '\x1b[35m');
    renderUI();
};

const endGame = (win) => {
    if (win) {
        log("\n🎉 DEFENSE SUCCESSFUL! You graduated!", '\x1b[32m');
    } else {
        log("\n❌ THESIS REJECTED. Major revisions needed.", '\x1b[31m');
    }
    rl.close();
};

init();
