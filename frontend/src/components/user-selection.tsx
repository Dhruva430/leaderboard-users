"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Gift, Zap, Star, Sparkles, Crown } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import confetti from "canvas-confetti";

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

async function claimRewards(userId: string): Promise<User> {
  const response = await fetch(`/api/users/${userId}/rewards`, {
    method: "POST",
  });
  if (!response.ok) {
    throw new Error("Failed to claim rewards");
  }
  return response.json();
}

export function UserSelection() {
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [lastClaimedPoints, setLastClaimedPoints] = useState<number | null>(
    null,
  );
  const [isAnimating, setIsAnimating] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: fetchUsers,
  });

  const claimMutation = useMutation({
    mutationFn: claimRewards,
    onSuccess: (updatedUser, userId) => {
      const previousUser = data?.users.find((u) => u.id === userId);
      const pointsEarned = updatedUser.rewards - (previousUser?.rewards || 0);

      setLastClaimedPoints(pointsEarned);
      setIsAnimating(true);

      // Confetti animation
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: [
          "#FFD700",
          "#FF6B6B",
          "#4ECDC4",
          "#45B7D1",
          "#96CEB4",
          "#FFEAA7",
        ],
      });

      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["history"] });

      toast({
        title: "🎉 Points Claimed!",
        description: `${updatedUser.name} earned ${pointsEarned} points! Total: ${updatedUser.rewards}`,
      });

      setTimeout(() => {
        setIsAnimating(false);
        setLastClaimedPoints(null);
      }, 3000);
    },
    onError: () => {
      toast({
        title: "❌ Oops!",
        description: "Failed to claim points. Please try again!",
        variant: "destructive",
      });
    },
  });

  const selectedUser = data?.users.find((user) => user.id === selectedUserId);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-2 flex items-center justify-center gap-2">
          <Zap className="h-8 w-8 text-yellow-400" />
          Claim Zone
          <Zap className="h-8 w-8 text-yellow-400" />
        </h2>
        <p className="text-gray-300">
          Select a player and claim random points!
        </p>
      </div>

      {/* User Selection */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Choose Your Player
          </label>
          <Select value={selectedUserId} onValueChange={setSelectedUserId}>
            <SelectTrigger className="w-full bg-white/20 border-white/30 text-white">
              <SelectValue placeholder="Select a player to claim points for..." />
            </SelectTrigger>
            <SelectContent className="bg-gray-900 border-gray-700">
              {data?.users.map((user) => (
                <SelectItem
                  key={user.id}
                  value={user.id}
                  className="text-white hover:bg-gray-800"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-medium">{user.name}</span>
                    <Badge
                      variant="secondary"
                      className="ml-2 bg-purple-600 text-white"
                    >
                      {user.rewards} pts
                    </Badge>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Selected User Card */}
        {selectedUser && (
          <Card className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 border-purple-400/30">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full">
                    <Crown className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-lg">
                      {selectedUser.name}
                    </h3>
                    <p className="text-gray-300 text-sm">
                      Current Points: {selectedUser.rewards}
                    </p>
                  </div>
                </div>
                <Badge className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-bold">
                  Ready to Claim!
                </Badge>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Claim Button */}
        <Button
          onClick={() => selectedUserId && claimMutation.mutate(selectedUserId)}
          disabled={!selectedUserId || claimMutation.isPending || isLoading}
          className="w-full h-16 text-xl font-bold bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 transform transition-all duration-200 hover:scale-105 disabled:hover:scale-100"
        >
          {claimMutation.isPending ? (
            <div className="flex items-center gap-2">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
              Claiming Points...
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Gift className="h-6 w-6" />
              Claim Random Points (1-10)
              <Sparkles className="h-6 w-6" />
            </div>
          )}
        </Button>

        {/* Points Animation */}
        {isAnimating && lastClaimedPoints && (
          <div className="text-center">
            <div className="inline-block animate-bounce">
              <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-6 py-3 rounded-full text-2xl font-bold shadow-lg">
                +{lastClaimedPoints} Points! 🎉
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-blue-600/20 border-blue-400/30">
          <CardContent className="p-4 text-center">
            <Star className="h-8 w-8 text-blue-400 mx-auto mb-2" />
            <p className="text-blue-300 text-sm">Total Players</p>
            <p className="text-white text-2xl font-bold">
              {data?.totalUsers || 0}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-green-600/20 border-green-400/30">
          <CardContent className="p-4 text-center">
            <Gift className="h-8 w-8 text-green-400 mx-auto mb-2" />
            <p className="text-green-300 text-sm">Points Range</p>
            <p className="text-white text-2xl font-bold">1-10</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
