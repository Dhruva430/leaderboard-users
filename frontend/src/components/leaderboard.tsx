"use client";

import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Trophy, Medal, Award, Crown, Star } from "lucide-react";

interface User {
  id: string;
  name: string;
  rewards: number;
  createdAt: string;
  updatedAt: string;
}

interface UsersResponse {
  users: User[];
  totalUsers: number;
  totalPages: number;
  currentPage: number;
}

async function fetchUsers(): Promise<UsersResponse> {
  const response = await fetch(`/api/users?limit=100`);
  if (!response.ok) {
    throw new Error("Failed to fetch users");
  }
  return response.json();
}

function getRankIcon(index: number) {
  switch (index) {
    case 0:
      return <Trophy className="h-6 w-6 text-yellow-500" />;
    case 1:
      return <Medal className="h-6 w-6 text-gray-400" />;
    case 2:
      return <Award className="h-6 w-6 text-amber-600" />;
    default:
      return <Star className="h-5 w-5 text-purple-400" />;
  }
}

function getRankBadge(index: number) {
  switch (index) {
    case 0:
      return "bg-gradient-to-r from-yellow-500 to-orange-500";
    case 1:
      return "bg-gradient-to-r from-gray-400 to-gray-600";
    case 2:
      return "bg-gradient-to-r from-amber-500 to-orange-600";
    default:
      return "bg-gradient-to-r from-purple-500 to-pink-500";
  }
}

function LeaderboardSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <Card key={i} className="bg-white/5 border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1">
                <Skeleton className="h-4 w-32 mb-2" />
                <Skeleton className="h-3 w-20" />
              </div>
              <Skeleton className="h-8 w-16" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

interface LeaderboardProps {
  compact?: boolean;
}

export function Leaderboard({ compact = false }: LeaderboardProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["users"],
    queryFn: fetchUsers,
    refetchInterval: 5000, // Refresh every 5 seconds for real-time updates
  });

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-400">
          Failed to load leaderboard. Please try again.
        </p>
      </div>
    );
  }

  const displayUsers = compact ? data?.users.slice(0, 5) : data?.users;

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-2 flex items-center justify-center gap-2">
          <Crown className="h-8 w-8 text-yellow-400" />
          Leaderboard
          <Crown className="h-8 w-8 text-yellow-400" />
        </h2>
        <p className="text-gray-300">Top performers ranked by total points</p>
      </div>

      {isLoading ? (
        <LeaderboardSkeleton />
      ) : (
        <div className="space-y-3">
          {displayUsers?.map((user, index) => (
            <Card
              key={user.id}
              className={`${
                index < 3
                  ? "bg-gradient-to-r from-white/20 to-white/10 border-yellow-400/30 shadow-lg"
                  : "bg-white/10 border-white/20"
              } transition-all duration-300 hover:scale-105`}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  {/* Rank */}
                  <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-r from-purple-600 to-pink-600">
                    {index < 3 ? (
                      getRankIcon(index)
                    ) : (
                      <span className="text-white font-bold">#{index + 1}</span>
                    )}
                  </div>

                  {/* User Info */}
                  <div className="flex-1">
                    <h3 className="font-bold text-white text-lg flex items-center gap-2">
                      {user.name}
                      {index === 0 && (
                        <Crown className="h-5 w-5 text-yellow-400" />
                      )}
                    </h3>
                    <p className="text-gray-300 text-sm">
                      Joined {new Date(user.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  {/* Points */}
                  <div className="text-right">
                    <Badge
                      className={`${getRankBadge(index)} text-white font-bold text-lg px-4 py-2`}
                    >
                      {user.rewards} pts
                    </Badge>
                    {index < 3 && (
                      <p className="text-xs text-gray-400 mt-1">
                        {index === 0
                          ? "👑 Champion"
                          : index === 1
                            ? "🥈 Runner-up"
                            : "🥉 Third Place"}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {compact && data && data.users.length > 5 && (
        <div className="text-center">
          <p className="text-gray-400 text-sm">
            Showing top 5 of {data.totalUsers} players
          </p>
        </div>
      )}

      {!compact && data && (
        <div className="text-center pt-4">
          <p className="text-gray-400 text-sm">
            Total Players: {data.totalUsers}
          </p>
        </div>
      )}
    </div>
  );
}
