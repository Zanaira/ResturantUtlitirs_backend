import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import { connectDB } from "./config/db.js";
import dotenv from "dotenv";
import userRoutes from "./routes/userRoutes.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5001;
connectDB();
app.listen(PORT, () => {
  console.log("Server has started on PORT:", PORT);
});

const corsOptions = {
  origin: "http://localhost:5173",
  methods: "GET,POST,PUT,DELETE,HEAD,PATCH",
  Credential: true,
};
app.use(cors(corsOptions));
app.use(cookieParser());

app.use(express.json());
app.use("/api/user", userRoutes);
