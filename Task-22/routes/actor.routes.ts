import { Router, Request, Response, NextFunction } from 'express';
import { Actor } from '../models/Actor.ts';
import { validateObjectId } from '../middleware/validateObjectId.ts';
import { checkAuth } from '../middleware/checkAuth.ts';
import { upload } from '../middleware/upload.ts';
import { validateBody } from '../middleware/validateBody.ts';
import { createActorSchema, updateActorSchema } from '../validation-schemas/actor.schema.js';

const router = Router();

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { search } = req.query;
        let query: any = {};
        if (search) {
            query.name = { $regex: search, $options: 'i' };
        }
        const data = await Actor.find(query);
        return res.status(200).json({ data });
    } catch (err) {
        next(err);
    }
});

router.get('/:id', validateObjectId('id'), async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id;
        const data = await Actor.findById(id).populate("movies", "title year image");
        if (!data) {
            return res.status(404).json({ error: "actor not found" });
        }
        return res.status(200).json({ data });
    } catch (err) {
        next(err);
    }
});

router.post('/', checkAuth, upload.array('images', 5), validateBody(createActorSchema), async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { name, birthdate } = req.body;
        const files = req.files as Express.Multer.File[] | undefined;
        const images = files ? files.map(file => file.filename) : [];

        const actor = await Actor.create({
            name,
            birthdate,
            images
        });

        return res.status(201).json({
            message: "actor created successfully",
            data: actor
        });
    } catch (err) {
        next(err);
    }
});

router.patch('/:id', checkAuth, validateObjectId('id'), upload.array('images', 5), validateBody(updateActorSchema), async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id;
        const actor = await Actor.findById(id);
        if (!actor) {
            return res.status(404).json({ error: "actor not found" });
        }

        const updateData: any = { ...req.body };
        const files = req.files as Express.Multer.File[] | undefined;
        if (files && files.length > 0) {
            updateData.images = files.map(file => file.filename);
        }

        const updatedActor = await Actor.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });

        return res.status(200).json({
            message: "actor updated successfully",
            data: updatedActor
        });
    } catch (err) {
        next(err);
    }
});

router.delete('/:id', checkAuth, validateObjectId('id'), async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id;
        const actor = await Actor.findById(id);
        if (!actor) {
            return res.status(404).json({ error: "actor not found" });
        }

        await Actor.findByIdAndDelete(id);

        return res.status(200).json({
            message: "actor deleted successfully"
        });
    } catch (err) {
        next(err);
    }
});

export default router;
