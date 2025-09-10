const express = require("express");
const groupRouter = express.Router();
const Group = require("../models/GroupModel");
const { protect } = require("../middleware/authMiddleware");
//import { getIo } from "socket.js";

groupRouter.post("/", protect, async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!req.user.isAdmin) {
      req.user.isAdmin = true;
      await req.user.save();
    }

    const group = await Group.create({
      name,
      description,
      admin: req.user._id,
      members: [req.user._id],
    });
    const populatedGroup = await Group.findById(group._id)
      .populate("admin", "username email")
      .populate("members", "username email");
    res.status(201).json({ populatedGroup });
  } catch (error) {
    res.status(201).json({ message: error.message });
  }
});

//getting all routes
groupRouter.get("/", protect, async (req, res) => {
  try {
    const groups = await Group.find()
      .populate("admin", "username email")
      .populate("members", "username email");
    res.json(groups);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

//join groups
groupRouter.post("/:groupId/join", protect, async (req, res) => {
  try {
    const { groupId } = req.params;
    const group = await Group.findById(groupId);
    if (!group) {
      res.status(404).json({ message: "Group not found" });
    }
    if (group.members.includes(req.user._id)) {
      return res
        .status(400)
        .json({ message: "already a member of this group" });
    }
    group.members.push(req.user._id);
    await group.save();
    res.status(201).json({ message: "Joined group successfully" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// leave group
groupRouter.delete("/:groupId/leave", protect, async (req, res) => {
  try {
    const { groupId } = req.params;

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    // Check if user is in the members list
    const isMember = group.members.includes(req.user._id);
    if (!isMember) {
      return res
        .status(400)
        .json({ message: "You are not a member of this group" });
    }

    // Remove the user from members array
    group.members = group.members.filter(
      (memberId) => memberId.toString() !== req.user._id.toString()
    );
    await group.save();

    res.status(200).json({ message: "Left group successfully" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// delete group (only admin)
groupRouter.delete("/:groupId", protect, async (req, res) => {
  try {
    const { groupId } = req.params;
    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }
    // check if logged-in user is the admin
    if (group.admin._id.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "Only the admin can delete this group" });
    }
    await Group.findByIdAndDelete(groupId);
    // const io = getIo();
    // io.emit("delete group", groupId);
    res.status(200).json({ message: "Group deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = groupRouter;
