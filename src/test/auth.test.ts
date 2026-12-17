import { beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "../db/database";
import {requestEmailLinking, requestLoginLink, signOut} from "../lib/auth.ts";

const {
    mockGetUser,
    mockUpdateUser,
    mockSignInWithOtp,
    mockSignOut,
    mockInvoke,
    mockSync,
} = vi.hoisted(() => ({
    mockGetUser: vi.fn(),
    mockUpdateUser: vi.fn(),
    mockSignInWithOtp: vi.fn(),
    mockSignOut: vi.fn(),
    mockInvoke: vi.fn(),
    mockSync: vi.fn(),
}));

vi.mock("../lib/supabase", () => ({
    supabase: {
        auth: {
            getUser: mockGetUser,
            updateUser: mockUpdateUser,
            signInWithOtp: mockSignInWithOtp,
            signOut: mockSignOut,
        },
        functions: {
            invoke: mockInvoke,
        },
    },
}));

vi.mock("../db/syncMeasurements", () => ({
    syncPendingMeasurements: mockSync,
}));

describe("auth", () => {
    beforeEach(async () => {
        await db.measurements.clear();
        await db.syncQueue.clear();

        localStorage.clear();
        vi.clearAllMocks();

        Object.defineProperty(navigator, "onLine", {
            configurable: true,
            value: true,
        });

        mockGetUser.mockResolvedValue({
            data: {
                user: {
                    id: "test-user",
                    is_anonymous: true,
                },
            },
            error: null,
        });

        mockUpdateUser.mockResolvedValue({ error: null });
        mockSignInWithOtp.mockResolvedValue({ error: null });
        mockSignOut.mockResolvedValue({ error: null });

        mockInvoke.mockResolvedValue({
            data: {
                success: true,
                token: "test-deletion-token",
            },
            error: null,
        });

        mockSync.mockResolvedValue({
            synced: 0,
            remaining: 0,
        });
    });

    describe("requestEmailLinking", () => {
        it("should normalize email and link it to an anonymous account", async () => {
            await requestEmailLinking("  TEST@EXAMPLE.COM  ");

            expect(mockUpdateUser).toHaveBeenCalledWith(
                { email: "test@example.com" },
                { emailRedirectTo: window.location.origin }
            );
        });

        it("should reject an empty email", async () => {
            await expect(requestEmailLinking("   ")).rejects.toThrow(
                "Podaj adres e-mail."
            );

            expect(mockGetUser).not.toHaveBeenCalled();
        });

        it("should reject when no user is logged in", async () => {
            mockGetUser.mockResolvedValue({
                data: { user: null },
                error: null,
            });

            await expect(
                requestEmailLinking("test@example.com")
            ).rejects.toThrow("Nie znaleziono zalogowanego użytkownika.");
        });

        it("should reject when the account is not anonymous", async () => {
            mockGetUser.mockResolvedValue({
                data: {
                    user: {
                        id: "test-user",
                        is_anonymous: false,
                    },
                },
                error: null,
            });

            await expect(
                requestEmailLinking("test@example.com")
            ).rejects.toThrow("To konto nie jest kontem anonimowym.");

            expect(mockUpdateUser).not.toHaveBeenCalled();
        });

        it("should propagate Supabase errors", async () => {
            mockUpdateUser.mockResolvedValue({
                error: new Error("Email update failed"),
            });

            await expect(
                requestEmailLinking("test@example.com")
            ).rejects.toThrow("Email update failed");
        });
    });

    describe("requestLoginLink", () => {
        it("should prepare anonymous account deletion and request a login link", async () => {
            await requestLoginLink("  TEST@EXAMPLE.COM  ");

            expect(mockInvoke).toHaveBeenCalledWith(
                "prepare-anonymous-deletion",
                {
                    body: { email: "test@example.com" },
                }
            );

            expect(localStorage.getItem(
                "bp-pending-anonymous-deletion-token"
            )).toBe("test-deletion-token");

            expect(mockSignInWithOtp).toHaveBeenCalledWith({
                email: "test@example.com",
                options: {
                    shouldCreateUser: false,
                    emailRedirectTo: window.location.origin,
                },
            });
        });

        it("should not prepare deletion for a non-anonymous account", async () => {
            mockGetUser.mockResolvedValue({
                data: {
                    user: {
                        id: "test-user",
                        is_anonymous: false,
                    },
                },
                error: null,
            });

            await requestLoginLink("test@example.com");

            expect(mockInvoke).not.toHaveBeenCalled();
            expect(mockSignInWithOtp).toHaveBeenCalled();
        });

        it("should reject when preparing anonymous deletion fails", async () => {
            mockInvoke.mockResolvedValue({
                data: null,
                error: new Error("Preparation failed"),
            });

            await expect(
                requestLoginLink("test@example.com")
            ).rejects.toThrow("Preparation failed");

            expect(mockSignInWithOtp).not.toHaveBeenCalled();
        });

        it("should remove the deletion token when requesting the login link fails", async () => {
            mockSignInWithOtp.mockResolvedValue({
                error: new Error("OTP failed"),
            });

            await expect(
                requestLoginLink("test@example.com")
            ).rejects.toThrow("OTP failed");

            expect(localStorage.getItem(
                "bp-pending-anonymous-deletion-token"
            )).toBeNull();
        });
    });

    describe("signOut", () => {
        it("should reject offline logout when pending changes exist", async () => {
            Object.defineProperty(navigator, "onLine", {
                configurable: true,
                value: false,
            });

            await db.syncQueue.put({
                measurementId: "measurement-1",
                queuedAt: new Date().toISOString(),
                token: "test-token",
            });

            await expect(signOut()).rejects.toThrow(
                "Brak połączenia z internetem."
            );

            expect(mockSync).not.toHaveBeenCalled();
            expect(mockSignOut).not.toHaveBeenCalled();
        });

        it("should synchronize data before signing out", async () => {
            await signOut();

            expect(mockSync).toHaveBeenCalledTimes(1);
            expect(mockSignOut).toHaveBeenCalledWith({
                scope: "local",
            });
        });

        it("should clear local data after successful logout", async () => {
            await db.measurements.put({
                id: "measurement-1",
                sys: 120,
                dia: 80,
                pulse: 70,
                measuredAt: "2026-12-17T10:00:00.000Z",
                createdAt: "2026-12-17T10:00:00.000Z",
                updatedAt: "2026-12-17T10:00:00.000Z",
            });

            await db.syncQueue.put({
                measurementId: "measurement-1",
                queuedAt: new Date().toISOString(),
                token: "test-token",
            });

            localStorage.setItem("bp-local-user-id", "test-user");

            await signOut();

            expect(await db.measurements.count()).toBe(0);
            expect(await db.syncQueue.count()).toBe(0);
            expect(localStorage.getItem("bp-local-user-id")).toBeNull();
            expect(localStorage.getItem("bp-logged-out")).toBe("true");
        });

        it("should retry synchronization while pending items remain", async () => {
            mockSync
                .mockResolvedValueOnce({ synced: 1, remaining: 1 })
                .mockResolvedValueOnce({ synced: 1, remaining: 0 });

            await signOut();

            expect(mockSync).toHaveBeenCalledTimes(2);
            expect(mockSignOut).toHaveBeenCalledTimes(1);
        });

        it("should not clear local data when Supabase sign out fails", async () => {
            await db.measurements.put({
                id: "measurement-1",
                sys: 120,
                dia: 80,
                pulse: 70,
                measuredAt: "2026-12-17T10:00:00.000Z",
                createdAt: "2026-12-17T10:00:00.000Z",
                updatedAt: "2026-12-17T10:00:00.000Z",
            });

            mockSignOut.mockResolvedValue({
                error: new Error("Sign out failed"),
            });

            await expect(signOut()).rejects.toThrow("Sign out failed");

            expect(await db.measurements.count()).toBe(1);
        });
    });
});
