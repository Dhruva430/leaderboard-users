"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent } from "@/components/ui/card"
import { UserSelection } from "./user-selection"
import { Leaderboard } from "./leaderboard"
import { ClaimHistory } from "./claim-history"
import { AddUserForm } from "./add-user-form"
import { Trophy, History, Plus, Sparkles } from "lucide-react"

export function Dashboard() {
  const [activeTab, setActiveTab] = useState("game")

  return (
    <div className="min-h-screen p-4 md:p-6">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="p-3 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full">
            <Trophy className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 bg-clip-text text-transparent">
            Points Arena
          </h1>
          <div className="p-3 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full">
            <Sparkles className="h-8 w-8 text-white" />
          </div>
        </div>
        <p className="text-xl text-gray-300 font-medium">Select • Claim • Dominate the Leaderboard! 🚀</p>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-white/10 backdrop-blur-md border border-white/20">
            <TabsTrigger
              value="game"
              className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white"
            >
              <Sparkles className="h-4 w-4" />
              Game Zone
            </TabsTrigger>
            <TabsTrigger
              value="leaderboard"
              className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-500 data-[state=active]:to-orange-500 data-[state=active]:text-white"
            >
              <Trophy className="h-4 w-4" />
              Leaderboard
            </TabsTrigger>
            <TabsTrigger
              value="history"
              className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white"
            >
              <History className="h-4 w-4" />
              History
            </TabsTrigger>
            <TabsTrigger
              value="add-user"
              className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-emerald-500 data-[state=active]:text-white"
            >
              <Plus className="h-4 w-4" />
              Add Player
            </TabsTrigger>
          </TabsList>

          <TabsContent value="game" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl">
                <CardContent className="p-6">
                  <UserSelection />
                </CardContent>
              </Card>
              <Card className="bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl">
                <CardContent className="p-6">
                  <Leaderboard compact />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="leaderboard" className="space-y-6">
            <Card className="bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl">
              <CardContent className="p-6">
                <Leaderboard />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            <Card className="bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl">
              <CardContent className="p-6">
                <ClaimHistory />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="add-user" className="space-y-6">
            <div className="max-w-md mx-auto">
              <Card className="bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl">
                <CardContent className="p-6">
                  <AddUserForm />
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
