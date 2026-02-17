import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PANELISTS, CARDS, ICONS, NONSENSE_PHRASES } from './data/gameData';
import { AudioEngine } from './utils/audio';
import { GameEngine } from './utils/gameEngine';
import './index.css';

const TURN_TIME_MAX = 15;

const App = () => {
    const [state, setState] = useState(null);
    const [qText, setQText] = useState('');
    const [responseText, setResponseText] = useState('');
    const [explanationModal, setExplanationModal] = useState(null);
    const [lastDefendedQ, setLastDefendedQ] = useState(null);
    
    const [turnTimer, setTurnTimer] = useState(TURN_TIME_MAX);
    const [floatTexts, setFloatTexts] = useState([]);
    const [shake, setShake] = useState(null);
    const [flicker, setFlicker] = useState(false);
    const [charHits, setCharHit] = useState({ player: false, enemy: false });
    
    const [musicEnabled, setMusicEnabled] = useState(false);
    const [musicVideoId, setMusicVideoId] = useState('tD-Ay-zhr8o');
    
    const [isPortrait, setIsPortrait] = useState(false);
    const [inspectMode, setInspectMode] = useState(null); 
    const [isCancelActive, setIsCancelActive] = useState(false);
    const [animatingCard, setAnimatingCard] = useState(null);
    const [statusMessage, setStatusMessage] = useState(null);

    const timerIntervalRef = useRef(null);
    const typewriterInterval = useRef(null);
    const responseInterval = useRef(null);
    const ytPlayerRef = useRef(null);

    useEffect(() => {
        const checkOrientation = () => setIsPortrait(window.innerHeight > window.innerWidth);
        window.addEventListener('resize', checkOrientation);
        checkOrientation();
        return () => window.removeEventListener('resize', checkOrientation);
    }, []);

    // Timer Logic
    useEffect(() => {
        if (state?.gameState === 'PLAYING') {
            if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
            setTurnTimer(TURN_TIME_MAX);
            timerIntervalRef.current = setInterval(() => {
                setTurnTimer(prev => {
                    if (prev <= 1) { handleTimeOut(); return 0; }
                    if (prev <= 6) AudioEngine.sfx.tick(); 
                    else if (prev % 2 === 0) AudioEngine.sfx.tick();
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(timerIntervalRef.current);
    }, [state?.currentQ, state?.actionCount]);

    const handleTimeOut = () => {
        clearInterval(timerIntervalRef.current);
        typeWriter("...", setResponseText, responseInterval);
        spawnText("⌛ SYSTEM TIMEOUT!", "var(--neon-pink)", "player");
        performEnemyAttack(state);
    };

    // YouTube API Setup
    useEffect(() => {
        const tag = document.createElement('script');
        tag.src = "https://www.youtube.com/iframe_api";
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

        window.onYouTubeIframeAPIReady = () => {
            ytPlayerRef.current = new window.YT.Player('youtube-player', {
                height: '0', width: '0', videoId: musicVideoId,
                playerVars: { 'autoplay': 1, 'loop': 1, 'controls': 0, 'enablejsapi': 1, 'origin': window.location.origin },
                events: {
                    'onReady': (e) => { e.target.setVolume(15); if (musicEnabled) e.target.playVideo(); },
                    'onStateChange': (e) => { if (e.data === window.YT.PlayerState.ENDED) e.target.playVideo(); }
                }
            });
        };
    }, []);

    useEffect(() => {
        if (state?.gameState === 'WON') setMusicVideoId('eX1TjYv3dfc');
        else if (state?.gameState === 'LOST') setMusicVideoId('86lnvkAOJ7g');
        else setMusicVideoId('tD-Ay-zhr8o');
    }, [state?.gameState]);

    useEffect(() => {
        if (ytPlayerRef.current?.loadVideoById) {
            ytPlayerRef.current.loadVideoById(musicVideoId);
            if (musicEnabled) ytPlayerRef.current.playVideo();
        }
    }, [musicVideoId]);

    const spawnText = (msg, color, type) => {
        setStatusMessage({ msg, color });
        setTimeout(() => setStatusMessage(null), 2000);
    };

    const spawnEmoji = (emoji, type) => {
        const id = Date.now();
        let x = '50%', y = '40%';
        if (type === 'enemy') { x = `${50 + (state.currentPanelistIdx - 1) * 15 + 5}%`; y = '25%'; }
        if (type === 'player') { x = '92%'; y = '82%'; }

        setFloatTexts([{ id, msg: emoji, color: '#fff', x, y, isEmoji: true }]);
        setTimeout(() => setFloatTexts([]), 1500);
    };

    const typeWriter = (text, setter, intervalRef) => {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setter(''); let i = 0;
        intervalRef.current = setInterval(() => {
            setter(text.substring(0, i + 1)); i++;
            if (i % 3 === 0) AudioEngine.sfx.type();
            if (i >= text.length) clearInterval(intervalRef.current);
        }, 5);
    };

    const defenseTypeWriter = (text, setter, intervalRef) => {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setter(''); let i = 0;
        intervalRef.current = setInterval(() => {
            setter(text.substring(0, i + 1)); i++;
            if (i % 2 === 0) AudioEngine.sfx.type(); // Slightly less frequent sound for slower feel
            if (i >= text.length) clearInterval(intervalRef.current);
        }, 35); // Slower than main typewriter
    };

    const initGame = (diff) => {
        AudioEngine.init(); 
        if (musicEnabled) ytPlayerRef.current?.playVideo();
        else ytPlayerRef.current?.pauseVideo();
        
        const newState = GameEngine.createInitialState(diff);
        setState(newState);
        typeWriter(newState.currentQ.text, setQText, typewriterInterval);
        setResponseText('');
    };

    const performEnemyAttack = (currentState) => {
        const attackedState = GameEngine.enemyAttack(currentState);
        setState(attackedState); setCharHit({ ...charHits, player: true });
        AudioEngine.sfx.damage(); 
        spawnText(`💢 ${currentState.panel[currentState.currentPanelistIdx].name} dealt ${attackedState.lastAction.dmg} damage!`, "var(--neon-pink)", "player");
        spawnEmoji("😭", "player");
        
        setTimeout(() => {
            setCharHit({ ...charHits, player: false });
            const nextState = GameEngine.calculateNextTurn(attackedState);
            setState(nextState);
            if (nextState.gameState === 'PLAYING') {
                typeWriter(nextState.currentQ.text, setQText, typewriterInterval);
                setResponseText(''); 
            }
        }, 1000);
    };

    const playCard = (cardIndex) => {
        AudioEngine.init();
        clearInterval(timerIntervalRef.current);
        const fullHand = [...state.hand, { id: 'cycle_move', cost: 1, type: 'refresh', name: 'CYCLE', desc: 'New Strategy' }];
        const selectedCard = fullHand[cardIndex];

        if (state.player.mp < selectedCard.cost) {
            AudioEngine.sfx.error(); spawnText("🚫 OUT OF FOCUS!", "var(--neon-cyan)", "focus");
            spawnEmoji("😵‍💫", "player");
            typeWriter("...", setResponseText, responseInterval);
            setTimeout(() => performEnemyAttack(state), 1000);
            return;
        }

        if (selectedCard.id === 'cycle_move') {
            const cycledState = GameEngine.cycleHand(state);
            setState(cycledState); AudioEngine.sfx.click();
            setResponseText(''); return;
        }

                // START ANIMATION

                setAnimatingCard(selectedCard);

                

                setTimeout(() => {

                    const newState = GameEngine.playCard(state, cardIndex);

                    

                    if (newState.lastAction.type === 'ADVISOR') { 

                        setState(newState); AudioEngine.sfx.click();

                        spawnEmoji("💡", "player"); 

                        setAnimatingCard(null);

                        return; 

                    }

        

                    const isPerfect = newState.lastAction.type === 'CRITICAL';

                    

                    // Apply state change (HP reduction etc)

                    setState(newState);

                    AudioEngine.sfx.heavyAtk();

                    setCharHit({ ...charHits, enemy: true });

                    setAnimatingCard(null);

        

                                            if (isPerfect) {

        

                                                setFlicker(true); setLastDefendedQ(state.currentQ);

        

                                                defenseTypeWriter(newState.lastAction.response, setResponseText, responseInterval);

        

                                                spawnEmoji("🕶️", "player");

        

                                                spawnText(`✨ CRITICAL DEFENSE! -${newState.lastAction.dmg} HP`, "var(--neon-cyan)", "enemy");

        

                                            } else {

        

                                                spawnText(`⚠️ WEAK DEFENSE! -${newState.lastAction.dmg} HP`, "#fff", "enemy");

        

                                                spawnEmoji("💀", "enemy");

        

                                                const nonsense = NONSENSE_PHRASES[Math.floor(Math.random() * NONSENSE_PHRASES.length)];

        

                                                defenseTypeWriter(nonsense, setResponseText, responseInterval);

        

                                            }

        

                                            

        

                                            setTimeout(() => {

        

                                                setFlicker(false); setCharHit({ ...charHits, enemy: false });

        

                                                if (newState.panel[newState.currentPanelistIdx].hp <= 0) {

        

                                                    AudioEngine.sfx.heavyAtk(); // Extra impact for defeat

        

                                                    spawnEmoji("🏆", "enemy");

        

                                                    spawnText(`🏆 ${newState.panel[newState.currentPanelistIdx].name} DEFEATED!`, "var(--neon-gold)", "status");

        

                                                    const nextState = GameEngine.calculateNextTurn(newState);

                            setState(nextState);

                            if (nextState.gameState === 'PLAYING') {

                                typeWriter(nextState.currentQ.text, setQText, typewriterInterval);

                                setResponseText('');

                            }

                                        } else {

                                            if (isPerfect) {

                                                spawnText("🛡️ FLAWLESS DEFENSE!", "var(--neon-green)", "status");

                                                const nextTurnState = GameEngine.calculateNextTurn(newState);

                                setState(nextTurnState);

                                if (nextTurnState.gameState === 'PLAYING') {

                                    typeWriter(nextTurnState.currentQ.text, setQText, typewriterInterval);

                                    setResponseText('');

                                }

                            } else {

                                performEnemyAttack(newState);

                            }

                        }

                    }, 2500);

                }, 500); // 0.5s delay before processing

            };

    const handleStart = (idx, e) => {
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        setInspectMode({ activeIndex: idx });
        setIsCancelActive(clientY > window.innerHeight * 0.5);
    };

    const handleMove = (e) => {
        if (!inspectMode) return;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        setIsCancelActive(clientY > window.innerHeight * 0.5);
        const combinedHandCount = state.hand.length + 1;
        const newIdx = Math.floor((clientX / window.innerWidth) * combinedHandCount);
        const clampedIdx = Math.max(0, Math.min(combinedHandCount - 1, newIdx));
        if (clampedIdx !== inspectMode.activeIndex) setInspectMode({ activeIndex: clampedIdx });
    };

    const handleEnd = () => {
        if (!inspectMode) return;
        if (!isCancelActive) playCard(inspectMode.activeIndex);
        setInspectMode(null); setIsCancelActive(false);
    };

    const renderCard = (card, idx, isInspector = false) => {
        const isFocus = isInspector && idx === inspectMode?.activeIndex && !isCancelActive;
        const isMatch = state?.hintActive && state?.currentQ && card.id === state.currentQ.weakness;
        const isSpecial = card.id === 'advisor_card' || card.id === 'cycle_move';
        return (
            <motion.div layoutId={`card-${idx}`} key={idx} className={`card-v3 ${isFocus ? 'inspect-active' : ''} ${isMatch ? 'match' : ''} ${isSpecial ? 'special' : ''}`} onMouseDown={!isInspector ? (e) => handleStart(idx, e) : undefined} onTouchStart={!isInspector ? (e) => handleStart(idx, e) : undefined}>
                <div className="card-header"><span>{ICONS[card.type] || '🔄'}</span><span>{card.cost}</span></div>
                <div className="card-art">{ICONS[card.type] || '🔄'}</div>
                <div className="card-body">
                    <div className="card-title" style={(isSpecial && card.id === 'cycle_move') ? {color: 'var(--neon-pink)'} : isSpecial ? {color: 'var(--neon-gold)'} : {}}>{card.name}</div>
                    <div className="card-desc">{card.desc}</div>
                </div>
            </motion.div>
        );
    };

    const combinedHand = state ? [...state.hand, { id: 'cycle_move', cost: 1, type: 'refresh', name: 'CYCLE', desc: 'New Strategy' }] : [];

    if (isPortrait) return <div className="orientation-modal"><div className="rotate-icon">📱</div><h2>ROTATION REQUIRED</h2><p>Landscape mode needed, Boss.</p></div>;

    const isStart = !state;

    return (
        <div 
            className={`root-container ${shake === 'intense' ? 'camera-shake-intense' : ''} ${flicker ? 'flicker' : ''}`}
            onMouseMove={handleMove} onMouseUp={handleEnd} onMouseLeave={handleEnd}
            onTouchMove={handleMove} onTouchEnd={handleEnd}
        >
            <div id="youtube-player" style={{ position: 'absolute', top: '-1000px' }}></div>
            <div className="background-grid"></div>

            <AnimatePresence>
                {statusMessage && (
                    <motion.div 
                        initial={{ x: '-50%', y: -50, opacity: 0 }}
                        animate={{ x: '-50%', y: 0, opacity: 1 }}
                        exit={{ x: '-50%', y: -20, opacity: 0 }}
                        className="status-message-banner"
                        style={{ color: statusMessage.color }}
                    >
                        {statusMessage.msg}
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {animatingCard && (
                    <motion.div 
                        initial={{ x: '50vw', y: '80vh', scale: 0.5, opacity: 0 }}
                        animate={{ x: '85vw', y: '85vh', scale: 1.2, opacity: 1 }}
                        exit={{ scale: 2, opacity: 0, filter: 'brightness(2)' }}
                        className="card-v3 animating-card"
                    >
                        <div className="card-header"><span>{ICONS[animatingCard.type] || '🔄'}</span><span>{animatingCard.cost}</span></div>
                        <div className="card-art">{ICONS[animatingCard.type] || '🔄'}</div>
                        <div className="card-body">
                            <div className="card-title">{animatingCard.name}</div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {floatTexts.map(t => (
                    <motion.div key={t.id} initial={{ opacity: 0, scale: 0.2 }} animate={{ opacity: 1, scale: 1.0 }} exit={{ opacity: 0 }} className="reaction-emoji-float" style={{ left: t.x, top: t.y }}>{t.msg}</motion.div>
                ))}
            </AnimatePresence>

            {state?.gameState === 'PLAYING' && (
                <div className={`circular-timer-wrapper ${turnTimer < 5 ? 'timer-shake' : ''}`}>
                    <svg className="timer-circle-svg" viewBox="0 0 36 36">
                        <path className="timer-circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                        <path className={`timer-circle-fill ${turnTimer < 5 ? 'warning' : ''}`} style={{ strokeDasharray: `${(turnTimer / TURN_TIME_MAX) * 100}, 100` }} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    </svg>
                    <div className="timer-text">{turnTimer}</div>
                </div>
            )}

            {inspectMode && (
                <div className="deck-inspector-overlay">
                    <div className={`inspector-label label-bottom ${isCancelActive ? 'active' : ''}`}>{isCancelActive ? "SWIPE UP TO CHOOSE CARD" : "SWIPE DOWN TO CANCEL"}</div>
                    <div className={`inspector-hand-row ${isCancelActive ? 'canceled-state' : ''}`}>{combinedHand.map((card, idx) => renderCard(card, idx, true))}</div>
                </div>
            )}

            {state?.gameState === 'PLAYING' && (
                <>
                    <div className="arena">
                        <div className="inquiry-box">
                            <div className="inquiry-header">ACADEMIC INQUIRY - {state.panel[state.currentPanelistIdx]?.name?.toUpperCase()}</div>
                            <div className="inquiry-content">"{qText}"</div>
                        </div>
                        <div className="panel-stage">
                            {state.panel.map((p, idx) => (
                                <div key={idx} className={`panelist-entity ${idx === state.currentPanelistIdx ? 'active' : ''} ${p.hp <= 0 ? 'defeated' : ''}`}>
                                    <div className={`panelist-avatar ${idx === state.currentPanelistIdx && charHits.enemy ? 'char-hit' : ''}`}>{p.sprite}</div>
                                    <div className="panelist-tag">{p.name}</div>
                                    <div className="panel-hp-container"><div className="panel-hp-fill" style={{ width: `${(p.hp/p.maxHp)*100}%` }}></div></div>
                                </div>
                            ))}
                        </div>
                        <motion.div 
                            initial={{ scale: 0.1, x: '50vw', y: '50vh', opacity: 0 }}
                            animate={responseText ? { scale: 1, x: 0, y: 0, opacity: 1 } : { scale: 0.1, x: '50vw', y: '50vh', opacity: 0 }}
                            transition={{ type: 'spring', damping: 25, stiffness: 150 }}
                            className="response-box"
                        >
                            <div className="response-header"><span>STUDENT DEFENSE</span>{lastDefendedQ?.explanation && (responseText === state.currentQ?.response || responseText.length > 50) && (<button className="learn-more-btn" onClick={() => setExplanationModal(lastDefendedQ)}>LEARN MORE</button>)}</div>
                            <div className="response-content">"{responseText || '...'}"</div>
                        </motion.div>
                    </div>
                    <div className="dashboard" onMouseDown={(e) => handleStart(0, e)} onTouchStart={(e) => handleStart(0, e)}>
                        <div className="hand-wrapper"><div className="hand-inner">{combinedHand.map((card, idx) => renderCard(card, idx, false))}</div></div>
                        <div className="player-status-block">
                            <div className={`defender-sprite ${charHits.player ? 'char-hit' : ''}`}>👨‍🎓</div>
                            <div className="status-bars">
                                <div className="status-bar-item"><span className="bar-label" style={{ color: 'var(--neon-pink)' }}>CREDIBILITY</span><div className="bar-container"><div className="bar-fill" style={{ width: `${state.player.hp}%`, backgroundColor: 'var(--neon-pink)' }}></div></div></div>
                                <div className="status-bar-item"><span className="bar-label" style={{ color: 'var(--neon-cyan)' }}>FOCUS</span><div className="bar-container"><div className="bar-fill" style={{ width: `${(state.player.mp/state.player.maxMp)*100}%`, backgroundColor: 'var(--neon-cyan)' }}></div></div></div>
                            </div>
                        </div>
                    </div>
                </>
            )}

            <AnimatePresence>
                {explanationModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="explanation-modal">
                        <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="explanation-content">
                            <button className="modal-close-btn" onClick={() => setExplanationModal(null)}>×</button>
                            <div className="explanation-title">Defense Insight: {explanationModal.type.toUpperCase()}</div>
                            <div className="explanation-text">{explanationModal.explanation}</div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {isStart && (
                <div className="modal">
                    <h1 style={{ color: 'var(--neon-cyan)', fontSize: '3.5rem', fontWeight: 900, letterSpacing: '10px' }}>THE COCONUT PROTOCOL</h1>
                    
                    <div style={{ marginTop: '30px', display: 'flex', alignItems: 'center', gap: '15px', color: 'var(--neon-cyan)', fontFamily: 'JetBrains Mono' }}>
                        <input 
                            type="checkbox" 
                            id="musicToggle" 
                            checked={musicEnabled} 
                            onChange={(e) => {
                                setMusicEnabled(e.target.checked);
                                if (e.target.checked) ytPlayerRef.current?.playVideo();
                                else ytPlayerRef.current?.pauseVideo();
                            }}
                            style={{ cursor: 'pointer', width: '20px', height: '20px' }}
                        />
                        <label htmlFor="musicToggle" style={{ cursor: 'pointer' }}>ENABLE MUSIC</label>
                    </div>

                    <div style={{ marginTop: '50px', display: 'flex', gap: '20px' }}>
                        <button className="btn" onClick={() => initGame('EASY')}>Easy</button>
                        <button className="btn" style={{ borderColor: 'var(--neon-blue)', color: 'var(--neon-blue)' }} onClick={() => initGame('MEDIUM')}>Medium</button>
                        <button className="btn" style={{ borderColor: 'var(--neon-pink)', color: 'var(--neon-pink)' }} onClick={() => initGame('HARD')}>Hard</button>
                    </div>
                </div>
            )}

            {(state?.gameState === 'WON' || state?.gameState === 'LOST') && (
                <div className="modal">
                    <h1 style={{ color: state.gameState === 'WON' ? 'var(--neon-green)' : 'var(--neon-pink)', fontSize: '4rem', fontWeight: 900 }}>{state.gameState === 'WON' ? 'PASSED!' : 'REJECTED'}</h1>
                    <button className="btn" style={{ marginTop: '30px' }} onClick={() => window.location.reload()}>RE-DEFEND</button>
                </div>
            )}
        </div>
    );
};

export default App;
