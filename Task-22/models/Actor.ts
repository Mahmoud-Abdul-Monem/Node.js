import mongoose, { Document, Schema, Types } from "mongoose";

export interface IActor {
    name: string;
    images?: string[];
    birthdate?: Date;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface IActorDocument extends IActor, Document {}

const actorSchema = new Schema<IActorDocument>(
    {
        name: { type: String, required: true, index: true },
        images: {
            type: [String]
        },
        birthdate: {
            type: Date
        }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

actorSchema.virtual("movies", {
    ref: "Movie",
    localField: "_id",
    foreignField: "actors"
});

export const Actor = mongoose.model<IActorDocument>("Actor", actorSchema);
