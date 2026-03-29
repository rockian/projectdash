import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Layout } from "../components/layout/Layout";
import { useProjectStore } from "../stores/project.store";
import { useTaskStore } from "../stores/task.store";
import { useAuthStore } from "../stores/auth.store";

export function DashboardPage() {
  const { user } = useAuthStore();
  const {
    projects,
    fetchProjects,
    isLoading: projectsLoading,
  } = useProjectStore();
  const { tasks, fetchTasks, isLoading: tasksLoading } = useTaskStore();

  useEffect(() => {
    fetchProjects();
    fetchTasks();
  }, [fetchProjects, fetchTasks]);

  const userProjects = projects;
  const userTasks = tasks;

  const tasksByStatus = {
    backlog: userTasks.filter((t) => t.status === "backlog"),
    in_progress: userTasks.filter((t) => t.status === "in_progress"),
    review: userTasks.filter((t) => t.status === "review"),
    done: userTasks.filter((t) => t.status === "done"),
  };

  const highPriorityTasks = userTasks.filter(
    (t) => t.priority === "high" || t.priority === "urgent",
  );
  const overdueTasks = userTasks.filter(
    (t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "done",
  );

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      case "high":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      case "low":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "backlog":
        return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200";
      case "in_progress":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "review":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
      case "done":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200";
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Welcome back, {user?.name || "User"}!
          </h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Here's an overview of your projects and tasks.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Projects"
            value={projectsLoading ? "..." : userProjects.length}
            link="/projects"
          />
          <StatCard
            title="Total Tasks"
            value={tasksLoading ? "..." : userTasks.length}
          />
          <StatCard
            title="In Progress"
            value={tasksLoading ? "..." : tasksByStatus.in_progress.length}
          />
          <StatCard
            title="Completed"
            value={tasksLoading ? "..." : tasksByStatus.done.length}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Your Projects */}
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-900 dark:text-white">
                Your Projects
              </h2>
              <Link
                to="/projects"
                className="text-sm text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
              >
                View all
              </Link>
            </div>
            {projectsLoading ? (
              <p className="text-gray-500 dark:text-gray-400">Loading...</p>
            ) : userProjects.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400">
                No projects yet. Create your first project!
              </p>
            ) : (
              <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                {userProjects.slice(0, 5).map((project) => (
                  <li key={project.id} className="py-3">
                    <Link
                      to={`/projects/${project.id}`}
                      className="block hover:bg-gray-50 dark:hover:bg-gray-700 -mx-2 px-2 py-1 rounded"
                    >
                      <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                        {project.name}
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {project.status}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Upcoming Tasks */}
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-900 dark:text-white">
                Recent Tasks
              </h2>
              <Link
                to="/tasks"
                className="text-sm text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
              >
                View all
              </Link>
            </div>
            {tasksLoading ? (
              <p className="text-gray-500 dark:text-gray-400">Loading...</p>
            ) : userTasks.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400">No tasks yet.</p>
            ) : (
              <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                {userTasks.slice(0, 5).map((task) => (
                  <li key={task.id} className="py-3">
                    <div className="flex items-center justify-between">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {task.title}
                        </h3>
                        <div className="mt-1 flex items-center space-x-2">
                          <span
                            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getPriorityColor(task.priority)}`}
                          >
                            {task.priority}
                          </span>
                          <span
                            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(task.status)}`}
                          >
                            {task.status.replace("_", " ")}
                          </span>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* High Priority Tasks */}
          {highPriorityTasks.length > 0 && (
            <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium text-red-600 dark:text-red-400">
                  High Priority Tasks
                </h2>
              </div>
              <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                {highPriorityTasks.slice(0, 5).map((task) => (
                  <li key={task.id} className="py-3">
                    <div className="flex items-center justify-between">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {task.title}
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {task.projectId}
                        </p>
                      </div>
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(task.status)}`}
                      >
                        {task.status.replace("_", " ")}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {overdueTasks.length > 0 && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <h3 className="text-sm font-medium text-red-800 dark:text-red-400">
              ⚠️ {overdueTasks.length} overdue task
              {overdueTasks.length !== 1 ? "s" : ""}
            </h3>
            <ul className="mt-2 text-sm text-red-700 dark:text-red-300">
              {overdueTasks.slice(0, 3).map((task) => (
                <li key={task.id}>{task.title}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Layout>
  );
}

function StatCard({
  title,
  value,
  link,
}: {
  title: string;
  value: string | number;
  link?: string;
}) {
  const content = (
    <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
      <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
        {title}
      </dt>
      <dd className="mt-1 text-3xl font-semibold text-gray-900 dark:text-white">
        {value}
      </dd>
    </div>
  );

  if (link) {
    return <Link to={link}>{content}</Link>;
  }
  return content;
}
