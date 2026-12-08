import express from "express";
import cors from "cors";
import aventuraRouter from "./service/aventuraService.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/aventura", aventuraRouter);

export default app;