import mongoose from "mongoose";
import Ticket from "../model/ticketModel.js";

const nextStatus = { open: "in_progress", in_progress: "resolved", resolved: "open" };


// create ticket 
export const createTicket = async (req, res) => {
  const { title, description, priority } = req.body || {};
  const ticket = await Ticket.create({ title, description, priority });
  res.status(201).json(ticket);
};

// get tickets
export const getTickets = async (req, res) => {
  const { status, q = "" } = req.query;
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 5);
  const fields = {};

  if (status && !Object.keys(nextStatus).includes(status)) {
    fields.status = "Status must be open, in_progress or resolved";
  }
  if (!Number.isSafeInteger(page) || page < 1) {
    fields.page = "Page must be a whole number from 1";
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    fields.limit = "Limit must be a whole number from 1 to 100";
  }
  if (Object.keys(fields).length) {
    return res.status(400).json({ error: { message: "Invalid query", fields } });
  }

  const search = String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const filter = { title: { $regex: search, $options: "i" } };
  if (status) filter.status = status;

  const total = await Ticket.countDocuments(filter);
  const data = await Ticket.find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({ data, total, page, totalPages: Math.ceil(total / limit) });
};


// update the status of ticket 

export const updateStatus = async (req, res) => {
  const { id } = req.params;
  const ticket = mongoose.isValidObjectId(id) && (await Ticket.findById(id));
  if (!ticket) {
    return res.status(404).json({ error: { message: "Ticket not found", fields: {} } });
  }

  const { status } = req.body || {};
  if (!Object.keys(nextStatus).includes(status)) {
    const fields = { status: "Status must be open, in_progress or resolved" };
    return res.status(400).json({ error: { message: "Validation failed", fields } });
  }
  if (nextStatus[ticket.status] !== status) {
    const message = `Cannot change status from ${ticket.status} to ${status}`;
    return res.status(409).json({ error: { message, fields: {} } });
  }

  ticket.status = status;
  await ticket.save();
  res.json(ticket);
};
