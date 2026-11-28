import express from "express";
import { pagesRouter } from "./routes/pages.routes.js";
import { authRouter } from "./routes/auth.routes.js";
import cookieParser from "cookie-parser";
import { postRouter } from "./routes/post.routes.js";
import path from "path";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
process.loadEnvFile();
app.use((req, res, next) => {
  console.log(new Date().toLocaleString(), req.method, req.url);
  next();
});


app.use(cookieParser())

// Uploaded post images are stored in the project's uploads directory.
app.use("/uploads", express.static(path.join(import.meta.dirname, "uploads")));


app.use("/auth", authRouter)
app.use("/api/posts", postRouter)

app.use(pagesRouter);


app.use((err, req, res, next) => {
  console.log("err", err);
  res.status(500).json({ error: "something went wrong" });
});

app.listen(3000, () => {
  console.log("listening on port 3000");
});
