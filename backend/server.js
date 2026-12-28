import express from "express";
import cors from "cors";
import connectDB from "./db/connectDB.js";
import ticketRoutes from "./route/ticketRoutes.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
  });
  next();
});

app.use(cors());
app.use(express.json());

app.use("/api/tickets", ticketRoutes);

app.use((req, res) => {
  res.status(404).json({ error: { message: "Route not found", fields: {} } });
});

app.use((err, req, res, next) => {
  if (err.name === "ValidationError") {
    const fields = {};
    for (const key in err.errors) fields[key] = err.errors[key].message;
    return res.status(400).json({ error: { message: "Validation failed", fields } });
  }

  const status = err.status || 500;
  if (status === 500) console.error(err);
  const message = status === 500 ? "Something went wrong" : err.message;
  res.status(status).json({ error: { message, fields: {} } });
});

await connectDB();
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
