import express from "express";
import cors from "cors";
import "dotenv/config";
import checkout from "./routes/checkout.js";

const app = express();
const PORT = process.env.PORT || 8000;
app.use(cors());
app.use(express.json());

app.use("/", checkout);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
