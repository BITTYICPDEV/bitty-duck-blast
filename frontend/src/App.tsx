import { useState } from 'react';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import MainMenu from './pages/MainMenu';
import GameScreen from './pages/GameScreen';
import Leaderboard from './pages/Leaderboard';
import { useInternetIdentity } from './hooks/useInternetIdentity';

export type GameState = 'menu' | 'playing' | 'leaderboard';

function App() {
    const [gameState, setGameState] = useState<GameState>('menu');
    const [finalScore, setFinalScore] = useState<number | null>(null);
    const { isInitializing } = useInternetIdentity();

    const handleStartGame = () => {
        console.log('Starting game, clearing finalScore');
        setFinalScore(null);
        setGameState('playing');
    };

    const handleGameOver = (score: number) => {
        console.log('Game Over - Score received:', score);
        setFinalScore(score);
        setGameState('menu');
    };

    const handleBackToMenu = () => {
        setGameState('menu');
    };

    const handleViewLeaderboard = () => {
        setGameState('leaderboard');
    };

    const handleScoreRegistered = () => {
        console.log('Score registered, clearing finalScore');
        setFinalScore(null);
    };

    const handlePlayAgainFromDialog = () => {
        console.log('Play Again from dialog, clearing finalScore and starting new game');
        setFinalScore(null);
        setGameState('playing');
    };

    const handleMainMenuFromDialog = () => {
        console.log('Main Menu from dialog, clearing finalScore');
        setFinalScore(null);
        setGameState('menu');
    };

    if (isInitializing) {
        return (
            <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
                <div className="min-h-screen bg-background flex items-center justify-center">
                    <div className="text-center">
                        <p className="text-lg">Loading...</p>
                    </div>
                </div>
                <Toaster />
            </ThemeProvider>
        );
    }

    return (
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
            <div className="min-h-screen bg-background">
                {gameState === 'menu' && (
                    <MainMenu 
                        onStartGame={handleStartGame} 
                        onViewLeaderboard={handleViewLeaderboard}
                        finalScore={finalScore}
                        onScoreRegistered={handleScoreRegistered}
                        onPlayAgain={handlePlayAgainFromDialog}
                        onMainMenu={handleMainMenuFromDialog}
                    />
                )}
                {gameState === 'playing' && <GameScreen onGameOver={handleGameOver} />}
                {gameState === 'leaderboard' && (
                    <Leaderboard onBackToMenu={handleBackToMenu} />
                )}
            </div>
            <Toaster />
        </ThemeProvider>
    );
}

export default App;
