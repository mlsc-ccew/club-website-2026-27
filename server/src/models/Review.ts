import mongoose, { type Document, Schema } from 'mongoose';

export interface IReview extends Document {
  author: string;
  role: string;
  text: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true,
      maxlength: [120, 'Author name cannot exceed 120 characters'],
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      trim: true,
      maxlength: [120, 'Role cannot exceed 120 characters'],
    },
    text: {
      type: String,
      required: [true, 'Review text is required'],
      trim: true,
      maxlength: [1500, 'Review text cannot exceed 1500 characters'],
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

export const Review = mongoose.model<IReview>('Review', reviewSchema);
