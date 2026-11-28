import mongoose, { Document, Schema, Model, Types } from 'mongoose';

export interface IReview {
    number: number;
    comment?: string;
    movie: Types.ObjectId;
    user: Types.ObjectId;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface IReviewDocument extends IReview, Document {}

export interface IReviewModel extends Model<IReviewDocument> {
    findByMovie(movieId: string | Types.ObjectId): Promise<IReviewDocument[]>;
    findByUser(userId: string | Types.ObjectId): Promise<IReviewDocument[]>;
    createReview(movieId: string | Types.ObjectId, userId: string | Types.ObjectId, reviewData: Partial<IReview>): Promise<IReviewDocument>;
}

const reviewSchema = new Schema<IReviewDocument, IReviewModel>(
    {
        number: { type: Number, required: true, min: 0, max: 10 },
        comment: { type: String, trim: true, default: '' },
        movie: { type: Schema.Types.ObjectId, ref: 'Movie', required: true },
        user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    },
    { timestamps: true }
);

reviewSchema.statics.findByMovie = function (movieId: string | Types.ObjectId) {
    return this.find({ movie: movieId }).populate('user', 'username image');
};

reviewSchema.statics.findByUser = function (userId: string | Types.ObjectId) {
    return this.find({ user: userId }).populate('movie', 'title year image');
};

reviewSchema.statics.createReview = async function (movieId: string | Types.ObjectId, userId: string | Types.ObjectId, reviewData: Partial<IReview>) {
    const review = await this.create({
        ...reviewData,
        movie: movieId,
        user: userId
    });
    return review;
};

export const Review = mongoose.model<IReviewDocument, IReviewModel>('Review', reviewSchema);
