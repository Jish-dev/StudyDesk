import mongoose, { Schema } from "mongoose";
import type { WorkspaceData } from "./validation.js";

// The single document makes deletion, timer updates and backup restoration atomic,
// including on standalone MongoDB. Subdocuments use the UI's stable string IDs.
const options = {
  _id: false,
  id: false,
  strict: "throw" as const,
  minimize: false,
};
const common = {
  id: { type: String, required: true },
  created: String,
  updated: String,
};
const named = {
  ...common,
  title: { type: String, required: true },
  subject: String,
  topic: String,
  remarks: String,
  source: String,
};
export const StudySettings = new Schema(
  {
    name: String,
    exam: String,
    start: String,
    end: String,
    expected: String,
    daily: Number,
    weekly: Number,
    cutoff: Number,
    minimum: Number,
    target: Number,
    correct: Number,
    negative: Number,
    intervals: [Number],
    theme: String,
    weekday: [[String]],
    sunday: [[String]],
  },
  options,
);
export const Subject = new Schema(
  { ...common, name: { type: String, required: true }, ml: String },
  options,
);
export const Topic = new Schema(
  {
    ...named,
    status: String,
    priority: String,
    difficulty: String,
    confidence: String,
    description: String,
    completed: String,
  },
  options,
);
export const StudyTask = new Schema(
  {
    ...named,
    date: String,
    start: String,
    end: String,
    duration: Number,
    actual: Number,
    priority: String,
    status: String,
    completed: String,
    description: String,
  },
  options,
);
export const Note = new Schema(
  { ...named, content: String, tags: String, pinned: Boolean },
  options,
);
export const KeyPoint = new Schema(
  {
    ...named,
    content: String,
    cue: String,
    distractors: String,
    memorized: Boolean,
    bookmarked: Boolean,
    category: String,
    importance: String,
  },
  options,
);
export const Revision = new Schema(
  {
    ...named,
    date: String,
    topicId: String,
    interval: Number,
    status: String,
    confidence: String,
    completed: String,
  },
  options,
);
export const MockTest = new Schema(
  {
    ...named,
    date: String,
    type: String,
    total: Number,
    correct: Number,
    incorrect: Number,
    unattempted: Number,
    mark: Number,
    max: Number,
    negative: Number,
    minutes: Number,
  },
  options,
);
export const Mistake = new Schema(
  {
    ...named,
    question: String,
    answer: String,
    correct: String,
    explanation: String,
    category: String,
    status: String,
  },
  options,
);
export const StudySession = new Schema(
  { ...common, subject: String, date: String, task: String, minutes: Number },
  options,
);
const StateSchema = new Schema(
  {
    settings: StudySettings,
    subjects: [Subject],
    topics: [Topic],
    tasks: [StudyTask],
    notes: [Note],
    points: [KeyPoint],
    revisions: [Revision],
    mocks: [MockTest],
    mistakes: [Mistake],
    sessions: [StudySession],
    activity: Schema.Types.Mixed,
    timer: { type: Schema.Types.Mixed, default: null },
  },
  options,
);
type Document = {
  owner: mongoose.Types.ObjectId;
  revision: number;
  data: WorkspaceData;
};
const schema = new Schema<Document>(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      immutable: true,
    },
    revision: { type: Number, default: 0, min: 0 },
    data: { type: StateSchema, required: true },
  },
  { timestamps: true, strict: "throw", minimize: false },
);
export const Workspace = mongoose.model<Document>("Workspace", schema);
