import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface Score {
    principal: Principal;
    nickname: string;
    score: bigint;
    timestamp: Time;
}
export interface UserProfile {
    nickname: string;
    highScore?: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllTimeHighScores(): Promise<Array<Score>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMyNickname(): Promise<string | null>;
    getMyTotalScore(): Promise<bigint | null>;
    getPersonalBest(): Promise<bigint | null>;
    getPlayerNickname(principal: Principal): Promise<string | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getWeeklyHighScores(): Promise<Array<Score>>;
    hasNickname(): Promise<boolean>;
    initializeAccessControl(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    isNicknameTaken(nickname: string): Promise<boolean>;
    registerNickname(nickname: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    submitScore(score: bigint): Promise<bigint>;
    toggleWeeklyLeaderboardResets(enable: boolean): Promise<void>;
}
