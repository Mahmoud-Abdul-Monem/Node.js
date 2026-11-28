process.loadEnvFile();

import express, { Request, Response, NextFunction } from 'express';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import { connectToMongoDB } from './db/index.ts';
import authRoutes from './routes/auth.routes.ts';
import movieRoutes from './routes/movie.routes.ts';
import actorRoutes from './routes/actor.routes.ts';
import reviewRoutes from './routes/review.routes.ts';
import { pagesRouter } from "./routes/pages.routes.ts";

const app = express();

app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(new Date().toLocaleString(), req.method, req.url);
  next();
});

await connectToMongoDB();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use("/uploads", express.static("uploads"));

const sessionSecret = process.env.SESSION_SECRET || 'fallback_secret';
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/movie-app';

app.use(
  session({
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: mongoUri,
      collectionName: 'sessions',
    }),
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24 * 7,
    },
  })
);

// Routes mounting
app.use('/auth', authRoutes);
app.use('/api/movies', movieRoutes);
app.use('/api/actors', actorRoutes);
app.use('/api/reviews', reviewRoutes);
app.use(pagesRouter);

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.log('err', err);
  res.status(500).json({ error: 'something went wrong' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`listening on port ${PORT}`);
});
