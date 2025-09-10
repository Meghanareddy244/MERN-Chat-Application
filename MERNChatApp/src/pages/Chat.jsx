import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { api } from "../lib/api";
import { getSocket, disconnectSocket } from "../lib/socket";
import { setGroups } from "../redux/groupSlice";
import { setMessages, addMessage, clearMessages } from "../redux/messageSlice";
import GroupsSidebar from "../components/SideBar";
import ChatWindow from "../components/ChatWindow";
import CreateGroupModal from "../components/CreateGroupModel";

const Chat = () => {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.user.user);
  const groups = useSelector((s) => s.groups.groups);
  const messages = useSelector((s) => s.messages.messages);

  const [selectedGroup, setSelectedGroup] = useState(null);
  const [typingUser, setTypingUser] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const socketRef = useRef(null);
  const selectedGroupRef = useRef(null);
  const isMemberRef = useRef(false);

  // Keep a ref of the currently selected group for socket handlers
  useEffect(() => {
    selectedGroupRef.current = selectedGroup;
    isMemberRef.current = selectedGroup ? isMember(selectedGroup) : false;
  }, [selectedGroup]);

  // 1) Initialize socket for this user (once per user)
  useEffect(() => {
    if (!user?._id) return;
    const socket = getSocket(user);
    socketRef.current = socket;

    // Incoming realtime events
    const onMessage = (msg) => {
      const current = selectedGroupRef.current;
      const member = isMemberRef.current;
      if (msg?.groupId === current?._id && member) {
        dispatch(addMessage(msg));
      }
    };
    const onTyping = ({ username }) => setTypingUser(username);
    const onStopTyping = () => setTypingUser(null);
    const onGroupDeleted = async ({ groupId }) => {
      try {
        if (selectedGroupRef.current?._id === groupId) {
          setSelectedGroup(null);
          dispatch(clearMessages());
        }
        // Remove from local state without refetch
        dispatch((dispatchFn, getState) => {
          const state = getState();
          const current = state.groups?.groups || [];
          const filtered = current.filter((g) => g._id !== groupId);
          dispatchFn(setGroups(filtered));
        });
      } catch (e) {
        // no-op
      }
    };
    const onGroupCreated = async (created) => {
      try {
        if (created && created._id) {
          // append without duplicates using Redux state
          dispatch((dispatchFn, getState) => {
            const state = getState();
            const current = state.groups?.groups || [];
            const exists = current.some((g) => g._id === created._id);
            if (!exists) {
              dispatchFn(setGroups([...current, created]));
              return;
            }
          });
        }
        // fallback: refetch
        const { data } = await api.get("/groups");
        dispatch(setGroups(data || []));
      } catch (e) {
        // no-op
      }
    };

    socket.on("message received", onMessage);
    socket.on("user typing", onTyping);
    socket.on("user stopped typing", onStopTyping);
    socket.on("group deleted", onGroupDeleted);
    socket.on("group created", onGroupCreated);

    // Cleanup listeners on unmount/user change, but keep the socket alive across group changes
    return () => {
      socket.off("message received", onMessage);
      socket.off("user typing", onTyping);
      socket.off("user stopped typing", onStopTyping);
      socket.off("group deleted", onGroupDeleted);
      socket.off("group created", onGroupCreated);
      disconnectSocket();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id, dispatch]);

  // 2) Load groups on mount
  useEffect(() => {
    (async () => {
      const { data } = await api.get("/groups");
      dispatch(setGroups(data || []));
    })();
  }, [dispatch]);

  // Helpers
  const isMember = (g) => g?.members?.some((m) => m._id === user?._id);

  // 3) When user selects a group
  const openGroup = async (g) => {
    // Leave previous room
    if (socketRef.current && selectedGroup?._id) {
      socketRef.current.emit("leave room", selectedGroup._id);
    }
    setSelectedGroup(g);
    dispatch(clearMessages());

    // Only members can join room and fetch messages
    if (isMember(g)) {
      // Join room for realtime
      socketRef.current?.emit("join room", g._id);

      // Load message history (newest first in your API)
      const { data } = await api.get(`/messages/${g._id}`);
      dispatch(setMessages([...data].reverse()));
    }
  };

  // 4) Join/Leave group
  const joinGroup = async (groupId) => {
    await api.post(`/groups/${groupId}/join`);
    const { data } = await api.get("/groups");
    dispatch(setGroups(data));
  };
  const leaveGroup = async (groupId) => {
    await api.delete(`/groups/${groupId}/leave`);
    const { data } = await api.get("/groups");
    dispatch(setGroups(data));
    if (selectedGroup?._id === groupId) {
      setSelectedGroup(null);
      dispatch(clearMessages());
    }
  };

  // 5) Create group
  const createGroup = async ({ name, description }) => {
    const { data: created } = await api.post("/groups", { name, description });
    // refresh my list
    const { data } = await api.get("/groups");
    dispatch(setGroups(data));
    setShowCreate(false);
    // notify others with full group object if available
    socketRef.current?.emit("group created", created || { name });
  };

  // 6) Send message
  const sendMessage = async (text) => {
    if (!text.trim() || !selectedGroup) return;
    const { data } = await api.post("/messages", {
      content: text.trim(),
      groupId: selectedGroup._id,
    });
    // API returns { populatedMessage }
    const msg = { ...data.populatedMessage, groupId: selectedGroup._id };
    dispatch(addMessage(msg)); // optimistic append
    socketRef.current?.emit("new message", msg); // notify others
  };

  // 7) Typing indicator
  const emitTyping = (typing) => {
    if (!selectedGroup) return;
    socketRef.current?.emit(typing ? "typing" : "stop typing", {
      groupId: selectedGroup._id,
      username: user.username,
    });
  };

  // 8) Delete group (only for admin)
  const deleteGroup = async (groupId) => {
    try {
      await api.delete(`/groups/${groupId}`, {
        headers: {
          Authorization: `Bearer ${user.token}`, // pass token to check admin
        },
      });
      // If the deleted group is currently open, reset selection
      if (selectedGroup?._id === groupId) {
        setSelectedGroup(null);
        dispatch(clearMessages());
      }
      // Remove from local state
      dispatch((dispatchFn, getState) => {
        const state = getState();
        const current = state.groups?.groups || [];
        const filtered = current.filter((g) => g._id !== groupId);
        dispatchFn(setGroups(filtered));
      });
      // Notify others via realtime channel
      socketRef.current?.emit("delete group", groupId);
    } catch (error) {
      console.error("Delete group failed:", error);
      alert(error.response?.data?.message || "Failed to delete group");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login"; // redirect to login
  };

  return (
    <div className="h-screen w-screen bg-slate-50 flex">
      <GroupsSidebar
        groups={groups}
        userId={user?._id}
        selectedId={selectedGroup?._id}
        onSelect={openGroup}
        onJoin={joinGroup}
        onLeave={leaveGroup}
        onCreate={() => setShowCreate(true)}
        isMember={isMember}
        onLogout={handleLogout}
        onDelete={deleteGroup}
      />

      <div className="flex-1 bg-white">
        {selectedGroup ? (
          <ChatWindow
            group={selectedGroup}
            messages={messages}
            onSend={sendMessage}
            onTyping={emitTyping}
            typingUser={typingUser}
            canSend={isMember(selectedGroup)}
          />
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-500">
            <svg
              className="w-16 h-16 opacity-40"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path d="M8 10h8M6 14h10M4 6h16M7 19l5-5 5 5" strokeWidth="1.5" />
            </svg>
            <h2 className="text-xl font-semibold mt-4">Welcome</h2>
            <p className="text-sm">Select a group on the left to start</p>
          </div>
        )}
      </div>

      <CreateGroupModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreate={createGroup}
      />
    </div>
  );
};

export default Chat;
