import mongoose, { type Document, Schema } from 'mongoose';

export interface ITeamQA {
  question: string;
  answer: string;
}

export interface ITeamMember extends Document {
  name: string;
  role: string;
  team: string;
  photoUrl: string;
  qa: ITeamQA[];
  createdAt: Date;
  updatedAt: Date;
}

const teamQASchema = new Schema<ITeamQA>(
  {
    question: {
      type: String,
      required: [true, 'Question is required'],
      trim: true,
    },
    answer: {
      type: String,
      required: [true, 'Answer is required'],
      trim: true,
    },
  },
  { _id: false },
);

const teamMemberSchema = new Schema<ITeamMember>(
  {
    name: {
      type: String,
      required: [true, 'Member name is required'],
      trim: true,
      maxlength: [120, 'Name cannot exceed 120 characters'],
    },
    role: {
      type: String,
      required: [true, 'Member role is required'],
      trim: true,
      maxlength: [120, 'Role cannot exceed 120 characters'],
    },
    team: {
      type: String,
      required: [true, 'Team name is required'],
      trim: true,
      maxlength: [80, 'Team name cannot exceed 80 characters'],
    },
    photoUrl: {
      type: String,
      default: '',
      trim: true,
    },
    qa: {
      type: [teamQASchema],
      default: [],
    },
  },
  { timestamps: true },
);

export const TeamMember = mongoose.model<ITeamMember>('TeamMember', teamMemberSchema);
