import mongoose, { Document, Schema, Model, Types } from 'mongoose';
import { Review } from './Review.ts';

export interface IMovie {
    title: string;
    year: number;
    genres: string[];
    description: string;
    trailerLink: string;
    image?: string | null;
    director: string;
    actors?: Types.ObjectId[];
    createdAt?: Date;
    updatedAt?: Date;
}

export interface IMovieDocument extends IMovie, Document {}

export interface IMovieModel extends Model<IMovieDocument> {
    updateMovie(id: string | Types.ObjectId, updateData: Partial<IMovie>): Promise<IMovieDocument | null>;
}

const movieSchema = new Schema<IMovieDocument, IMovieModel>(
    {
        title: { type: String, required: true, trim: true, index: true },
        year: { type: Number, required: true },
        genres: { type: [String], required: true },
        description: { type: String, required: true },
        trailerLink: { type: String, required: true },
        image: { type: String, default: null },
        director: { type: String, required: true, trim: true },
        actors: [{ type: Schema.Types.ObjectId, ref: 'Actor' }],
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

movieSchema.virtual('reviews', {
    ref: 'Review',
    localField: '_id',
    foreignField: 'movie',
});

movieSchema.pre('findOneAndDelete', async function () {
    const docToDel = await this.model.findOne(this.getFilter());
    if (docToDel) {
        await Review.deleteMany({ movie: docToDel._id });
    }
});

movieSchema.statics.updateMovie = function (id: string | Types.ObjectId, updateData: Partial<IMovie>) {
    return this.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
    );
};

export const Movie = mongoose.model<IMovieDocument, IMovieModel>('Movie', movieSchema);
