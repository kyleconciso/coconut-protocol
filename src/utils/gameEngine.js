import { PANELISTS, CARDS } from '../data/gameData.js';

export const GameEngine = {
    shuffle(array) {
        const newArr = [...array];
        for (let i = newArr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
        }
        return newArr;
    },

    createInitialState(difficulty = 'EASY') {
        const hpMult = difficulty === 'HARD' ? 1.5 : difficulty === 'MEDIUM' ? 1.2 : 1.0;
        // Increased Focus Limits
        const mpMax = difficulty === 'HARD' ? 6 : difficulty === 'MEDIUM' ? 8 : 10;
        
        const selectedPanel = this.shuffle([...PANELISTS]).slice(0, 3).map(p => ({
            ...p,
            hp: Math.floor(p.hp * hpMult),
            maxHp: Math.floor(p.hp * hpMult),
            activeQuestions: this.shuffle([...p.questions])
        }));

        const fullDeck = this.shuffle([...CARDS]);
        const hand = fullDeck.slice(0, 6);
        const deck = fullDeck.slice(6);

        // Initial question selection with priority
        const active = selectedPanel[0];
        const handIds = new Set(hand.map(c => c.id));
        const preferredIdx = active.activeQuestions.findIndex(q => handIds.has(q.weakness));
        const firstQ = preferredIdx !== -1 
            ? active.activeQuestions.splice(preferredIdx, 1)[0]
            : active.activeQuestions.pop();

        return {
            gameState: 'PLAYING',
            difficulty,
            player: { hp: 100, mp: mpMax, maxMp: mpMax },
            panel: selectedPanel,
            currentPanelistIdx: 0,
            hand,
            deck,
            discard: [],
            currentQ: firstQ,
            responseText: '',
            hintActive: false, // New hint state
            lastAction: null,
            actionCount: 0
        };
    },

    playCard(state, cardIndex) {
        const card = state.hand[cardIndex];
        if (state.player.mp < card.cost) return { ...state, lastAction: { type: 'ERROR', msg: 'NO FOCUS' } };

        if (card.id === 'advisor_card') {
            return this.applyAdvisorLogic(state, cardIndex);
        }

        let newState = { ...state };
        newState.player = { ...state.player, mp: state.player.mp - card.cost };
        newState.hintActive = false; // Reset hint after playing a card
        
        const newHand = [...state.hand];
        newHand.splice(cardIndex, 1);
        newState.hand = newHand;

        let dmg = card.dmg || 0;
        const isWeakness = card.id === state.currentQ.weakness;
        
        if (isWeakness) {
            dmg *= 5.0; // Doubled from 2.5x to 5.0x
            newState.lastAction = { type: 'CRITICAL', dmg: Math.floor(dmg), response: state.currentQ.response };
        } else {
            dmg *= (state.difficulty === 'HARD' ? 0.4 : 0.8); // Doubled from 0.2/0.4
            newState.lastAction = { type: 'NORMAL', dmg: Math.floor(dmg) };
        }

        if (card.heal) {
            newState.player.hp = Math.min(100, newState.player.hp + card.heal);
        }

        const updatedPanel = [...state.panel];
        updatedPanel[state.currentPanelistIdx] = {
            ...updatedPanel[state.currentPanelistIdx],
            hp: Math.max(0, updatedPanel[state.currentPanelistIdx].hp - Math.floor(dmg))
        };
        newState.panel = updatedPanel;

        return newState;
    },

    applyAdvisorLogic(state, cardIndex) {
        const target = CARDS.find(c => c.id === state.currentQ.weakness);
        let newHand = [...state.hand];
        // Replace advisor card with counter AND activate highlight
        newHand.splice(cardIndex, 1, target);
        
        return {
            ...state,
            hand: newHand,
            player: { ...state.player, mp: state.player.mp - 4 },
            hintActive: true, // Show the purple outline now
            lastAction: { type: 'ADVISOR' }
        };
    },

    enemyAttack(state) {
        const active = state.panel[state.currentPanelistIdx];
        if (active.hp <= 0) return state;

        const baseDmg = state.difficulty === 'HARD' ? 15 : state.difficulty === 'MEDIUM' ? 10 : 6;
        const dmg = baseDmg + Math.floor(Math.random() * 4);
        
        return {
            ...state,
            player: { ...state.player, hp: Math.max(0, state.player.hp - dmg) },
            lastAction: { type: 'ENEMY_ATTACK', dmg }
        };
    },

    calculateNextTurn(state) {
        let newState = { ...state };
        if (newState.player.hp <= 0) return { ...newState, gameState: 'LOST' };
        if (newState.panel.every(p => p.hp <= 0)) return { ...newState, gameState: 'WON' };

        if (newState.panel[state.currentPanelistIdx].hp <= 0) {
            newState.currentPanelistIdx++;
        }

        const mpGain = state.difficulty === 'HARD' ? 1 : 2;
        newState.player.mp = Math.min(state.player.maxMp, state.player.mp + mpGain);

        const active = newState.panel[newState.currentPanelistIdx];
        if (active.activeQuestions.length === 0) {
            active.activeQuestions = this.shuffle([...active.questions]);
        }

        const handIds = new Set(newState.hand.map(c => c.id));
        const preferredQIndex = active.activeQuestions.findIndex(q => handIds.has(q.weakness));
        
        if (preferredQIndex !== -1) {
            newState.currentQ = active.activeQuestions.splice(preferredQIndex, 1)[0];
        } else {
            newState.currentQ = active.activeQuestions.pop();
        }

        newState.responseText = '';
        newState.hintActive = false; // Ensure hint is off for new turn
        return newState;
    },

    cycleHand(state) {
        if (state.player.mp < 1) return state;
        const fullDeck = this.shuffle([...CARDS]);
        const newHand = [];
        const seenIds = new Set();
        
        for (const card of fullDeck) {
            if (newHand.length >= 6) break;
            if (!seenIds.has(card.id)) {
                newHand.push(card);
                seenIds.add(card.id);
            }
        }

        return {
            ...state,
            hand: newHand,
            deck: fullDeck.filter(c => !seenIds.has(c.id)),
            player: { ...state.player, mp: state.player.mp - 1 },
            hintActive: false,
            lastAction: { type: 'CYCLE' },
            actionCount: state.actionCount + 1
        };
    }
};
