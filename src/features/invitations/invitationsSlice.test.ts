import { describe, it, expect, vi, beforeEach } from "vitest";
import invitationsReducer, {
  fetchInvitations,
  fetchUnreadCount,
  markAsRead,
} from "./invitationsSlice";

// ===== MOCK api =====
vi.mock("../../api/client", () => ({
  api: {
    getInvitations: vi.fn(),
    getUnreadInvitationsCount: vi.fn(),
    markInvitationRead: vi.fn(),
  },
}));

// ===== Мок-данные =====
const mockInvitations = [
  {
    id: "1",
    message: "Приглашаем на собеседование",
    hrName: "Иван HR",
    hrEmail: "hr@company.com",
    createdAt: "2025-01-01T10:00:00.000Z",
    resumeId: "resume1",
    resume: { title: "Frontend-разработчик" },
  },
  {
    id: "2",
    message: "Хотим обсудить вакансию",
    hrName: "Мария HR",
    hrEmail: "maria@company.com",
    createdAt: "2025-01-02T10:00:00.000Z",
    resumeId: "resume2",
    resume: { title: "Backend-разработчик" },
  },
];

// ===== ТЕСТЫ =====
describe("invitationsSlice", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ----- fetchInvitations -----
  describe("fetchInvitations", () => {
    it("pending должен установить status=loading", () => {
      const state = invitationsReducer(undefined, { type: "unknown" });
      const newState = invitationsReducer(
        state,
        fetchInvitations.pending("", undefined),
      );

      expect(newState.status).toBe("loading");
      expect(newState.error).toBeNull();
    });

    it("fulfilled должен сохранить приглашения", () => {
      const state = invitationsReducer(undefined, { type: "unknown" });

      const newState = invitationsReducer(
        state,
        fetchInvitations.fulfilled(mockInvitations, "", undefined),
      );

      expect(newState.status).toBe("succeeded");
      expect(newState.invitations).toHaveLength(2);
      expect(newState.invitations[0].hrName).toBe("Иван HR");
      expect(newState.invitations[0].resume.title).toBe("Frontend-разработчик");
    });

    it("rejected должен установить error", () => {
      const state = invitationsReducer(undefined, { type: "unknown" });

      const newState = invitationsReducer(
        state,
        fetchInvitations.rejected(new Error("Ошибка сети"), "", undefined),
      );

      expect(newState.status).toBe("failed");
      expect(newState.error).toBe("Ошибка сети");
    });
  });
  describe("unread count", () => {
    it("fulfilled должен сохранить количество непрочитанных", () => {
      const state = invitationsReducer(undefined, { type: "unknown" });
      const newState = invitationsReducer(
        state,
        fetchUnreadCount.fulfilled({ count: 2 }, "", undefined),
      );
      expect(newState.unreadCount).toBe(2);
    });

    it("markAsRead должен уменьшить счётчик и пометить прочитанным", () => {
      const stateWithInvitations = {
        invitations: [
          {
            id: "1",
            message: "Test",
            hrName: "HR",
            hrEmail: "hr@test.com",
            isRead: false,
            createdAt: "2025-01-01",
            resumeId: "r1",
            resume: { title: "Resume" },
          },
        ],
        unreadCount: 1,
        status: "succeeded" as const,
        error: null,
      };

      const newState = invitationsReducer(
        stateWithInvitations,
        markAsRead.fulfilled("1", "", "1"),
      );

      expect(newState.invitations[0].isRead).toBe(true);
      expect(newState.unreadCount).toBe(0);
    });
  });
});
