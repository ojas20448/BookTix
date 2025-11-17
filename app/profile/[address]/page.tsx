"use client"

import { useAccount } from "wagmi"
import { useParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Calendar, Star, Users, UserPlus, UserMinus } from "lucide-react"
import { useState } from "react"

export default function ProfilePage() {
  const params = useParams()
  const profileAddress = params.address as string
  const { address } = useAccount()
  const [isFollowing, setIsFollowing] = useState(false)

  // Mock data - replace with contract reads
  const profileData = {
    username: "cryptofan.eth",
    bio: "Event enthusiast | Music lover | Web3 builder",
    avatar: "/placeholder.svg?key=avatar1",
    joinedDate: new Date("2024-01-15"),
    followers: 234,
    following: 45,
    eventsAttended: 12,
    eventsOrganized: 3,
    reviewsCount: 8,
  }

  const attendedEvents = [
    {
      id: 1,
      name: "ETHGlobal Hackathon",
      date: new Date("2024-03-15"),
      image: "/placeholder.svg?key=event1",
      rating: 5,
    },
    {
      id: 2,
      name: "Web3 Music Festival",
      date: new Date("2024-02-20"),
      image: "/placeholder.svg?key=event2",
      rating: 4,
    },
  ]

  const reviews = [
    {
      eventId: 1,
      eventName: "ETHGlobal Hackathon",
      rating: 5,
      comment: "Amazing event! Great organization and awesome speakers.",
      timestamp: new Date("2024-03-16"),
    },
  ]

  const groups = [
    { id: 1, name: "Tech Crew", members: 5 },
    { id: 2, name: "Festival Squad", members: 8 },
  ]

  const handleFollow = () => {
    setIsFollowing(!isFollowing)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20 py-12">
      <div className="container max-w-5xl mx-auto px-4">
        {/* Profile Header */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
              <Avatar className="w-24 h-24 border-4 border-primary/20">
                <AvatarImage src={profileData.avatar || "/placeholder.svg"} />
                <AvatarFallback className="text-2xl">{profileData.username.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>

              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold">{profileData.username}</h1>
                  <Badge variant="secondary">Member since {profileData.joinedDate.getFullYear()}</Badge>
                </div>
                <p className="text-muted-foreground mb-4">{profileData.bio}</p>

                <div className="flex gap-6 text-sm">
                  <div>
                    <span className="font-bold">{profileData.followers}</span>
                    <span className="text-muted-foreground"> Followers</span>
                  </div>
                  <div>
                    <span className="font-bold">{profileData.following}</span>
                    <span className="text-muted-foreground"> Following</span>
                  </div>
                  <div>
                    <span className="font-bold">{profileData.eventsAttended}</span>
                    <span className="text-muted-foreground"> Events Attended</span>
                  </div>
                </div>
              </div>

              {address && address !== profileAddress && (
                <Button onClick={handleFollow} variant={isFollowing ? "outline" : "default"}>
                  {isFollowing ? (
                    <>
                      <UserMinus className="w-4 h-4 mr-2" />
                      Unfollow
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4 mr-2" />
                      Follow
                    </>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Events Attended</CardDescription>
              <CardTitle className="text-3xl">{profileData.eventsAttended}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Events Organized</CardDescription>
              <CardTitle className="text-3xl">{profileData.eventsOrganized}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Reviews Posted</CardDescription>
              <CardTitle className="text-3xl">{profileData.reviewsCount}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        <Tabs defaultValue="events" className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-3 mb-8">
            <TabsTrigger value="events">Events</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
            <TabsTrigger value="groups">Groups</TabsTrigger>
          </TabsList>

          {/* Events Attended */}
          <TabsContent value="events">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {attendedEvents.map((event) => (
                <Card key={event.id} className="hover:shadow-lg transition-shadow">
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={event.image || "/placeholder.svg"}
                      alt={event.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg">{event.name}</CardTitle>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                        <span className="text-sm font-medium">{event.rating}</span>
                      </div>
                    </div>
                    <CardDescription className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      {event.date.toLocaleDateString()}
                    </CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Reviews */}
          <TabsContent value="reviews">
            <div className="space-y-4">
              {reviews.map((review, idx) => (
                <Card key={idx}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{review.eventName}</CardTitle>
                        <CardDescription className="flex items-center gap-2 mt-1">
                          <Calendar className="w-4 h-4" />
                          {review.timestamp.toLocaleDateString()}
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating ? "fill-yellow-500 text-yellow-500" : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{review.comment}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Groups */}
          <TabsContent value="groups">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {groups.map((group) => (
                <Card key={group.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      {group.name}
                    </CardTitle>
                    <CardDescription>{group.members} members</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="outline" className="w-full bg-transparent">
                      View Group
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
