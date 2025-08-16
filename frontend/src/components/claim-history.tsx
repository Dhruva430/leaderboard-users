"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { History, ChevronLeft, ChevronRight, Clock } from "lucide-react";

interface ClaimHistoryItem {
  _id: string;
  rewards: number;
  claimedAt: string;
  user: {
    _id: string;
    name: string;
  };
}

interface HistoryResponse {
  history: ClaimHistoryItem[];
  totalHistory: number;
  totalPages: number;
  currentPage: number;
}

async function fetchHistory(
  page: number,
  limit = 10,
): Promise<HistoryResponse> {
  const response = await fetch(`/api/history?page=${page}&limit=${limit}`);
  if (!response.ok) {
    throw new Error("Failed to fetch history");
  }
  return response.json();
}

function HistorySkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <Card key={i} className="bg-white/5 border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div>
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-3 w-32" />
                </div>
              </div>
              <Skeleton className="h-6 w-12" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function ClaimHistory() {
  const [currentPage, setCurrentPage] = useState(1);

  const { data, isLoading, error } = useQuery({
    queryKey: ["history", currentPage],
    queryFn: () => fetchHistory(currentPage),
    refetchInterval: 10000, // Refresh every 10 seconds
  });

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-400">
          Failed to load history. Please try again.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-2 flex items-center justify-center gap-2">
          <History className="h-8 w-8 text-blue-400" />
          Claim History
          <History className="h-8 w-8 text-blue-400" />
        </h2>
        <p className="text-gray-300">Recent point claims across all players</p>
      </div>

      {isLoading ? (
        <HistorySkeleton />
      ) : (
        <div className="space-y-3">
          {data?.history.map((item) => (
            <Card
              key={item._id}
              className="bg-white/10 border-white/20 hover:bg-white/15 transition-all duration-200"
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full">
                      <Clock className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white">{item.user.name}</h3>
                      <p className="text-gray-400 text-sm">
                        {new Date(item.claimedAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold text-lg px-3 py-1">
                    +{item.rewards}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-4">
          <Button
            variant="outline"
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="bg-white/10 border-white/20 text-white hover:bg-white/20"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Previous
          </Button>

          <div className="flex items-center gap-2">
            {Array.from({ length: Math.min(5, data.totalPages) }, (_, i) => {
              const pageNum = i + 1;
              return (
                <Button
                  key={pageNum}
                  variant={currentPage === pageNum ? "default" : "outline"}
                  onClick={() => setCurrentPage(pageNum)}
                  className={
                    currentPage === pageNum
                      ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                      : "bg-white/10 border-white/20 text-white hover:bg-white/20"
                  }
                  size="sm"
                >
                  {pageNum}
                </Button>
              );
            })}
          </div>

          <Button
            variant="outline"
            onClick={() =>
              setCurrentPage(Math.min(data.totalPages, currentPage + 1))
            }
            disabled={currentPage === data.totalPages}
            className="bg-white/10 border-white/20 text-white hover:bg-white/20"
          >
            Next
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      )}

      {data && (
        <div className="text-center">
          <p className="text-gray-400 text-sm">
            Showing {(currentPage - 1) * 10 + 1} to{" "}
            {Math.min(currentPage * 10, data.totalHistory)} of{" "}
            {data.totalHistory} claims
          </p>
        </div>
      )}
    </div>
  );
}
