import { Router, Request, Response } from 'express';
import path from 'path';

export const pagesRouter = Router();

pagesRouter.get("/", (req: Request, res: Response) => {
    res.redirect("/home.html");
});

pagesRouter.get("/home.html", (req: Request, res: Response) => {
    res.sendFile("pages/home.html", { root: path.join(import.meta.dirname, "..") });
});

pagesRouter.get("/movie.html", (req: Request, res: Response) => {
    res.sendFile("pages/movie.html", { root: path.join(import.meta.dirname, "..") });
});

pagesRouter.get("/actors.html", (req: Request, res: Response) => {
    res.sendFile("pages/actors.html", { root: path.join(import.meta.dirname, "..") });
});

pagesRouter.get("/actor.html", (req: Request, res: Response) => {
    res.sendFile("pages/actor.html", { root: path.join(import.meta.dirname, "..") });
});

pagesRouter.get("/my-reviews.html", (req: Request, res: Response) => {
    res.sendFile("pages/my-reviews.html", { root: path.join(import.meta.dirname, "..") });
});

pagesRouter.get("/login.html", (req: Request, res: Response) => {
    res.sendFile("pages/login.html", { root: path.join(import.meta.dirname, "..") });
});

pagesRouter.get("/register.html", (req: Request, res: Response) => {
    res.sendFile("pages/register.html", { root: path.join(import.meta.dirname, "..") });
});

pagesRouter.get("/forgot-password.html", (req: Request, res: Response) => {
    res.sendFile("pages/forgot-password.html", { root: path.join(import.meta.dirname, "..") });
});
