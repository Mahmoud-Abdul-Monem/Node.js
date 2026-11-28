import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import { UnprocessableError } from "./errors.ts";

export const UPLOAD_DIR = path.resolve(process.cwd(), "uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const MIME_TO_EXT: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
};

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
    filename: (_req, file, cb) => {
        const ext = MIME_TO_EXT[file.mimetype] || path.extname(file.originalname).toLowerCase();
        cb(null, `${crypto.randomUUID()}${ext}`);
    },
});

export const uploadFlashcardImages = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        if (!MIME_TO_EXT[file.mimetype]) {
            return cb(new UnprocessableError("Only JPEG, PNG, WebP, and GIF images are allowed"));
        }
        cb(null, true);
    },
}).fields([
    { name: "frontImage", maxCount: 1 },
    { name: "backImage", maxCount: 1 },
]);

export async function deleteUploadedFile(filename: string | null | undefined) {
    if (!filename) return;
    await fs.promises.rm(path.join(UPLOAD_DIR, path.basename(filename)), { force: true });
}
