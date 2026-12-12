import { Router } from "express";
import {
  createTutor,
  listTutorAccounts,
  resetTutorPassword,
  deleteTutor
} from "../controllers/adminController.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();

router.use(authenticate, requireRole("admin"));

router.get("/tutors", listTutorAccounts);
router.post("/tutors", createTutor);
router.patch("/tutors/:id/password", resetTutorPassword);
router.delete("/tutors/:id", deleteTutor);

export default router;
