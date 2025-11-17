"use client"

import Link from "next/link"
import { Calendar, MapPin, Users, Ticket } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { formatEther } from "viem"
import type { Event } from "@/types"

export function EventCard({ event }: { event: Event }) {
  const ticketsLeft = event.totalSupply - event.soldTickets
  const percentSold = (event.soldTickets / event.totalSupply) * 100

  return (
    <motion.div whileHover={{ y: -8 }} transition={{ type: "spring", stiffness: 300 }}>
      <Card className="group overflow-hidden border-border bg-card transition-all hover:border-primary/50 hover:shadow-xl hover:shadow-primary/20">
        <Link href={`/event/${event.id}`}>
          <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-primary/20 to-secondary/20">
            <img
              src={event.image || `/placeholder.svg?height=400&width=600&query=${encodeURIComponent(event.name)}`}
              alt={event.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
            />
            <div className="absolute right-3 top-3">
              <Badge variant="secondary" className="bg-background/90 backdrop-blur">
                {event.category}
              </Badge>
            </div>
          </div>

          <div className="p-5">
            <h3 className="mb-3 text-xl font-bold line-clamp-1">{event.name}</h3>

            <div className="mb-4 space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>{new Date(event.eventDate * 1000).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span className="line-clamp-1">{event.venue}</span>
              </div>
            </div>

            <div className="mb-4">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Users className="h-4 w-4" />
                  {ticketsLeft} left
                </span>
                <span className="font-medium text-primary">{formatEther(event.currentPrice)} ETH</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-gradient-to-r from-primary to-accent transition-all"
                  style={{ width: `${percentSold}%` }}
                />
              </div>
            </div>

            <Button className="w-full" size="sm">
              <Ticket className="mr-2 h-4 w-4" />
              Get Tickets
            </Button>
          </div>
        </Link>
      </Card>
    </motion.div>
  )
}
