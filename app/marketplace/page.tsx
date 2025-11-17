"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, MapPin, TrendingUp } from "lucide-react"

export default function MarketplacePage() {
  // Mock resale listings
  const mockListings = [
    {
      listingId: 1,
      eventName: "Cosmic Beats Festival",
      eventDate: Date.now() + 86400000 * 30,
      venue: "Digital Arena, LA",
      originalPrice: "0.05",
      resalePrice: "0.055",
      seatNumber: "B-15",
      seller: "0x1234...5678",
    },
  ]

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="mb-2 text-4xl font-bold">Ticket Marketplace</h1>
        <p className="text-muted-foreground">Buy verified resale tickets within the 110% price cap</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {mockListings.map((listing) => (
          <Card key={listing.listingId} className="overflow-hidden border-border bg-card">
            <div className="border-b border-border bg-gradient-to-br from-primary/10 to-secondary/10 p-4">
              <div className="mb-2 flex items-center justify-between">
                <Badge variant="secondary">Resale</Badge>
                <Badge className="bg-accent/20 text-accent">
                  <TrendingUp className="mr-1 h-3 w-3" />
                  +10%
                </Badge>
              </div>
              <h3 className="text-xl font-bold">{listing.eventName}</h3>
              <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  {new Date(listing.eventDate).toLocaleDateString()}
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  {listing.venue}
                </div>
              </div>
            </div>

            <div className="p-4">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <div className="text-sm text-muted-foreground">Original</div>
                  <div className="line-through">{listing.originalPrice} ETH</div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-muted-foreground">Resale</div>
                  <div className="text-2xl font-bold text-primary">{listing.resalePrice} ETH</div>
                </div>
              </div>

              <div className="mb-4 text-sm">
                <div className="text-muted-foreground">Seat: {listing.seatNumber}</div>
                <div className="text-muted-foreground">Seller: {listing.seller}</div>
              </div>

              <Button className="w-full">Buy Now</Button>
            </div>
          </Card>
        ))}
      </div>

      {mockListings.length === 0 && (
        <div className="py-12 text-center text-muted-foreground">No resale listings available</div>
      )}
    </div>
  )
}
