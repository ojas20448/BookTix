"use client"

import { useAccount, useWriteContract } from "wagmi"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Coins, Gift, TrendingUp, Users, Award, Lock, Unlock, Copy, Trophy } from "lucide-react"

export default function RewardsPage() {
  const { address } = useAccount()
  const { writeContract } = useWriteContract()
  const [stakeAmount, setStakeAmount] = useState("")
  const [unstakeAmount, setUnstakeAmount] = useState("")
  const [referralCode, setReferralCode] = useState("")

  // Mock user data - replace with actual contract reads
  const userData = {
    balance: 250,
    stakedAmount: 150,
    tier: 1, // Bronze
    discount: 5,
    pendingRewards: 3.5,
    referrer: null,
    totalReferred: 2,
    referralEarnings: 45.5,
    lifetimeSpent: 500,
  }

  const leaderboard = [
    { address: "0x1234...5678", spent: 5000, rank: 1 },
    { address: "0x8765...4321", spent: 3500, rank: 2 },
    { address: "0xabcd...efgh", spent: 2800, rank: 3 },
  ]

  const getTierName = (tier: number) => {
    if (tier === 3) return "Gold"
    if (tier === 2) return "Silver"
    if (tier === 1) return "Bronze"
    return "None"
  }

  const getTierColor = (tier: number) => {
    if (tier === 3) return "from-yellow-500 to-amber-600"
    if (tier === 2) return "from-gray-400 to-gray-600"
    if (tier === 1) return "from-orange-600 to-orange-800"
    return "from-gray-600 to-gray-800"
  }

  const getNextTier = (currentTier: number) => {
    if (currentTier === 0) return { name: "Bronze", required: 100 }
    if (currentTier === 1) return { name: "Silver", required: 500 }
    if (currentTier === 2) return { name: "Gold", required: 1000 }
    return null
  }

  const nextTier = getNextTier(userData.tier)
  const progressToNextTier = nextTier ? Math.min((userData.stakedAmount / nextTier.required) * 100, 100) : 100

  const handleStake = () => {
    console.log("Staking:", stakeAmount)
  }

  const handleUnstake = () => {
    console.log("Unstaking:", unstakeAmount)
  }

  const handleClaimRewards = () => {
    console.log("Claiming rewards")
  }

  const handleRegisterReferral = () => {
    console.log("Registering referral:", referralCode)
  }

  const copyReferralLink = () => {
    if (address) {
      const link = `${window.location.origin}?ref=${address}`
      navigator.clipboard.writeText(link)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20 py-12">
      <div className="container max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full mb-4">
            <Coins className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium">Loyalty Rewards Program</span>
          </div>
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
            $TIXN Rewards
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Earn cashback, stake for VIP benefits, and grow your rewards with our loyalty token
          </p>
        </div>

        {/* User Stats */}
        {address && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card className={`bg-gradient-to-br ${getTierColor(userData.tier)} text-white`}>
              <CardHeader className="pb-3">
                <CardDescription className="text-white/80">Your Tier</CardDescription>
                <CardTitle className="text-3xl flex items-center gap-2">
                  <Award className="w-8 h-8" />
                  {getTierName(userData.tier)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-white/90">{userData.discount}% Discount on Tickets</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardDescription>Token Balance</CardDescription>
                <CardTitle className="text-3xl">{userData.balance}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">TIXN</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardDescription>Staked Amount</CardDescription>
                <CardTitle className="text-3xl">{userData.stakedAmount}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Earning 20% APY</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardDescription>Pending Rewards</CardDescription>
                <CardTitle className="text-3xl">{userData.pendingRewards}</CardTitle>
              </CardHeader>
              <CardContent>
                <Button size="sm" onClick={handleClaimRewards} className="w-full">
                  Claim
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tier Progress */}
        {address && nextTier && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Progress to {nextTier.name} Tier</CardTitle>
              <CardDescription>
                Stake {nextTier.required - userData.stakedAmount} more TIXN to unlock {nextTier.name} benefits
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{userData.stakedAmount} TIXN</span>
                  <span>{nextTier.required} TIXN</span>
                </div>
                <Progress value={progressToNextTier} className="h-3" />
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="stake" className="w-full">
          <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-4 mb-8">
            <TabsTrigger value="stake">Stake</TabsTrigger>
            <TabsTrigger value="referral">Referrals</TabsTrigger>
            <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
            <TabsTrigger value="benefits">Benefits</TabsTrigger>
          </TabsList>

          {/* Staking */}
          <TabsContent value="stake">
            <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lock className="w-5 h-5" />
                    Stake Tokens
                  </CardTitle>
                  <CardDescription>Lock TIXN tokens to earn 20% APY and unlock VIP benefits</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Amount to Stake</Label>
                    <Input
                      type="number"
                      placeholder="100"
                      value={stakeAmount}
                      onChange={(e) => setStakeAmount(e.target.value)}
                    />
                    <p className="text-sm text-muted-foreground mt-1">Available: {userData.balance} TIXN</p>
                  </div>
                  <Button className="w-full" onClick={handleStake}>
                    <Lock className="w-4 h-4 mr-2" />
                    Stake Tokens
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Unlock className="w-5 h-5" />
                    Unstake Tokens
                  </CardTitle>
                  <CardDescription>Withdraw your staked tokens and claim rewards</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Amount to Unstake</Label>
                    <Input
                      type="number"
                      placeholder="50"
                      value={unstakeAmount}
                      onChange={(e) => setUnstakeAmount(e.target.value)}
                    />
                    <p className="text-sm text-muted-foreground mt-1">Staked: {userData.stakedAmount} TIXN</p>
                  </div>
                  <Button variant="outline" className="w-full bg-transparent" onClick={handleUnstake}>
                    <Unlock className="w-4 h-4 mr-2" />
                    Unstake Tokens
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Referrals */}
          <TabsContent value="referral">
            <div className="max-w-2xl mx-auto space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Gift className="w-5 h-5" />
                    Your Referral Stats
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 bg-primary/5 rounded-lg">
                      <Users className="w-8 h-8 mx-auto mb-2 text-primary" />
                      <p className="text-3xl font-bold">{userData.totalReferred}</p>
                      <p className="text-sm text-muted-foreground">Friends Referred</p>
                    </div>
                    <div className="text-center p-4 bg-green-500/5 rounded-lg">
                      <Coins className="w-8 h-8 mx-auto mb-2 text-green-600" />
                      <p className="text-3xl font-bold">{userData.referralEarnings}</p>
                      <p className="text-sm text-muted-foreground">TIXN Earned</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label>Your Referral Link</Label>
                    <div className="flex gap-2">
                      <Input
                        readOnly
                        value={address ? `${window.location.origin}?ref=${address}` : ""}
                        className="font-mono text-sm"
                      />
                      <Button size="icon" onClick={copyReferralLink}>
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Share this link and earn 10% of your friends' first purchase!
                    </p>
                  </div>
                </CardContent>
              </Card>

              {!userData.referrer && (
                <Card>
                  <CardHeader>
                    <CardTitle>Have a Referral Code?</CardTitle>
                    <CardDescription>Enter a referrer's address to link your account</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label>Referrer Address</Label>
                      <Input
                        placeholder="0x..."
                        value={referralCode}
                        onChange={(e) => setReferralCode(e.target.value)}
                      />
                    </div>
                    <Button className="w-full" onClick={handleRegisterReferral}>
                      Register Referral
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Leaderboard */}
          <TabsContent value="leaderboard">
            <Card className="max-w-3xl mx-auto">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="w-5 h-5" />
                  Top Collectors
                </CardTitle>
                <CardDescription>Lifetime spending leaderboard - compete for the top spot!</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {leaderboard.map((entry) => (
                    <div
                      key={entry.rank}
                      className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg hover:bg-secondary transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                            entry.rank === 1
                              ? "bg-yellow-500 text-white"
                              : entry.rank === 2
                                ? "bg-gray-400 text-white"
                                : entry.rank === 3
                                  ? "bg-orange-600 text-white"
                                  : "bg-secondary text-foreground"
                          }`}
                        >
                          #{entry.rank}
                        </div>
                        <div>
                          <p className="font-mono font-medium">{entry.address}</p>
                          <p className="text-sm text-muted-foreground">{entry.spent} TIXN spent</p>
                        </div>
                      </div>
                      {entry.rank <= 3 && (
                        <Trophy
                          className={`w-6 h-6 ${
                            entry.rank === 1
                              ? "text-yellow-500"
                              : entry.rank === 2
                                ? "text-gray-400"
                                : "text-orange-600"
                          }`}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Benefits */}
          <TabsContent value="benefits">
            <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              <Card className="border-2 border-orange-600/50">
                <CardHeader>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-600 to-orange-800 flex items-center justify-center mb-2">
                    <Award className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle>Bronze Tier</CardTitle>
                  <CardDescription>Stake 100 TIXN</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span>5% ticket discount</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span>20% staking APY</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span>Priority support</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2 border-gray-400/50">
                <CardHeader>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center mb-2">
                    <Award className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle>Silver Tier</CardTitle>
                  <CardDescription>Stake 500 TIXN</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span>10% ticket discount</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span>20% staking APY</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span>Early access to events</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span>Exclusive events</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2 border-yellow-500/50">
                <CardHeader>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-500 to-amber-600 flex items-center justify-center mb-2">
                    <Award className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle>Gold Tier</CardTitle>
                  <CardDescription>Stake 1000 TIXN</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span>15% ticket discount</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span>20% staking APY</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span>VIP early access</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span>Backstage passes</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span>Dedicated concierge</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
