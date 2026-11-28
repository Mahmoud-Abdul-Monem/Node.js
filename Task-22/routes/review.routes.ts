import { Router, Request, Response, NextFunction } from 'express';
import { Review } from '../models/Review.ts';
import { checkAuth } from '../middleware/checkAuth.ts';
import { validateObjectId } from '../middleware/validateObjectId.ts';
import { validateBody } from '../middleware/validateBody.ts';
import { createReviewSchema, updateReviewSchema } from '../validation-schemas/review.schema.js';

const router = Router();

router.get('/my', checkAuth, async (req: Request, res: Response, next: NextFunction) => {
    try {
        const data = await Review.findByUser(req.user!._id);
        return res.status(200).json({ data });
    } catch (err) {
        next(err);
    }
});

router.post('/:movieId', checkAuth, validateObjectId('movieId'), validateBody(createReviewSchema), async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = req.params.movieId;
        const user = req.user!;
        const review = await Review.createReview(id, user._id, req.body);
        return res.status(201).json({
            message: "review added successfully",
            data: review
        });
    } catch (err) {
        next(err);
    }
});

router.patch('/:id', checkAuth, validateObjectId('id'), validateBody(updateReviewSchema), async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id;
        const review = await Review.findById(id);
        if (!review) {
            return res.status(404).json({ error: "review not found" });
        }

        if (review.user.toString() !== req.user!._id.toString()) {
            return res.status(403).json({ error: "you are not authorized to update this review" });
        }

        Object.assign(review, req.body);
        await review.save();

        return res.status(200).json({
            message: "review updated successfully",
            data: review
        });
    } catch (err) {
        next(err);
    }
});

router.delete('/:id', checkAuth, validateObjectId('id'), async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = req.params.id;
        const review = await Review.findById(id);
        if (!review) {
            return res.status(404).json({ error: "review not found" });
        }

        if (review.user.toString() !== req.user!._id.toString()) {
            return res.status(403).json({ error: "you are not authorized to delete this review" });
        }

        await Review.findByIdAndDelete(id);

        return res.status(200).json({
            message: "review deleted successfully"
        });
    } catch (err) {
        next(err);
    }
});

export default router;
