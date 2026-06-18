import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useInternetIdentity } from '@/hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import GameOverDialog from '@/components/GameOverDialog';

interface MainMenuProps {
    onStartGame: () => void;
    onViewLeaderboard: () => void;
    finalScore: number | null;
    onScoreRegistered: () => void;
    onPlayAgain: () => void;
    onMainMenu: () => void;
}

interface Duck {
    id: number;
    x: number;
    y: number;
    speed: number;
    direction: 1 | -1;
}

export default function MainMenu({ 
    onStartGame, 
    onViewLeaderboard, 
    finalScore, 
    onScoreRegistered,
    onPlayAgain,
    onMainMenu
}: MainMenuProps) {
    const { login, clear, identity } = useInternetIdentity();
    const queryClient = useQueryClient();
    const isAuthenticated = !!identity;
    const [showGameOverDialog, setShowGameOverDialog] = useState(false);
    const [ducks, setDucks] = useState<Duck[]>([]);

    // Show game over dialog when finalScore is set (including 0)
    useEffect(() => {
        if (finalScore !== null) {
            console.log('MainMenu: finalScore changed to', finalScore, '- showing dialog');
            setShowGameOverDialog(true);
        } else {
            console.log('MainMenu: finalScore is null - hiding dialog');
            setShowGameOverDialog(false);
        }
    }, [finalScore]);

    const handleCloseGameOverDialog = () => {
        console.log('MainMenu: Closing GameOverDialog');
        setShowGameOverDialog(false);
        onScoreRegistered();
    };

    const handleAuth = async () => {
        if (isAuthenticated) {
            await clear();
            queryClient.clear();
        } else {
            try {
                await login();
            } catch (error: any) {
                console.error('Login error:', error);
                if (error.message === 'User is already authenticated') {
                    await clear();
                    setTimeout(() => login(), 300);
                }
            }
        }
    };

    // Animated ducks
    useEffect(() => {
        const spawnDuck = () => {
            const newDuck: Duck = {
                id: Date.now() + Math.random(),
                x: Math.random() > 0.5 ? -100 : window.innerWidth + 100,
                y: Math.random() * (window.innerHeight * 0.6) + 50,
                speed: 1 + Math.random() * 2,
                direction: Math.random() > 0.5 ? 1 : -1,
            };
            setDucks((prev) => [...prev, newDuck]);
        };

        const spawnInterval = setInterval(() => {
            if (Math.random() > 0.7) {
                spawnDuck();
            }
        }, 2000);

        const animationInterval = setInterval(() => {
            setDucks((prev) =>
                prev
                    .map((duck) => ({
                        ...duck,
                        x: duck.x + duck.speed * duck.direction * 3,
                    }))
                    .filter((duck) => {
                        if (duck.direction === 1) {
                            return duck.x < window.innerWidth + 100;
                        } else {
                            return duck.x > -100;
                        }
                    })
            );
        }, 30);

        return () => {
            clearInterval(spawnInterval);
            clearInterval(animationInterval);
        };
    }, []);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-sky-400 to-sky-600 relative overflow-hidden">
            {/* Animated ducks */}
            {ducks.map((duck) => (
                <img
                    key={duck.id}
                    src="/assets/generated/duck-sprite-transparent.dim_100x100.png"
                    alt="Duck"
                    className="absolute pointer-events-none"
                    style={{
                        left: `${duck.x}px`,
                        top: `${duck.y}px`,
                        width: '80px',
                        height: '80px',
                        transform: duck.direction === -1 ? 'scaleX(-1)' : 'scaleX(1)',
                    }}
                />
            ))}

            {/* Signed in status at the top */}
            {isAuthenticated && (
                <div className="absolute top-4 z-10">
                    <p className="text-white text-sm drop-shadow-md">
                        Signed in as: {identity?.getPrincipal().toString().slice(0, 10)}...
                    </p>
                </div>
            )}

            <div className="z-10 text-center space-y-8 px-4">
                <h1 className="text-6xl md:text-8xl font-bold text-white drop-shadow-lg">
                    BITTY DUCK BLAST
                </h1>

                <div className="space-y-4">
                    <Button
                        onClick={onStartGame}
                        size="lg"
                        className="w-64 text-xl py-6 bg-orange-500 hover:bg-orange-600 text-white font-bold"
                    >
                        Start Game
                    </Button>

                    <Button
                        onClick={onViewLeaderboard}
                        size="lg"
                        variant="outline"
                        className="w-64 text-xl py-6 bg-white hover:bg-gray-100 text-gray-800 font-bold"
                    >
                        Leaderboard
                    </Button>

                    <Button
                        onClick={handleAuth}
                        size="lg"
                        variant="outline"
                        className="w-64 text-xl py-6 bg-blue-500 hover:bg-blue-600 text-white font-bold"
                    >
                        {isAuthenticated ? 'Sign Out' : 'Sign In'}
                    </Button>
                </div>
            </div>

            <footer className="absolute bottom-4 z-10 flex flex-col items-center gap-4 px-4 max-w-2xl">
                <p className="text-black text-center text-base md:text-lg font-medium leading-relaxed drop-shadow-md">
                    Thank you for playing one of our feature games! If you enjoyed the game and want more, take a look at what else we are building at 'BITTY ON ICP'
                </p>
                <a
                    href="https://bittyonicp.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="animated-brand-link"
                >
                    BITTYONICP.COM
                </a>
            </footer>

            {/* Game Over Dialog - show for any score including 0 */}
            <GameOverDialog
                open={showGameOverDialog}
                score={finalScore ?? 0}
                onClose={handleCloseGameOverDialog}
                onPlayAgain={onPlayAgain}
                onMainMenu={onMainMenu}
            />
        </div>
    );
}
