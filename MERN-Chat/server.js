const express = require("express");
const dotenv = require("dotenv");
dotenv.config();
const http = require("http");
const socketio = require("socket.io");
const mongoose = require("mongoose");
const userRouter = require("./routes/userRoute");
const socketIo = require("./socket");
const cors = require("cors");
const groupRouter = require("./routes/groupRoutes");
const messageRouter = require("./routes/messageRoutes");

const app = express();
const server = http.createServer(app);

const io = socketio(server, {
  origin: ["http://localhost:5173"],
  methods: ["GET", "POST"],
  credentials: true,
});
//middlewares
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());

//connect to db
mongoose
  .connect(process.env.MONGO_URL)
  .then(() => {
    console.log("Connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });

//initialize routes
socketIo(io);

//our routes
app.use("/api/user", userRouter);
app.use("/api/groups", groupRouter);
app.use("/api/messages", messageRouter);

//start server
const PORT = process.env.PORT || 5000;
server.listen(process.env.PORT, () => {
  console.log(`Server is running on port ${process.env.PORT}`);
});
