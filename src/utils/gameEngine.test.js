import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GameEngine } from './gameEngine';
import { PANELISTS, CARDS } from '../data/gameData';

describe('GameEngine', () => {
    it('creates initial state correctly', () => {
        const state = GameEngine.createInitialState('EASY');
        expect(state.gameState).toBe('PLAYING');
        expect(state.panel.length).toBe(3);
        expect(state.hand.length).toBe(3);
        expect(state.player.hp).toBe(100);
        expect(state.player.mp).toBe(5);
    });

    it('handles playing a card correctly (not a weakness)', () => {
        const initialState = GameEngine.createInitialState('EASY');
        // Force currentQ to have a known weakness
        initialState.currentQ = { weakness: 'not-this-one', dmg: 10 };
        initialState.hand[0] = { id: 'test-card', cost: 1, dmg: 10 };
        
        const nextState = GameEngine.playCard(initialState, 0);
        
        expect(nextState.player.mp).toBe(initialState.player.mp - 1);
        expect(nextState.hand.length).toBe(initialState.hand.length - 1);
        expect(nextState.lastAction.type).toBe('NORMAL');
    });

    it('handles playing a weakness card (Critical hit)', () => {
        const initialState = GameEngine.createInitialState('EASY');
        initialState.currentQ = { weakness: 'stratified', response: 'Great point!' };
        initialState.hand[0] = { id: 'stratified', cost: 1, dmg: 10 };
        
        const nextState = GameEngine.playCard(initialState, 0);
        
        expect(nextState.lastAction.type).toBe('CRITICAL');
        expect(nextState.lastAction.dmg).toBe(25); // 10 * 2.5
        expect(nextState.lastAction.response).toBe('Great point!');
    });

    it('blocks playing card if not enough focus (MP)', () => {
        const initialState = GameEngine.createInitialState('EASY');
        initialState.player.mp = 0;
        initialState.hand[0] = { cost: 1 };
        
        const nextState = GameEngine.playCard(initialState, 0);
        
        expect(nextState.lastAction.type).toBe('ERROR');
        expect(nextState.lastAction.msg).toBe('NO FOCUS');
    });

    it('handles enemy attack', () => {
        const initialState = GameEngine.createInitialState('EASY');
        const nextState = GameEngine.enemyAttack(initialState);
        
        expect(nextState.player.hp).toBeLessThan(100);
        expect(nextState.lastAction.type).toBe('ENEMY_ATTACK');
    });

    it('handles hand cycling', () => {
        const initialState = GameEngine.createInitialState('EASY');
        initialState.player.mp = 2;
        
        const nextState = GameEngine.cycleHand(initialState);
        
        expect(nextState.player.mp).toBe(0);
        expect(nextState.hand.length).toBe(3);
        expect(nextState.lastAction.type).toBe('CYCLE');
    });

    it('detects win condition', () => {
        const initialState = GameEngine.createInitialState('EASY');
        initialState.panel.forEach(p => p.hp = 0);
        
        const nextState = GameEngine.calculateNextTurn(initialState);
        expect(nextState.gameState).toBe('WON');
    });

    it('detects loss condition', () => {
        const initialState = GameEngine.createInitialState('EASY');
        initialState.player.hp = 0;
        
        const nextState = GameEngine.calculateNextTurn(initialState);
        expect(nextState.gameState).toBe('LOST');
    });
});
