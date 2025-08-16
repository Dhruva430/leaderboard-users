"use client";

import type React from "react";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserPlus, Loader2, Sparkles } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import confetti from "canvas-confetti";

interface CreateUserRequest {
  name: string;
}

interface User {
  id: string;
  name: string;
  rewards: number;
  createdAt: string;
  updatedAt: string;
}

async function createUser(userData: CreateUserRequest): Promise<User> {
  const response = await fetch(`/api/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  if (!response.ok) {
    throw new Error("Failed to create user");
  }

  return response.json();
}

export function AddUserForm() {
  const [name, setName] = useState("");
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: createUser,
    onSuccess: (newUser) => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setName("");

      // Confetti animation
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: ["#10B981", "#34D399", "#6EE7B7"],
      });

      toast({
        title: "🎉 Player Added!",
        description: `${newUser.name} has joined the arena!`,
      });
    },
    onError: () => {
      toast({
        title: "❌ Error",
        description: "Failed to add player. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast({
        title: "⚠️ Validation Error",
        description: "Please enter a valid player name.",
        variant: "destructive",
      });
      return;
    }
    createMutation.mutate({ name: name.trim() });
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-2 flex items-center justify-center gap-2">
          <UserPlus className="h-8 w-8 text-green-400" />
          Add New Player
          <Sparkles className="h-8 w-8 text-green-400" />
        </h2>
        <p className="text-gray-300">Expand the arena with new competitors!</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="name" className="text-white font-medium">
            Player Name
          </Label>
          <Input
            id="name"
            type="text"
            placeholder="Enter player name..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={createMutation.isPending}
            className="bg-white/20 border-white/30 text-white placeholder:text-gray-400 focus:border-green-400 focus:ring-green-400"
          />
        </div>

        <Button
          type="submit"
          disabled={createMutation.isPending || !name.trim()}
          className="w-full h-14 text-lg font-bold bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 transform transition-all duration-200 hover:scale-105 disabled:hover:scale-100"
        >
          {createMutation.isPending ? (
            <div className="flex items-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              Adding Player...
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Add to Arena
              <Sparkles className="h-5 w-5" />
            </div>
          )}
        </Button>
      </form>

      <div className="text-center">
        <p className="text-gray-400 text-sm">
          💡 Tip: Choose unique names to avoid confusion in the leaderboard!
        </p>
      </div>
    </div>
  );
}
