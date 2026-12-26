const mongoose = require('mongoose');
const { isTaskOverdue } = require('../utils/dateUtils');

const VALID_PRIORITIES = ['Low', 'Medium', 'High'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Tên công việc là bắt buộc'],
      trim: true,
      minlength: [1, 'Tên công việc không được để trống'],
      maxlength: [200, 'Tên công việc không được vượt quá 200 ký tự'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [2000, 'Mô tả không được vượt quá 2000 ký tự'],
    },
    createdAt: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
    deadline: {
      type: Date,
      required: [true, 'Hạn hoàn thành là bắt buộc'],
    },
    priority: {
      type: String,
      enum: {
        values: VALID_PRIORITIES,
        message: 'Mức độ ưu tiên phải là Low, Medium hoặc High',
      },
      default: 'Medium',
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    collection: 'tasks',
    versionKey: false,
    timestamps: false,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        delete ret.id;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (_doc, ret) => {
        delete ret.id;
        return ret;
      },
    },
  }
);

// Dynamic computed field: NEVER persisted in MongoDB collection
taskSchema.virtual('isOverdue').get(function () {
  return isTaskOverdue(this);
});

// Helpful indexes for filtering and sorting
taskSchema.index({ isCompleted: 1, deadline: 1 });
taskSchema.index({ priority: 1 });
taskSchema.index({ createdAt: -1 });

const Task = mongoose.model('Task', taskSchema);

module.exports = {
  Task,
  VALID_PRIORITIES,
};

