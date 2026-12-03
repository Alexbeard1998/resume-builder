import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../api/client";

// Тип приглашения
export interface Invitation {
  id: string;
  message: string;
  hrName: string;
  hrEmail: string;
  createdAt: string;
  resumeId: string;
  isRead: boolean;
  resume: {
    title: string;
  };
}

interface InvitationsState {
  invitations: Invitation[];
  unreadCount: number;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: InvitationsState = {
  invitations: [],
  unreadCount: 0,
  status: "idle",
  error: null,
};

// Thunk для загрузки приглашений
export const fetchInvitations = createAsyncThunk(
  "invitations/fetch",
  async () => {
    return api.getInvitations();
  },
);

export const fetchUnreadCount = createAsyncThunk(
  "invitations/fetchUnreadCount",
  async () => {
    return api.getUnreadInvitationsCount();
  },
);

export const markAsRead = createAsyncThunk(
  "invitations/markAsRead",
  async (id: string) => {
    await api.markInvitationRead(id);
    return id;
  },
);

const invitationsSlice = createSlice({
  name: "invitations",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchInvitations.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchInvitations.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.invitations = action.payload;
      })
      .addCase(fetchInvitations.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Ошибка загрузки";
      })
      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload.count;
      })
      .addCase(markAsRead.fulfilled, (state, action) => {
        const inv = state.invitations.find((i) => i.id === action.payload);
        if (inv) inv.isRead = true;
        if (state.unreadCount > 0) state.unreadCount -= 1;
      });
  },
});

export default invitationsSlice.reducer;
