import mongoose, { type Document, Schema } from 'mongoose';

export interface IEventMedia {
  url: string;
  type: 'photo' | 'video';
}

export interface IEvent extends Document {
  title: string;
  description: string;
  date: Date;
  type: 'past' | 'upcoming';
  coverImage: string;
  media: IEventMedia[];
  createdAt: Date;
  updatedAt: Date;
}

const eventMediaSchema = new Schema<IEventMedia>(
  {
    url: {
      type: String,
      required: [true, 'Media URL is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: ['photo', 'video'],
      required: [true, 'Media type is required'],
    },
  },
  { _id: false },
);

const eventSchema = new Schema<IEvent>(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: [180, 'Title cannot exceed 180 characters'],
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    type: {
      type: String,
      enum: ['past', 'upcoming'],
      required: [true, 'Event type is required'],
    },
    coverImage: {
      type: String,
      default: '',
      trim: true,
    },
    media: {
      type: [eventMediaSchema],
      default: [],
    },
  },
  { timestamps: true },
);

export const Event = mongoose.model<IEvent>('Event', eventSchema);
