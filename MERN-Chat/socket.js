const socketIo = (io) => {
  const connectedUsers = new Map();

  //handle new socket connections
  io.on("connection", (socket) => {
    let authPayload = socket.handshake.auth;

    // --- START: NEW ROBUST AUTH LOGIC ---
    if (!authPayload || Object.keys(authPayload).length === 0) {
      console.log(
        "Auth object is empty, attempting to parse from URL query..."
      );
      try {
        const url = new URL(
          socket.handshake.url,
          `http://${socket.handshake.headers.host}`
        );
        const authParam = url.searchParams.get("auth");
        if (authParam) {
          authPayload = JSON.parse(authParam);
        }
      } catch (err) {
        console.error("Failed to manually parse auth from URL:", err);
      }
    }
    // --- END: NEW ROBUST AUTH LOGIC ---

    // get user from the now-populated authPayload
    const user = authPayload.user;
    console.log("user connected", user?.username);

    // ---- JOIN ROOM ----
    socket.on("join room", (groupId) => {
      console.log("joining room", groupId);
      socket.join(groupId);
      connectedUsers.set(socket.id, { user, room: groupId });

      const usersInRoom = Array.from(connectedUsers.values())
        .filter((u) => u.room === groupId)
        .map((u) => u.user);

      io.in(groupId).emit("users in room", usersInRoom);

      socket.to(groupId).emit("notification", {
        type: "USER_JOINED",
        message: `${user.username} joined the room`,
        user: user,
      });
    });

    // ---- LEAVE ROOM ----
    socket.on("leave room", (groupId) => {
      console.log(`${user.username} leaving room ${groupId}`);
      socket.leave(groupId);

      if (connectedUsers.has(socket.id)) {
        socket.to(groupId).emit("user left", user?._id);
      }
    });

    // ---- NEW MESSAGE ----
    socket.on("new message", (message) => {
      console.log("new message", message);
      socket.to(message.groupId).emit("message received", message);
    });

    // ---- DELETE GROUP (Admin only) ----
    socket.on("delete group", (groupId) => {
     console.log(`Group ${groupId} deleted by admin`);

      // Notify ALL connected users so they can remove from their sidebar
      io.emit("group deleted", {
        groupId,
        message: "This group has been deleted by the admin.",
      });

      // Make all sockets leave the room
      io.in(groupId).socketsLeave(groupId);
    });

    // ---- GROUP CREATED ----
    socket.on("group created", (payload) => {
      // Broadcast to all connected users so they can refresh their group lists
      io.emit("group created", payload || {});
    });

    // ---- DISCONNECT ----
    socket.on("disconnect", () => {
      console.log(`${user.username} disconnected`);
      if (connectedUsers.has(socket.id)) {
        const userData = connectedUsers.get(socket.id);
        socket.to(userData.room).emit("user left", user?._id);
        connectedUsers.delete(socket.id);
      }
    });

    // ---- TYPING ----
    socket.on("typing", ({ groupId, username }) => {
      socket.to(groupId).emit("user typing", { username });
    });

    socket.on("stop typing", ({ groupId }) => {
      socket
        .to(groupId)
        .emit("user stopped typing", { username: user?.username });
    });
  });
};

module.exports = socketIo;
