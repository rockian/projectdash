import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Layout } from "../components/layout/Layout";
import { useProjectStore } from "../stores/project.store";
import { useTaskStore } from "../stores/task.store";
import { TaskStatus, TaskPriority } from "shared";

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    fetchProject,
    currentProject,
    isLoading: projectLoading,
    error: projectError,
  } = useProjectStore();
  const {
    fetchTasks,
    tasks,
    createTask,
    updateTaskStatus,
    deleteTask,
    isLoading: taskLoading,
  } = useTaskStore();
  const [showCreateTask, setShowCreateTask] = useState(false);

  useEffect(() => {
    if (id) {
      fetchProject(id);
      fetchTasks({ projectId: id });
    }
  }, [id, fetchProject, fetchTasks]);

  const handleCreateTask = async (
    title: string,
    priority: TaskPriority,
    dueDate: string,
  ) => {
    if (!id) return;

    await createTask({
      title,
      priority,
      projectId: id,
      dueDate: dueDate || undefined,
    });

    setShowCreateTask(false);
  };

  const handleUpdateStatus = async (taskId: string, status: TaskStatus) => {
    await updateTaskStatus(taskId, status);
  };

  const handleDeleteTask = async (taskId: string, title: string) => {
    if (window.confirm(`Delete task "${title}"?`)) {
      await deleteTask(taskId);
    }
  };

  if (projectLoading) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">Loading project...</p>
        </div>
      </Layout>
    );
  }

  if (!currentProject) {
    return (
      <Layout>
        <div className="text-center py-12">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            Project not found
          </h2>
          <Link
            to="/projects"
            className="text-indigo-600 hover:text-indigo-500"
          >
            Back to projects
          </Link>
        </div>
      </Layout>
    );
  }

  const tasksByStatus = {
    backlog: tasks.filter((t) => t.status === "backlog"),
    in_progress: tasks.filter((t) => t.status === "in_progress"),
    review: tasks.filter((t) => t.status === "review"),
    done: tasks.filter((t) => t.status === "done"),
  };

  const statusColumns = [
    { key: "backlog", title: "To Do", color: "bg-gray-100 dark:bg-gray-700" },
    {
      key: "in_progress",
      title: "In Progress",
      color: "bg-blue-100 dark:bg-blue-900",
    },
    {
      key: "review",
      title: "Review",
      color: "bg-purple-100 dark:bg-purple-900",
    },
    { key: "done", title: "Done", color: "bg-green-100 dark:bg-green-900" },
  ] as const;

  const getPriorityBadge = (priority: TaskPriority) => {
    const colors = {
      urgent: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
      high: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
      medium:
        "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
      low: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    };
    return colors[priority];
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => navigate("/projects")}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                ← Back
              </button>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
              {currentProject.name}
            </h1>
            {currentProject.description && (
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                {currentProject.description}
              </p>
            )}
            <div className="mt-2 flex items-center space-x-4">
              <span
                className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                  currentProject.status === "active"
                    ? "bg-green-100 text-green-800"
                    : "bg-gray-100 text-gray-800"
                }`}
              >
                {currentProject.status}
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {tasks.length} tasks
              </span>
            </div>
          </div>

          <button
            onClick={() => setShowCreateTask(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
          >
            Add Task
          </button>
        </div>

        {projectError && (
          <div className="rounded-md bg-red-50 p-4">
            <p className="text-sm text-red-800">{projectError}</p>
          </div>
        )}

        {/* Kanban Board */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {statusColumns.map((column) => (
            <div
              key={column.key}
              className={`${column.color} rounded-lg p-4 min-h-[400px]`}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900 dark:text-white">
                  {column.title}
                </h2>
                <span className="text-sm text-gray-600 dark:text-gray-300">
                  {tasksByStatus[column.key].length}
                </span>
              </div>

              <div className="space-y-3">
                {tasksByStatus[column.key].map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    getPriorityBadge={getPriorityBadge}
                    onStatusChange={handleUpdateStatus}
                    onDelete={handleDeleteTask}
                  />
                ))}
              </div>

              {/* Drop zone - could add drag-and-drop here */}
              <div
                className="mt-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center text-sm text-gray-500 dark:text-gray-400"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  // Future: handle drop to change status
                }}
              >
                Drop task here
              </div>
            </div>
          ))}
        </div>

        {showCreateTask && (
          <CreateTaskModal
            onSubmit={handleCreateTask}
            onCancel={() => setShowCreateTask(false)}
            isLoading={taskLoading}
          />
        )}
      </div>
    </Layout>
  );
}

function TaskCard({
  task,
  getPriorityBadge,
  onStatusChange,
  onDelete,
}: {
  task: any;
  getPriorityBadge: (priority: TaskPriority) => string;
  onStatusChange: (id: string, status: TaskStatus) => Promise<void>;
  onDelete: (id: string, title: string) => Promise<void>;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);

  const nextStatus = {
    backlog: "in_progress",
    in_progress: "review",
    review: "done",
    done: "backlog",
  };

  const handleStatusChange = () => {
    const newStatus = nextStatus[task.status as keyof typeof nextStatus];
    onStatusChange(task.id, newStatus as TaskStatus);
  };

  const handleSaveEdit = async () => {
    await onStatusChange(task.id, task.status); // This should be an update title API
    setIsEditing(false);
  };

  const isOverdue =
    task.dueDate &&
    new Date(task.dueDate) < new Date() &&
    task.status !== "done";

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
      {isEditing ? (
        <div className="space-y-2">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="w-full px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded"
            autoFocus
          />
          <div className="flex space-x-2">
            <button
              onClick={handleSaveEdit}
              className="text-xs text-green-600 hover:text-green-500"
            >
              Save
            </button>
            <button
              onClick={() => setIsEditing(false)}
              className="text-xs text-gray-600 hover:text-gray-500"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between mb-2">
            <h3
              className="text-sm font-medium text-gray-900 dark:text-white cursor-pointer flex-1"
              onDoubleClick={() => setIsEditing(true)}
              title="Double-click to edit"
            >
              {task.title}
            </h3>
            <div className="flex space-x-1">
              <button
                onClick={handleStatusChange}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                title="Cycle status"
              >
                →
              </button>
              <button
                onClick={() => onDelete(task.id, task.title)}
                className="text-gray-400 hover:text-red-500"
                title="Delete"
              >
                ×
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between mb-2">
            <span
              className={`px-2 py-0.5 text-xs font-semibold rounded-full ${getPriorityBadge(task.priority as TaskPriority)}`}
            >
              {task.priority}
            </span>
            {task.dueDate && (
              <span
                className={`text-xs ${isOverdue ? "text-red-600 dark:text-red-400" : "text-gray-500 dark:text-gray-400"}`}
              >
                {new Date(task.dueDate).toLocaleDateString()}
              </span>
            )}
          </div>

          {isOverdue && (
            <p className="text-xs text-red-600 dark:text-red-400 mb-2">
              ⚠️ Overdue
            </p>
          )}
        </>
      )}
    </div>
  );
}

function CreateTaskModal({
  onSubmit,
  onCancel,
  isLoading,
}: {
  onSubmit: (title: string, priority: TaskPriority, dueDate: string) => void;
  onCancel: () => void;
  isLoading: boolean;
}) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [dueDate, setDueDate] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit(title, priority, dueDate);
  };

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Add New Task
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="title"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Task title
            </label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              placeholder="What needs to be done?"
              required
            />
          </div>

          <div>
            <label
              htmlFor="priority"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Priority
            </label>
            <select
              id="priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="dueDate"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Due date (optional)
            </label>
            <input
              type="date"
              id="dueDate"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || !title.trim()}
              className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              {isLoading ? "Creating..." : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
