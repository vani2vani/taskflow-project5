import React from "react";

const priorityColors = {
  high: "border-l-danger",
  medium: "border-l-amber-500",
  low: "border-l-flow-500",
};

const priorityLabels = {
  high: "High",
  medium: "Medium",
  low: "Low",
};

export default function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const isOverdue =
    task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "done";

  return (
    <div
      className={`bg-white rounded-lg shadow-sm border border-gray-100 border-l-4 ${priorityColors[task.priority]} p-4 mb-3`}
    >
      <div className="flex justify-between items-start gap-2">
        <h4 className="font-display font-medium text-ink text-sm leading-snug">{task.title}</h4>
        <span className="text-xs font-mono text-gray-400 shrink-0">
          {priorityLabels[task.priority]}
        </span>
      </div>

      {task.description && (
        <p className="text-sm text-gray-500 mt-1.5 line-clamp-2">{task.description}</p>
      )}

      {task.dueDate && (
        <p className={`text-xs font-mono mt-2 ${isOverdue ? "text-danger" : "text-gray-400"}`}>
          Due {new Date(task.dueDate).toLocaleDateString()}
          {isOverdue && " — overdue"}
        </p>
      )}

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
        <select
          value={task.status}
          onChange={(e) => onStatusChange(task._id, e.target.value)}
          className="text-xs border border-gray-200 rounded px-2 py-1 bg-gray-50 focus:outline-none focus:ring-1 focus:ring-flow-500"
        >
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(task)}
            className="text-xs text-flow-600 hover:text-flow-700 font-medium"
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(task._id)}
            className="text-xs text-danger hover:text-red-700 font-medium"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
