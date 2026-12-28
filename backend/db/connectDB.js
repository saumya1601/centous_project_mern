import mongoose from "mongoose";
import Ticket from "../model/ticketModel.js";
import Tickets from "./tickets.js";

const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/ticket_tracker";

const connectDB = async () => {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("MongoDB connected");

  if ((await Ticket.countDocuments()) === 0) await Ticket.insertMany(Tickets);
};

export default connectDB;
