import { useQuery } from "@tanstack/react-query";
import {
  Users,
  UserCheck,
  Video,
  FileText,
  MessageSquare,
  MapPinPlusInside,
} from "lucide-react";
import { Layout } from "../components/Layout";
import api from "../lib/api";
import { getUserStats } from "../lib/api/user";

export const Dashboard = () => {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["stats"],
    queryFn: async () => {
      const response = await getUserStats();
      return response.data;
    },
  });

  const statCards = [
    {
      title: "Total Users",
      value: stats?.totalUsers || 0,
      icon: Users,
      color: "bg-blue-500",
    },
    {
      title: "Leaders",
      value: stats?.totalLeaders || 0,
      icon: UserCheck,
      color: "bg-green-500",
    },
    {
      title: "Streams",
      value: stats?.totalStreams || 0,
      icon: Video,
      color: "bg-purple-500",
    },
    {
      title: "Posts",
      value: stats?.totalPosts || 0,
      icon: FileText,
      color: "bg-orange-500",
    },
    {
      title: "Messages",
      value: stats?.totalMessages || 0,
      icon: MessageSquare,
      color: "bg-pink-500",
    },
    {
      title: "Villages",
      value: stats?.villageCount || 0,
      icon: MapPinPlusInside,
      color: "bg-blue-300",
    },
  ];

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Overview of your admin platform</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-6 animate-pulse">
              <div className="h-12 w-12 bg-gray-200 rounded-lg mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-16"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
              >
                <div
                  className={`${card.color} w-12 h-12 rounded-lg flex items-center justify-center mb-4`}
                >
                  <Icon className="text-white" size={24} />
                </div>
                <p className="text-sm text-gray-600 font-medium mb-1">
                  {card.title}
                </p>
                <p className="text-3xl font-bold text-gray-900">{card.value}</p>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Quick Actions
          </h2>
          <div className="space-y-3">
            <a
              href="/users"
              className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <h3 className="font-medium text-gray-900">Manage Users</h3>
              <p className="text-sm text-gray-600 mt-1">
                Create, edit, and manage user accounts
              </p>
            </a>
            <a
              href="/streams"
              className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <h3 className="font-medium text-gray-900">Create Stream</h3>
              <p className="text-sm text-gray-600 mt-1">
                Schedule and manage live streams
              </p>
            </a>
            <a
              href="/chat"
              className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <h3 className="font-medium text-gray-900">Chat Rooms</h3>
              <p className="text-sm text-gray-600 mt-1">
                View and manage chat conversations
              </p>
            </a>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Recent Activity
          </h2>
          <p className="text-gray-500 text-sm">
            Activity logs will appear here once you start performing actions
          </p>
        </div>
      </div>
    </Layout>
  );
};
