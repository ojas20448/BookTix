"use client"

import { useAccount, useWriteContract } from "wagmi"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Award, Calendar, ImageIcon, Sparkles, Upload } from "lucide-react"

export default function POAPsPage() {
  const { address } = useAccount()
  const { writeContract } = useWriteContract()
  const [selectedPOAP, setSelectedPOAP] = useState<number | null>(null)
  const [memoriesText, setMemoriesText] = useState("")
  const [uploadedImages, setUploadedImages] = useState<File[]>([])

  // Mock data - replace with actual contract reads
  const userPOAPs = [
    {
      tokenId: 1,
      eventName: "ETHGlobal Hackathon 2024",
      eventDate: new Date("2024-03-15"),
      design: "/poap-nft-holographic.jpg",
      hasMemories: false,
      discountEarned: 5,
    },
    {
      tokenId: 2,
      eventName: "Web3 Music Festival",
      eventDate: new Date("2024-02-20"),
      design: "/music-festival-nft.jpg",
      hasMemories: true,
      discountEarned: 5,
    },
  ]

  const claimablePOAPs = [
    {
      eventId: 3,
      eventName: "DevCon 2024",
      eventDate: new Date("2024-01-10"),
      design: "/developer-conference-badge.jpg",
    },
  ]

  const handleClaimPOAP = (eventId: number, eventName: string, eventDate: Date) => {
    // Call contract to claim POAP
    console.log("Claiming POAP for event:", eventId)
  }

  const handleAttachMemories = async (tokenId: number) => {
    // Upload images to IPFS first
    // Then call contract with IPFS hash
    console.log("Attaching memories to POAP:", tokenId)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20 py-12">
      <div className="container max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full mb-4">
            <Award className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium">Your Achievement Collection</span>
          </div>
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
            Proof of Attendance
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Collect commemorative NFTs from events you've attended. Each POAP unlocks exclusive discounts!
          </p>
        </div>

        {/* Stats */}
        {address && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
              <CardHeader>
                <CardTitle className="text-2xl">{userPOAPs.length}</CardTitle>
                <CardDescription>POAPs Collected</CardDescription>
              </CardHeader>
            </Card>
            <Card className="bg-gradient-to-br from-purple-500/10 to-purple-500/5 border-purple-500/20">
              <CardHeader>
                <CardTitle className="text-2xl">{userPOAPs.reduce((acc, p) => acc + p.discountEarned, 0)}%</CardTitle>
                <CardDescription>Total Discount Earned</CardDescription>
              </CardHeader>
            </Card>
            <Card className="bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20">
              <CardHeader>
                <CardTitle className="text-2xl">{claimablePOAPs.length}</CardTitle>
                <CardDescription>Available to Claim</CardDescription>
              </CardHeader>
            </Card>
          </div>
        )}

        <Tabs defaultValue="collection" className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
            <TabsTrigger value="collection">My Collection</TabsTrigger>
            <TabsTrigger value="claim">Claim POAPs</TabsTrigger>
          </TabsList>

          {/* My Collection */}
          <TabsContent value="collection">
            {!address ? (
              <Card className="text-center py-12">
                <CardContent>
                  <Award className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-lg mb-4">Connect your wallet to view your POAP collection</p>
                </CardContent>
              </Card>
            ) : userPOAPs.length === 0 ? (
              <Card className="text-center py-12">
                <CardContent>
                  <Sparkles className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-lg mb-4">You haven't collected any POAPs yet</p>
                  <p className="text-muted-foreground">Attend events and claim your commemorative NFTs!</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {userPOAPs.map((poap) => (
                  <Card
                    key={poap.tokenId}
                    className="group hover:shadow-xl transition-all duration-300 overflow-hidden"
                  >
                    <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-primary/20 to-purple-500/20">
                      <img
                        src={poap.design || "/placeholder.svg"}
                        alt={poap.eventName}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                      <Badge className="absolute top-4 right-4">+{poap.discountEarned}% Discount</Badge>
                    </div>
                    <CardHeader>
                      <CardTitle className="text-lg">{poap.eventName}</CardTitle>
                      <CardDescription className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {poap.eventDate.toLocaleDateString()}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {poap.hasMemories ? (
                        <Button variant="outline" className="w-full bg-transparent" size="sm">
                          <ImageIcon className="w-4 h-4 mr-2" />
                          View Memories
                        </Button>
                      ) : (
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" className="w-full bg-transparent" size="sm">
                              <Upload className="w-4 h-4 mr-2" />
                              Add Memories
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Add Memories to {poap.eventName}</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <Label>Photos</Label>
                                <Input
                                  type="file"
                                  multiple
                                  accept="image/*"
                                  onChange={(e) => setUploadedImages(Array.from(e.target.files || []))}
                                />
                              </div>
                              <div>
                                <Label>Notes & Memories</Label>
                                <Textarea
                                  placeholder="Share your experience from this event..."
                                  value={memoriesText}
                                  onChange={(e) => setMemoriesText(e.target.value)}
                                  rows={4}
                                />
                              </div>
                              <Button className="w-full" onClick={() => handleAttachMemories(poap.tokenId)}>
                                Upload to IPFS & Save
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Claim POAPs */}
          <TabsContent value="claim">
            {!address ? (
              <Card className="text-center py-12">
                <CardContent>
                  <Award className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-lg mb-4">Connect your wallet to claim POAPs</p>
                </CardContent>
              </Card>
            ) : claimablePOAPs.length === 0 ? (
              <Card className="text-center py-12">
                <CardContent>
                  <Sparkles className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-lg mb-4">No POAPs available to claim</p>
                  <p className="text-muted-foreground">Attend events to unlock commemorative NFTs!</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {claimablePOAPs.map((poap) => (
                  <Card key={poap.eventId} className="hover:shadow-lg transition-shadow">
                    <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-green-500/20 to-emerald-500/20">
                      <img
                        src={poap.design || "/placeholder.svg"}
                        alt={poap.eventName}
                        className="w-full h-full object-cover"
                      />
                      <Badge className="absolute top-4 right-4" variant="secondary">
                        Unclaimed
                      </Badge>
                    </div>
                    <CardHeader>
                      <CardTitle className="text-lg">{poap.eventName}</CardTitle>
                      <CardDescription className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {poap.eventDate.toLocaleDateString()}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button
                        className="w-full"
                        onClick={() => handleClaimPOAP(poap.eventId, poap.eventName, poap.eventDate)}
                      >
                        <Award className="w-4 h-4 mr-2" />
                        Claim POAP
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
