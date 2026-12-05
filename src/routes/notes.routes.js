const express = require("express");
const requireAuth = require("../middleware/requireAuth");
const {
  createNote,
  getNotes,
  searchNotes,
  getNoteById,
  updateNote,
  deleteNote
} = require("../controllers/notes.controller");

const router = express.Router();

// Every notes endpoint requires a valid login token.
router.use(requireAuth);

router.route("/")
  .post(createNote)
  .get(getNotes);

router.get("/search", searchNotes);
router.route("/:id")
  .get(getNoteById)
  .put(updateNote)
  .delete(deleteNote);

module.exports = router;
