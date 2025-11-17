"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, MapPin, Download, Share2, QrCodeIcon } from "lucide-react"
import { useAccount } from "wagmi"
import { QRCodeSVG } from "qrcode.react"
import { motion } from "framer-motion"

export default function MyTicketsPage() {
  const { address, isConnected } = useAccount()

  if (!isConnected) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center">
          <h1 className="mb-4 text-4xl font-bold">My Tickets</h1>
          <p className="text-muted-foreground">Please connect your wallet to view your tickets</p>
        </div>
      </div>
    )
  }

  // Mock tickets - in real app, fetch from blockchain
  const mockTickets = [
    {
      tokenId: 1,
      eventName: "Cosmic Beats Festival",
      eventDate: Date.now() + 86400000 * 30,
      venue: "Digital Arena, Los Angeles",
      seatNumber: "A-42",
      category: "Music",
    },
  ]

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="mb-2 text-4xl font-bold">My Tickets</h1>
        <p className="text-muted-foreground">Manage your NFT tickets</p>
      </div>

      <Tabs defaultValue="upcoming" className="space-y-6">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="past">Past Events</TabsTrigger>
          <TabsTrigger value="listed">Listed for Sale</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {mockTickets.map((ticket, i) => (
              <motion.div
                key={ticket.tokenId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="overflow-hidden border-border bg-gradient-to-br from-card to-card/50">
                  <div className="relative aspect-[2/1] border-b border-border bg-gradient-to-br from-primary/20 to-secondary/20 p-6">
                    <Badge className="mb-2">{ticket.category}</Badge>
                    <h3 className="mb-2 text-2xl font-bold">{ticket.eventName}</h3>
                    <div className="space-y-1 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        {new Date(ticket.eventDate).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        {ticket.venue}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-6">
                    <div>
                      <div className="text-sm text-muted-foreground">Seat</div>
                      <div className="text-2xl font-bold">{ticket.seatNumber}</div>
                      <div className="text-xs text-muted-foreground">Token #{ticket.tokenId}</div>
                    </div>

                    <div className="rounded-lg border border-border bg-background p-3">
                      <QRCodeSVG
                        value={`ticket-${ticket.tokenId}-${address}`}
                        size={80}
                        level="H"
                        fgColor="oklch(0.75 0.18 175)"
                        bgColor="transparent"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 border-t border-border p-4">
                    <Button variant="outline" size="sm">
                      <QrCodeIcon className="mr-2 h-4 w-4" />
                      View QR
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="mr-2 h-4 w-4" />
                      Download
                    </Button>
                    <Button variant="outline" size="sm">
                      <Share2 className="mr-2 h-4 w-4" />
                      Share
                    </Button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="past">
          <div className="py-12 text-center text-muted-foreground">No past events yet</div>
        </TabsContent>

        <TabsContent value="listed">
          <div className="py-12 text-center text-muted-foreground">No tickets listed for sale</div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
