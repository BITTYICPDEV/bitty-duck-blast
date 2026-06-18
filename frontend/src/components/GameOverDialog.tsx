import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useInternetIdentity } from '@/hooks/useInternetIdentity';
import { useRegisterNickname, useSubmitScore, useHasNickname } from '@/hooks/useQueries';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

interface GameOverDialogProps {
    open: boolean;
    score: number;
    onClose: () => void;
    onPlayAgain: () => void;
    onMainMenu: () => void;
}

export default function GameOverDialog({ open, score, onClose, onPlayAgain, onMainMenu }: GameOverDialogProps) {
    const { identity, login } = useInternetIdentity();
    const queryClient = useQueryClient();
    const [nickname, setNickname] = useState('');
    const [showNicknameInput, setShowNicknameInput] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [scoreRegistered, setScoreRegistered] = useState(false);

    const isAuthenticated = !!identity;
    const { data: hasNickname } = useHasNickname();
    const registerNicknameMutation = useRegisterNickname();
    const submitScoreMutation = useSubmitScore();

    // Reset state when dialog opens
    useEffect(() => {
        if (open) {
            setShowNicknameInput(false);
            setNickname('');
            setIsSubmitting(false);
            setScoreRegistered(false);
        }
    }, [open]);

    const handleRegisterScore = async () => {
        if (!isAuthenticated) {
            try {
                await login();
            } catch (error) {
                toast.error('Sign in required to register score');
                return;
            }
        } else {
            if (hasNickname === true) {
                await submitScoreOnly();
            } else {
                setShowNicknameInput(true);
            }
        }
    };

    const submitScoreOnly = async () => {
        setIsSubmitting(true);
        
        try {
            await submitScoreMutation.mutateAsync(BigInt(score));
            
            await queryClient.invalidateQueries({ queryKey: ['allTimeHighScores'] });
            await queryClient.invalidateQueries({ queryKey: ['weeklyHighScores'] });
            
            toast.success(`Score ${score} registered!`);
            setScoreRegistered(true);
        } catch (error) {
            toast.error('Failed to register score');
            setScoreRegistered(true);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleNicknameSubmit = async () => {
        if (!nickname.trim()) {
            toast.error('Please enter a nickname');
            return;
        }

        if (nickname.length < 3) {
            toast.error('Nickname must be at least 3 characters');
            return;
        }

        if (nickname.length > 20) {
            toast.error('Nickname must be 20 characters or less');
            return;
        }

        const trimmedNickname = nickname.trim();
        setIsSubmitting(true);
        
        try {
            await registerNicknameMutation.mutateAsync(trimmedNickname);
            await submitScoreMutation.mutateAsync(BigInt(score));
            
            await queryClient.invalidateQueries({ queryKey: ['allTimeHighScores'] });
            await queryClient.invalidateQueries({ queryKey: ['weeklyHighScores'] });
            await queryClient.invalidateQueries({ queryKey: ['hasNickname'] });
            await queryClient.invalidateQueries({ queryKey: ['myNickname'] });
            
            toast.success(`Score ${score} registered!`);
            setScoreRegistered(true);
        } catch (error: any) {
            const errorMessage = error.message || '';
            
            if (errorMessage.includes('already uses this nickname')) {
                toast.error('This nickname is already taken');
                setIsSubmitting(false);
                return;
            } else {
                toast.error('Failed to register score');
                setScoreRegistered(true);
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDecline = () => {
        setScoreRegistered(true);
    };

    const handlePlayAgain = () => {
        onPlayAgain();
        onClose();
    };

    const handleMainMenu = () => {
        onMainMenu();
        onClose();
    };

    return (
        <Dialog open={open} onOpenChange={() => {}}>
            <DialogContent className="sm:max-w-md" onPointerDownOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => e.preventDefault()}>
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold text-center">
                        {showNicknameInput ? 'Choose Your Nickname' : 'Game Over!'}
                    </DialogTitle>
                    <DialogDescription className="text-center text-lg pt-2">
                        Your score: <span className="text-3xl font-bold text-primary">{score}</span>
                    </DialogDescription>
                </DialogHeader>

                {!scoreRegistered && !showNicknameInput && (
                    <div className="space-y-4 py-4">
                        <p className="text-center text-muted-foreground">
                            Would you like to register your score?
                        </p>
                        <div className="flex flex-col gap-2">
                            <Button
                                onClick={handleRegisterScore}
                                size="lg"
                                className="w-full"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? 'Registering...' : 'Yes, Register Score'}
                            </Button>
                            <Button
                                onClick={handleDecline}
                                size="lg"
                                variant="outline"
                                className="w-full"
                                disabled={isSubmitting}
                            >
                                No, Thanks
                            </Button>
                        </div>
                    </div>
                )}

                {!scoreRegistered && showNicknameInput && (
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="nickname">Nickname</Label>
                            <Input
                                id="nickname"
                                placeholder="Enter your nickname"
                                value={nickname}
                                onChange={(e) => setNickname(e.target.value)}
                                maxLength={20}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !isSubmitting) {
                                        handleNicknameSubmit();
                                    }
                                }}
                                disabled={isSubmitting}
                                autoFocus
                            />
                            <p className="text-xs text-muted-foreground">
                                3-20 characters. Must be unique.
                            </p>
                        </div>
                        <Button
                            onClick={handleNicknameSubmit}
                            size="lg"
                            className="w-full"
                            disabled={isSubmitting || !nickname.trim()}
                        >
                            {isSubmitting ? 'Registering...' : 'Register Nickname & Score'}
                        </Button>
                    </div>
                )}

                {scoreRegistered && (
                    <div className="space-y-4 py-4 border-t pt-6">
                        <div className="flex flex-col gap-3">
                            <Button
                                onClick={handlePlayAgain}
                                size="lg"
                                className="w-full"
                            >
                                Play Again
                            </Button>
                            <Button
                                onClick={handleMainMenu}
                                size="lg"
                                variant="outline"
                                className="w-full"
                            >
                                Main Menu
                            </Button>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
