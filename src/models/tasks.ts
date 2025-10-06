import mongoose, { Document, Model } from "mongoose";

export type ITask = Document & {
  title: string;
  content: string;
  state: "pending" | "completed" | "deleted";
  user: mongoose.Types.ObjectId;
  created_at: Date;
};
const Schema = mongoose.Schema;

const TasksSchema = new Schema<ITask>({
  title: {
    type: String,
    required: [true, "Please provide a title to your tasks"],
  },
  content: {
    type: String,
    required: [true, "Tasks must surely have a content"],
  },
  state: {
    type: String,
    enum: ["pending", "completed", "deleted"],
    default: "pending",
  },
  user: {
    type: mongoose.Schema.ObjectId,
    ref: "users",
    required: [true, "Tasks must belong to a user"],
  },
  created_at: {
    type: Date,
    default: Date.now,
    select: false,
  },
});

TasksSchema.index({ title: 1, user: 1 }, { unique: true });
TasksSchema.index({ state: 1 });
TasksSchema.pre(/^find/, function (this: mongoose.Query<ITask[], ITask>, next) {
  this.populate({
    path: "user",
    select: "username",
  });
  next();
});

TasksSchema.pre(/^find/, function (this: mongoose.Query<ITask[], ITask>, next) {
  const currentQuery = this.getFilter();
  if (!currentQuery.state) {
    this.setQuery({
      ...currentQuery,
      state: { $ne: "deleted" },
    });
  }
  next();
});

export const Tasks: Model<ITask> = mongoose.model<ITask>("Tasks", TasksSchema);
