import { Router } from "express";
import { createTicket, getTickets, updateStatus } from "../controller/ticketController.js";

const router = Router();

router.post("/", createTicket);
router.get("/", getTickets);
router.patch("/:id", updateStatus);

export default router;
