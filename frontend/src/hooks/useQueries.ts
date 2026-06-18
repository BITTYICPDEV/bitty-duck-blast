import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import type { Score } from '../backend';
import { Principal } from '@icp-sdk/core/principal';

export function useGetAllTimeHighScores() {
    const { actor, isFetching } = useActor();

    return useQuery<Score[]>({
        queryKey: ['allTimeHighScores'],
        queryFn: async () => {
            if (!actor) return [];
            return actor.getAllTimeHighScores();
        },
        enabled: !!actor && !isFetching,
    });
}

export function useGetWeeklyHighScores() {
    const { actor, isFetching } = useActor();

    return useQuery<Score[]>({
        queryKey: ['weeklyHighScores'],
        queryFn: async () => {
            if (!actor) return [];
            return actor.getWeeklyHighScores();
        },
        enabled: !!actor && !isFetching,
    });
}

export function useRegisterNickname() {
    const { actor } = useActor();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (nickname: string) => {
            if (!actor) throw new Error('Actor not initialized');
            return actor.registerNickname(nickname);
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['hasNickname'] });
            await queryClient.invalidateQueries({ queryKey: ['myNickname'] });
        }
    });
}

export function useSubmitScore() {
    const { actor } = useActor();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (score: bigint) => {
            if (!actor) throw new Error('Actor not initialized');
            return actor.submitScore(score);
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['allTimeHighScores'] });
            await queryClient.invalidateQueries({ queryKey: ['weeklyHighScores'] });
        }
    });
}

export function useHasNickname() {
    const { actor, isFetching } = useActor();
    const { identity } = useInternetIdentity();

    return useQuery<boolean>({
        queryKey: ['hasNickname', identity?.getPrincipal().toString()],
        queryFn: async () => {
            if (!actor) throw new Error('Actor not available');
            return actor.hasNickname();
        },
        enabled: !!actor && !isFetching && !!identity,
    });
}

export function useGetMyNickname() {
    const { actor, isFetching } = useActor();
    const { identity } = useInternetIdentity();

    return useQuery<string | null>({
        queryKey: ['myNickname', identity?.getPrincipal().toString()],
        queryFn: async () => {
            if (!actor) return null;
            return actor.getMyNickname();
        },
        enabled: !!actor && !isFetching && !!identity,
    });
}

export function useGetPlayerNickname() {
    const { actor } = useActor();

    return useMutation({
        mutationFn: async (principal: Principal) => {
            if (!actor) throw new Error('Actor not initialized');
            return actor.getPlayerNickname(principal);
        }
    });
}

export function useIsNicknameTaken() {
    const { actor } = useActor();

    return useMutation({
        mutationFn: async (nickname: string) => {
            if (!actor) throw new Error('Actor not initialized');
            return actor.isNicknameTaken(nickname);
        }
    });
}

export function useIsCallerAdmin() {
    const { actor, isFetching } = useActor();
    const { identity } = useInternetIdentity();

    return useQuery<boolean>({
        queryKey: ['isCallerAdmin', identity?.getPrincipal().toString()],
        queryFn: async () => {
            if (!actor) return false;
            return actor.isCallerAdmin();
        },
        enabled: !!actor && !isFetching && !!identity,
    });
}
