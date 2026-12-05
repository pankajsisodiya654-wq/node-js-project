const mongoose = require("mongoose");
const Note = require("../models/Note");

function validObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// POST /api/notes
async function createNote(req, res, next) {
  try {
    const { title, content } = req.body;
    if (!title || !String(title).trim() || !content || !String(content).trim()) {
      return res.status(400).json({ message: "Title and content are required" });
    }

    const note = await Note.create({
      title: String(title).trim(),
      content: String(content).trim(),
      userId: req.user.id
    });

    return res.status(201).json({ message: "Note created", note });
  } catch (error) {
    next(error);
  }
}

// GET /api/notes
async function getNotes(req, res, next) {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const skip = (page - 1) * limit;

    const [notes, total] = await Promise.all([
      Note.find({ userId: req.user.id }).sort({ updatedAt: -1 }).skip(skip).limit(limit),
      Note.countDocuments({ userId: req.user.id })
    ]);

    return res.json({
      notes,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/notes/search?q=keyword
async function searchNotes(req, res, next) {
  try {
    const q = String(req.query.q || "").trim();
    if (!q) return res.status(400).json({ message: "Search query 'q' is required" });

    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");

    const notes = await Note.find({
      userId: req.user.id,
      $or: [{ title: regex }, { content: regex }]
    }).sort({ updatedAt: -1 }).limit(100);

    return res.json({ query: q, count: notes.length, notes });
  } catch (error) {
    next(error);
  }
}

// GET /api/notes/:id
async function getNoteById(req, res, next) {
  try {
    if (!validObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid note id" });
    }

    const note = await Note.findOne({ _id: req.params.id, userId: req.user.id });
    if (!note) return res.status(404).json({ message: "Note not found" });

    return res.json({ note });
  } catch (error) {
    next(error);
  }
}

// PUT /api/notes/:id
async function updateNote(req, res, next) {
  try {
    if (!validObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid note id" });
    }

    const updates = {};
    if (req.body.title !== undefined) {
      if (!String(req.body.title).trim()) {
        return res.status(400).json({ message: "Title cannot be empty" });
      }
      updates.title = String(req.body.title).trim();
    }
    if (req.body.content !== undefined) {
      if (!String(req.body.content).trim()) {
        return res.status(400).json({ message: "Content cannot be empty" });
      }
      updates.content = String(req.body.content).trim();
    }
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "Provide title or content to update" });
    }

    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!note) return res.status(404).json({ message: "Note not found" });
    return res.json({ message: "Note updated", note });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/notes/:id
async function deleteNote(req, res, next) {
  try {
    if (!validObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid note id" });
    }

    const note = await Note.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!note) return res.status(404).json({ message: "Note not found" });
    return res.json({ message: "Note deleted" });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createNote,
  getNotes,
  searchNotes,
  getNoteById,
  updateNote,
  deleteNote
};
