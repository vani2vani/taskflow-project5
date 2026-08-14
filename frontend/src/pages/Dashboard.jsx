import React, { useState, useEffect, useCallback } from "react";
import Navbar from "../components/Navbar";
import TaskCard from "../components/TaskCard";
import TaskModal from "../components/TaskModal";
import api from "../api/axios";

const COLUMNS = [
  { key: "todo", label: "To Do" },
  { key: "in-progress", label: "In Progress" },
  { key: "done", label: "Done" },
];

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const fetchTasks = useCallback(async () => {
    try {
      const { data } = await api.get("/tasks");
      setTasks(data);
      setError("");
    } catch (err) {
      setError("Could not load tasks. Please try refreshing.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const openCreateModal = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleSave = async (form) => {
    try {
      if (editingTask) {
        const { data } = await api.put(`/tasks/${editingTask._id}`, form);
        setTasks((prev) => prev.map((t) => (t._id === data._id ? data : t)));
      } else {
        const { data } = await api.post("/tasks", form);
        setTasks((prev) => [data, ...prev]);
      }
      setModalOpen(false);
    } catch (err) {
      setError(err.response?.data?.message || "Could not save task.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this task? This can't be undone.")) return;
    try {
      await api.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      setError("Could not delete task.");
    }
  };

  const handleStatusChange = async (id, status) => {
    // Optimistic update: reflect the change immediately, roll back on failure.
    const previous = tasks;
    setTasks((prev) => prev.map((t) => (t._id === id ? { ...t, status } : t)));
    try {
      await api.put(`/tasks/${id}`, { status });
    } catch (err) {
      setTasks(previous);
      setError("Could not update task status.");
    }
  };

  return (
    <div className="min-h-screen bg-canvas">
      {loading && <div className="flow-loader" />}
      <Navbar />

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display font-semibold text-xl text-ink">Your Board</h2>
            <p className="text-sm text-gray-500">{tasks.length} task{tasks.length !== 1 ? "s" : ""} total</p>
          </div>
          <button
            onClick={openCreateModal}
            className="bg-flow-500 text-white rounded-md px-4 py-2 text-sm font-medium hover:bg-flow-600"
          >
            + New Task
          </button>
        </div>

        {error && (
          <div className="bg-red-50 text-danger text-sm rounded-md px-3 py-2 mb-4">{error}</div>
        )}

        {!loading && tasks.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-200">
            <p className="text-gray-500">No tasks yet. Create your first one to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {COLUMNS.map((col) => {
              const colTasks = tasks.filter((t) => t.status === col.key);
              return (
                <div key={col.key}>
                  <div className="flex items-center gap-2 mb-3">
                    <h3 className="font-display font-medium text-sm text-gray-600 uppercase tracking-wide">
                      {col.label}
                    </h3>
                    <span className="text-xs font-mono text-gray-400">{colTasks.length}</span>
                  </div>
                  <div className="min-h-[100px]">
                    {colTasks.map((task) => (
                      <TaskCard
                        key={task._id}
                        task={task}
                        onEdit={openEditModal}
                        onDelete={handleDelete}
                        onStatusChange={handleStatusChange}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        initialTask={editingTask}
      />
    </div>
  );
}
