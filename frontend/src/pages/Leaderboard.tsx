import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, User, Trophy, Calendar } from 'lucide-react';
import { useGetAllTimeHighScores, useGetWeeklyHighScores, useGetPlayerNickname } from '@/hooks/useQueries';
import type { Score } from '@/backend';
import { Principal } from '@icp-sdk/core/principal';

interface LeaderboardProps {
    onBackToMenu: () => void;
}

export default function Leaderboard({ onBackToMenu }: LeaderboardProps) {
    const [selectedPrincipal, setSelectedPrincipal] = useState<Principal | null>(null);
    const [playerNickname, setPlayerNickname] = useState<string | null>(null);

    const { data: allTimeScores, isLoading: isLoadingAllTime } = useGetAllTimeHighScores();
    const { data: weeklyScores, isLoading: isLoadingWeekly } = useGetWeeklyHighScores();
    const getPlayerNicknameMutation = useGetPlayerNickname();

    const handlePlayerClick = async (principal: Principal) => {
        setSelectedPrincipal(principal);
        try {
            const nickname = await getPlayerNicknameMutation.mutateAsync(principal);
            setPlayerNickname(nickname);
        } catch (error) {
            setPlayerNickname(null);
        }
    };

    const formatDate = (timestamp: bigint) => {
        if (timestamp === BigInt(0)) {
            return 'Historic';
        }
        const date = new Date(Number(timestamp) / 1000000);
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric',
            year: 'numeric'
        }) + ' ' + date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const renderScoreTable = (scores: Score[] | undefined, isLoading: boolean) => {
        if (isLoading) {
            return (
                <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-gray-600">
                        Loading scores...
                    </TableCell>
                </TableRow>
            );
        }

        if (!scores || scores.length === 0) {
            return (
                <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-gray-600">
                        No scores yet. Be the first!
                    </TableCell>
                </TableRow>
            );
        }

        return scores.map((scoreEntry, index) => {
            return (
                <TableRow key={`${scoreEntry.principal.toString()}-${index}`}>
                    <TableCell className="font-bold text-black">
                        {index === 0 && '🥇'}
                        {index === 1 && '🥈'}
                        {index === 2 && '🥉'}
                        {index > 2 && `#${index + 1}`}
                    </TableCell>
                    <TableCell className="font-medium text-black">
                        <button
                            onClick={() => handlePlayerClick(scoreEntry.principal)}
                            className="hover:underline hover:text-blue-600 transition-colors text-left font-semibold"
                        >
                            {scoreEntry.nickname || 'Anonymous'}
                        </button>
                    </TableCell>
                    <TableCell className="text-right font-bold text-black">{Number(scoreEntry.score)}</TableCell>
                    <TableCell className="text-right text-sm text-gray-700">
                        {formatDate(scoreEntry.timestamp)}
                    </TableCell>
                </TableRow>
            );
        });
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-start p-4 bg-blue-200 py-8 space-y-8 relative">
            <Card className="w-full max-w-2xl shadow-2xl bg-orange-500">
                <CardHeader className="text-center pb-2">
                    <div className="flex justify-center mb-4 w-full">
                        <img
                            src="/assets/generated/leaderboard-banner.dim_800x200.png"
                            alt="Bitty Duck Blast Banner"
                            className="w-full h-auto max-h-48 object-contain rounded-lg"
                        />
                    </div>
                    <CardTitle className="text-4xl font-black text-black">High Scores</CardTitle>
                    <CardDescription className="text-lg text-black/80">Top Duck Hunters</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <Tabs defaultValue="alltime" className="w-full">
                        <TabsList className="grid w-full grid-cols-2 mb-4">
                            <TabsTrigger value="alltime" className="flex items-center gap-2">
                                <Trophy className="h-4 w-4" />
                                All-Time
                            </TabsTrigger>
                            <TabsTrigger value="weekly" className="flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Weekly
                            </TabsTrigger>
                        </TabsList>
                        
                        <TabsContent value="alltime" className="space-y-4">
                            <div className="border border-white/30 rounded-lg overflow-hidden bg-white">
                                <ScrollArea className="h-[400px]">
                                    <Table>
                                        <TableHeader className="sticky top-0 bg-white z-10">
                                            <TableRow>
                                                <TableHead className="w-16 text-black">Rank</TableHead>
                                                <TableHead className="text-black">Player</TableHead>
                                                <TableHead className="text-right text-black">Score</TableHead>
                                                <TableHead className="text-right text-black">Date</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>{renderScoreTable(allTimeScores, isLoadingAllTime)}</TableBody>
                                    </Table>
                                </ScrollArea>
                            </div>
                        </TabsContent>

                        <TabsContent value="weekly" className="space-y-4">
                            <div className="text-center text-sm text-black/70 font-medium mb-2">
                                Resets every Sunday at 23:59 UTC
                            </div>
                            <div className="border border-white/30 rounded-lg overflow-hidden bg-white">
                                <ScrollArea className="h-[400px]">
                                    <Table>
                                        <TableHeader className="sticky top-0 bg-white z-10">
                                            <TableRow>
                                                <TableHead className="w-16 text-black">Rank</TableHead>
                                                <TableHead className="text-black">Player</TableHead>
                                                <TableHead className="text-right text-black">Score</TableHead>
                                                <TableHead className="text-right text-black">Date</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>{renderScoreTable(weeklyScores, isLoadingWeekly)}</TableBody>
                                    </Table>
                                </ScrollArea>
                            </div>
                        </TabsContent>
                    </Tabs>

                    <Button
                        onClick={onBackToMenu}
                        variant="outline"
                        className="w-full bg-white text-orange-600 hover:bg-white/90 border-white"
                        size="lg"
                    >
                        <ArrowLeft className="mr-2 h-5 w-5" />
                        Back to Menu
                    </Button>
                </CardContent>
            </Card>

            <Dialog open={!!selectedPrincipal} onOpenChange={() => setSelectedPrincipal(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <User className="h-5 w-5" />
                            Player Details
                        </DialogTitle>
                        <DialogDescription>Player information</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        {playerNickname && (
                            <div className="bg-muted p-4 rounded-lg">
                                <p className="text-xs text-muted-foreground mb-2">Nickname</p>
                                <p className="text-lg font-bold">{playerNickname}</p>
                            </div>
                        )}
                        <div className="bg-muted p-4 rounded-lg">
                            <p className="text-xs text-muted-foreground mb-2">Internet Identity (Principal)</p>
                            <p className="font-mono text-xs break-all">{selectedPrincipal?.toString()}</p>
                        </div>
                        <Button onClick={() => setSelectedPrincipal(null)} className="w-full">
                            Close
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
