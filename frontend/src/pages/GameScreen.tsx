import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { toast } from 'sonner';

interface Duck {
    id: number;
    x: number;
    y: number;
    speedX: number;
    speedY: number;
    size: number;
    lastQuackTime: number;
}

interface BitcoinExplosion {
    id: number;
    x: number;
    y: number;
    size: number;
    opacity: number;
}

interface GameScreenProps {
    onGameOver: (score: number) => void;
}

const INITIAL_AMMO = 20;
const DUCKS_PER_LEVEL = 5;
const BASE_DUCK_SPEED = 2;
const SPEED_INCREMENT_PER_LEVEL = 0.8;
const BASE_DUCK_SIZE = 100;
const DUCK_QUACK_INTERVAL = 2000; // Quack every 2 seconds while flying
const COUNTDOWN_DURATION = 3; // 3 seconds countdown

export default function GameScreen({ onGameOver }: GameScreenProps) {
    const [score, setScore] = useState(0);
    const [level, setLevel] = useState(1);
    const [ammo, setAmmo] = useState(INITIAL_AMMO);
    const [ducks, setDucks] = useState<Duck[]>([]);
    const [bitcoinExplosions, setBitcoinExplosions] = useState<BitcoinExplosion[]>([]);
    const [isPaused, setIsPaused] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [ducksShot, setDucksShot] = useState(0);
    const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
    const [countdown, setCountdown] = useState(COUNTDOWN_DURATION);
    const [isCountdownActive, setIsCountdownActive] = useState(true);
    const [gameStarted, setGameStarted] = useState(false);
    
    const gameAreaRef = useRef<HTMLDivElement>(null);
    const backgroundMusicRef = useRef<HTMLAudioElement | null>(null);
    const shotgunSoundRef = useRef<HTMLAudioElement | null>(null);
    const duckQuackRef = useRef<HTMLAudioElement | null>(null);
    const duckMissedQuackRef = useRef<HTMLAudioElement | null>(null);
    const duckIdCounter = useRef(0);
    const explosionIdCounter = useRef(0);
    const gameOverTriggeredRef = useRef(false);

    // Reset game over flag when component mounts (new game session)
    useEffect(() => {
        console.log('GameScreen: Component mounted, resetting game over flag');
        gameOverTriggeredRef.current = false;
        
        return () => {
            console.log('GameScreen: Component unmounting, cleaning up');
        };
    }, []);

    // Initialize audio
    useEffect(() => {
        // Background music - Duck-style looping music
        backgroundMusicRef.current = new Audio('https://www.myinstants.com/media/sounds/duck-hunt-theme.mp3');
        backgroundMusicRef.current.loop = true;
        backgroundMusicRef.current.volume = 0.25;

        // Shotgun sound effect
        shotgunSoundRef.current = new Audio('https://www.myinstants.com/media/sounds/shotgun-firing-4-6746.mp3');
        shotgunSoundRef.current.volume = 0.5;

        // Duck quack sound (for spawning and flying)
        duckQuackRef.current = new Audio('https://www.myinstants.com/media/sounds/quack-sound-effect.mp3');
        duckQuackRef.current.volume = 0.4;

        // Duck missed quack sound (when shot is missed)
        duckMissedQuackRef.current = new Audio('https://www.myinstants.com/media/sounds/duck-quack.mp3');
        duckMissedQuackRef.current.volume = 0.5;

        // Start background music
        if (!isMuted) {
            backgroundMusicRef.current.play().catch(() => {
                // Autoplay might be blocked, will play on first interaction
            });
        }

        return () => {
            // Stop and cleanup background music when component unmounts
            if (backgroundMusicRef.current) {
                backgroundMusicRef.current.pause();
                backgroundMusicRef.current.currentTime = 0;
                backgroundMusicRef.current = null;
            }
            if (shotgunSoundRef.current) {
                shotgunSoundRef.current = null;
            }
            if (duckQuackRef.current) {
                duckQuackRef.current = null;
            }
            if (duckMissedQuackRef.current) {
                duckMissedQuackRef.current = null;
            }
        };
    }, []);

    // Handle mute toggle
    useEffect(() => {
        if (backgroundMusicRef.current) {
            if (isMuted) {
                backgroundMusicRef.current.pause();
            } else {
                backgroundMusicRef.current.play().catch(() => {});
            }
        }
    }, [isMuted]);

    // Countdown timer
    useEffect(() => {
        if (!isCountdownActive) return;

        if (countdown > 0) {
            const timer = setTimeout(() => {
                setCountdown(countdown - 1);
            }, 1000);
            return () => clearTimeout(timer);
        } else {
            // Countdown finished, start the game
            console.log('GameScreen: Countdown complete, starting game');
            setIsCountdownActive(false);
            setGameStarted(true);
        }
    }, [countdown, isCountdownActive]);

    // Play duck quack sound
    const playDuckQuack = useCallback(() => {
        if (duckQuackRef.current && !isMuted) {
            const quackSound = duckQuackRef.current.cloneNode() as HTMLAudioElement;
            quackSound.volume = 0.4;
            quackSound.play().catch(() => {});
        }
    }, [isMuted]);

    // Play duck missed quack sound
    const playDuckMissedQuack = useCallback(() => {
        if (duckMissedQuackRef.current && !isMuted) {
            duckMissedQuackRef.current.currentTime = 0;
            duckMissedQuackRef.current.play().catch(() => {});
        }
    }, [isMuted]);

    // Spawn ducks with progressive speed increases based on level
    const spawnDuck = useCallback(() => {
        const side = Math.floor(Math.random() * 4);
        let x, y, speedX, speedY;

        const speed = BASE_DUCK_SPEED + (level - 1) * SPEED_INCREMENT_PER_LEVEL;
        const size = Math.max(BASE_DUCK_SIZE - (level - 1) * 5, 60);

        switch (side) {
            case 0: // Left
                x = -size;
                y = Math.random() * (window.innerHeight - size);
                speedX = speed;
                speedY = (Math.random() - 0.5) * speed;
                break;
            case 1: // Right
                x = window.innerWidth;
                y = Math.random() * (window.innerHeight - size);
                speedX = -speed;
                speedY = (Math.random() - 0.5) * speed;
                break;
            case 2: // Top
                x = Math.random() * (window.innerWidth - size);
                y = -size;
                speedX = (Math.random() - 0.5) * speed;
                speedY = speed;
                break;
            default: // Bottom
                x = Math.random() * (window.innerWidth - size);
                y = window.innerHeight;
                speedX = (Math.random() - 0.5) * speed;
                speedY = -speed;
                break;
        }

        const newDuck: Duck = {
            id: duckIdCounter.current++,
            x,
            y,
            speedX,
            speedY,
            size,
            lastQuackTime: Date.now()
        };

        setDucks((prev) => [...prev, newDuck]);
        
        // Play quack sound when duck appears
        playDuckQuack();
    }, [level, playDuckQuack]);

    // Initialize game - only spawn ducks after countdown
    useEffect(() => {
        if (!gameStarted) return;
        
        const initialDucks = Math.min(2 + level, 5);
        for (let i = 0; i < initialDucks; i++) {
            setTimeout(() => spawnDuck(), i * 1000);
        }
    }, [gameStarted, level, spawnDuck]);

    // Game loop
    useEffect(() => {
        if (isPaused || gameOverTriggeredRef.current || !gameStarted) return;

        const interval = setInterval(() => {
            setDucks((prevDucks) => {
                const currentTime = Date.now();
                const updated = prevDucks
                    .map((duck) => {
                        const updatedDuck = {
                            ...duck,
                            x: duck.x + duck.speedX,
                            y: duck.y + duck.speedY
                        };

                        // Play occasional quack sounds while duck is flying
                        if (currentTime - duck.lastQuackTime > DUCK_QUACK_INTERVAL) {
                            if (Math.random() < 0.3) { // 30% chance to quack
                                playDuckQuack();
                            }
                            updatedDuck.lastQuackTime = currentTime;
                        }

                        return updatedDuck;
                    })
                    .filter(
                        (duck) =>
                            duck.x > -duck.size &&
                            duck.x < window.innerWidth + duck.size &&
                            duck.y > -duck.size &&
                            duck.y < window.innerHeight + duck.size
                    );

                // Spawn new duck if needed
                if (updated.length < Math.min(2 + level, 5) && Math.random() < 0.02) {
                    spawnDuck();
                }

                return updated;
            });
        }, 1000 / 60);

        return () => clearInterval(interval);
    }, [isPaused, level, spawnDuck, playDuckQuack, gameStarted]);

    // Bitcoin explosion animation loop
    useEffect(() => {
        if (isPaused || gameOverTriggeredRef.current || !gameStarted) return;

        const interval = setInterval(() => {
            setBitcoinExplosions((prev) => {
                return prev
                    .map((explosion) => ({
                        ...explosion,
                        opacity: explosion.opacity - 0.02,
                        size: explosion.size + 1
                    }))
                    .filter((explosion) => explosion.opacity > 0);
            });
        }, 1000 / 60);

        return () => clearInterval(interval);
    }, [isPaused, gameStarted]);

    // Create bitcoin explosion
    const createBitcoinExplosion = useCallback((x: number, y: number, size: number) => {
        const newExplosion: BitcoinExplosion = {
            id: explosionIdCounter.current++,
            x: x + size / 2,
            y: y + size / 2,
            size: size,
            opacity: 1
        };
        setBitcoinExplosions((prev) => [...prev, newExplosion]);
    }, []);

    // Trigger game over - centralized function with safeguards
    const triggerGameOver = useCallback(() => {
        if (gameOverTriggeredRef.current) {
            console.log('GameScreen: Game over already triggered, skipping');
            return;
        }
        
        console.log('GameScreen: Triggering game over with score:', score);
        gameOverTriggeredRef.current = true;
        
        // Small delay to ensure UI updates are visible
        setTimeout(() => {
            onGameOver(score);
        }, 300);
    }, [score, onGameOver]);

    // Monitor ammo and trigger game over when it reaches 0
    useEffect(() => {
        if (gameStarted && ammo === 0 && !gameOverTriggeredRef.current) {
            console.log('GameScreen: Ammo reached 0, triggering game over');
            triggerGameOver();
        }
    }, [ammo, gameStarted, triggerGameOver]);

    // Handle shooting
    const handleShoot = useCallback(
        (e: React.MouseEvent<HTMLDivElement>) => {
            if (isPaused || gameOverTriggeredRef.current || ammo <= 0 || !gameStarted) {
                console.log('GameScreen: Shot blocked - isPaused:', isPaused, 'gameOver:', gameOverTriggeredRef.current, 'ammo:', ammo, 'gameStarted:', gameStarted);
                return;
            }

            // Get the actual click position (center of crosshair)
            const clickX = e.clientX;
            const clickY = e.clientY;

            // Play shotgun sound
            if (shotgunSoundRef.current && !isMuted) {
                shotgunSoundRef.current.currentTime = 0;
                shotgunSoundRef.current.play().catch(() => {});
            }

            const newAmmo = ammo - 1;
            setAmmo(newAmmo);
            console.log('GameScreen: Shot fired, ammo remaining:', newAmmo);

            let hit = false;
            setDucks((prevDucks) => {
                const remaining = prevDucks.filter((duck) => {
                    // Check if click is within duck's bounding box
                    // Duck position is top-left corner, so we check if click is within the duck's area
                    const duckLeft = duck.x;
                    const duckRight = duck.x + duck.size;
                    const duckTop = duck.y;
                    const duckBottom = duck.y + duck.size;

                    // Check if the crosshair center intersects with the duck
                    const isHit = clickX >= duckLeft && 
                                  clickX <= duckRight && 
                                  clickY >= duckTop && 
                                  clickY <= duckBottom;

                    if (isHit && !hit) {
                        hit = true;
                        
                        // Create bitcoin explosion at duck position
                        createBitcoinExplosion(duck.x, duck.y, duck.size);
                        
                        const points = 10 + level * 5;
                        setScore((prev) => prev + points);
                        setDucksShot((prev) => {
                            const newCount = prev + 1;
                            if (newCount >= DUCKS_PER_LEVEL) {
                                setLevel((l) => l + 1);
                                setAmmo((a) => a + 10);
                                toast.success(`Level ${level + 1}!`, {
                                    description: `+10 ammunition bonus! Ducks are faster now!`
                                });
                                return 0;
                            }
                            return newCount;
                        });
                        toast.success(`+${points} points!`);
                        return false;
                    }
                    return true;
                });

                return remaining;
            });

            if (!hit) {
                // Play duck quack sound when shot is missed
                playDuckMissedQuack();
                toast.error('Missed!');
            }

            // Check if this was the last shot
            if (newAmmo === 0) {
                console.log('GameScreen: Last shot fired, will trigger game over');
            }
        },
        [ammo, isPaused, level, isMuted, createBitcoinExplosion, playDuckMissedQuack, gameStarted]
    );

    // Track cursor
    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        setCursorPos({ x: e.clientX, y: e.clientY });
    };

    // Get countdown display text
    const getCountdownText = () => {
        if (countdown > 0) {
            return countdown.toString();
        }
        return 'Go!';
    };

    return (
        <div
            ref={gameAreaRef}
            className="relative w-full h-screen overflow-hidden cursor-none bg-cover bg-center"
            style={{ backgroundImage: 'url(/assets/generated/game-background.dim_1024x768.png)' }}
            onClick={handleShoot}
            onMouseMove={handleMouseMove}
        >
            {/* HUD */}
            <div className="absolute top-4 left-4 right-4 flex justify-between items-start z-10 pointer-events-none">
                <div className="bg-black/70 backdrop-blur-sm rounded-lg p-4 space-y-2 pointer-events-auto">
                    <div className="text-white text-2xl font-bold">Score: {score}</div>
                    <div className="text-white text-lg">Level: {level}</div>
                    <div className="text-white text-lg">Ammo: {ammo}</div>
                    <div className="text-white text-sm">Ducks: {ducksShot}/{DUCKS_PER_LEVEL}</div>
                </div>

                <div className="flex gap-2 pointer-events-auto">
                    <Button
                        variant="secondary"
                        size="icon"
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsPaused(!isPaused);
                        }}
                        disabled={isCountdownActive}
                    >
                        {isPaused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
                    </Button>
                    <Button
                        variant="secondary"
                        size="icon"
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsMuted(!isMuted);
                        }}
                    >
                        {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                    </Button>
                </div>
            </div>

            {/* Main character at bottom with shotgun */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 pointer-events-none z-10">
                <img
                    src="/assets/generated/main-character-with-shotgun-transparent.dim_200x200.png"
                    alt="Shooter"
                    className="w-32 h-32 object-contain drop-shadow-2xl"
                />
            </div>

            {/* Ducks - only visible after countdown */}
            {gameStarted && ducks.map((duck) => (
                <div
                    key={duck.id}
                    className="absolute transition-transform pointer-events-none"
                    style={{
                        left: `${duck.x}px`,
                        top: `${duck.y}px`,
                        width: `${duck.size}px`,
                        height: `${duck.size}px`,
                        transform: duck.speedX < 0 ? 'scaleX(-1)' : 'scaleX(1)'
                    }}
                >
                    <img
                        src="/assets/generated/duck-sprite-transparent.dim_100x100.png"
                        alt="Duck"
                        className="w-full h-full object-contain drop-shadow-lg"
                    />
                </div>
            ))}

            {/* Bitcoin Explosions */}
            {gameStarted && bitcoinExplosions.map((explosion) => (
                <div
                    key={explosion.id}
                    className="absolute pointer-events-none animate-spin"
                    style={{
                        left: `${explosion.x}px`,
                        top: `${explosion.y}px`,
                        width: `${explosion.size}px`,
                        height: `${explosion.size}px`,
                        opacity: explosion.opacity,
                        transform: 'translate(-50%, -50%)'
                    }}
                >
                    <img
                        src="/assets/generated/bitcoin-explosion-sprite-transparent.dim_64x64.png"
                        alt="Bitcoin Explosion"
                        className="w-full h-full object-contain drop-shadow-2xl"
                    />
                </div>
            ))}

            {/* Crosshair - only visible after countdown */}
            {gameStarted && (
                <div
                    className="absolute pointer-events-none z-50"
                    style={{
                        left: `${cursorPos.x}px`,
                        top: `${cursorPos.y}px`,
                        transform: 'translate(-50%, -50%)'
                    }}
                >
                    <img
                        src="/assets/generated/crosshair-transparent.dim_64x64.png"
                        alt="Crosshair"
                        className="w-16 h-16 object-contain"
                    />
                </div>
            )}

            {/* Countdown overlay */}
            {isCountdownActive && (
                <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 pointer-events-none">
                    <div className="text-center animate-pulse">
                        <div className="text-9xl font-black text-white drop-shadow-2xl mb-4">
                            {getCountdownText()}
                        </div>
                        <div className="text-3xl font-bold text-white/90 drop-shadow-lg">
                            {countdown > 0 ? 'Get Ready!' : 'Start Shooting!'}
                        </div>
                    </div>
                </div>
            )}

            {/* Pause overlay */}
            {isPaused && gameStarted && (
                <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-40">
                    <div className="bg-card p-8 rounded-lg shadow-2xl text-center">
                        <h2 className="text-4xl font-bold mb-4">Paused</h2>
                        <p className="text-muted-foreground mb-6">Click the play button to continue</p>
                    </div>
                </div>
            )}
        </div>
    );
}
