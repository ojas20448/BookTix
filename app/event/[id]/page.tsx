"use client"

import { useState } from "react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Calendar, MapPin, Users, Clock, Ticket, ArrowRight, Shield } from "lucide-react"
import { useEvents } from "@/hooks/use-events"
import { formatEther } from "viem"
import { motion } from "framer-motion"
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi"
import { CONTRACTS } from "@/lib/contracts"
import { toast } from "sonner"
import Confetti from "react-confetti"

export default function EventDetailPage() {
  const params = useParams()
  const { events } = useEvents()
  const { address, isConnected } = useAccount()
  const [quantity, setQuantity] = useState(1)
  const [showConfetti, setShowConfetti] = useState(false)

  const event = events?.find((e) => e.id === BigInt(params.id as string))

  const { data: hash, writeContract, isPending } = useWriteContract()

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  })

  const handleBuyTicket = async () => {
    if (!isConnected) {
      toast.error("Please connect your wallet first")
      return
    }

    try {
      const totalPrice = event!.currentPrice * BigInt(quantity)

      writeContract({
        ...CONTRACTS.EventTicketNFT,
        functionName: "buyTicket",
        args: [event!.id, BigInt(quantity)],
        value: totalPrice,
      })

      toast.loading("Processing transaction...", { id: "buy-ticket" })
    } catch (error) {
      console.error("[v0] Buy ticket error:", error)
      toast.error("Failed to buy ticket", { id: "buy-ticket" })
    }
  }

  if (isSuccess) {
    setTimeout(() => {
      setShowConfetti(true)
      toast.success("Tickets purchased successfully!", { id: "buy-ticket" })
    }, 500)
  }

  if (!event) {
    return (
      <div className="container mx-auto px-4 py-12">
        <p>Event not found</p>
      </div>
    )
  }

  const ticketsLeft = event.totalSupply - event.soldTickets
  const timeUntilEvent = event.eventDate - Math.floor(Date.now() / 1000)
  const daysUntil = Math.floor(timeUntilEvent / 86400)

  return (
    <>
      {showConfetti && <Confetti recycle={false} numberOfPieces={500} />}

      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="relative mb-6 aspect-[21/9] overflow-hidden rounded-lg border border-border">
                <img
                  src={event.image || `/placeholder.svg?height=600&width=1200&query=${encodeURIComponent(event.name)}`}
                  alt={event.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-6 top-6">
                  <Badge variant="secondary" className="bg-background/90 backdrop-blur">
                    {event.category}
                  </Badge>
                </div>
              </div>

              <h1 className="mb-4 text-4xl font-bold md:text-5xl">{event.name}</h1>

              <div className="mb-6 grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-primary/10 p-2 text-primary">
                    <Calendar className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Date & Time</div>
                    <div className="font-medium">
                      {new Date(event.eventDate * 1000).toLocaleDateString("en-US", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-accent/10 p-2 text-accent">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Venue</div>
                    <div className="font-medium">{event.venue}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-secondary/10 p-2 text-secondary">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Starts In</div>
                    <div className="font-medium">{daysUntil} days</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-primary/10 p-2 text-primary">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Availability</div>
                    <div className="font-medium">{ticketsLeft} tickets left</div>
                  </div>
                </div>
              </div>

              <Separator className="my-6" />

              <div>
                <h2 className="mb-4 text-2xl font-bold">About This Event</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Experience an unforgettable evening at {event.name}. This exclusive event brings together the best in{" "}
                  {event.category.toLowerCase()} entertainment. Secure your spot now with blockchain-verified tickets -
                  no scalpers, no fraud, just pure authenticity.
                </p>
              </div>

              <div className="mt-6 rounded-lg border border-primary/20 bg-primary/5 p-4">
                <div className="flex items-start gap-3">
                  <Shield className="h-5 w-5 text-primary" />
                  <div>
                    <div className="font-medium">Blockchain Verified</div>
                    <div className="text-sm text-muted-foreground">
                      Every ticket is an NFT stored securely on the blockchain, guaranteeing authenticity and preventing
                      fraud.
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-24 border-border bg-card p-6">
              <div className="mb-6">
                <div className="mb-2 text-sm text-muted-foreground">Price per ticket</div>
                <div className="text-3xl font-bold text-primary">{formatEther(event.currentPrice)} ETH</div>
                <div className="mt-1 text-sm text-muted-foreground">
                  ≈ ${(Number.parseFloat(formatEther(event.currentPrice)) * 2500).toFixed(2)} USD
                </div>
              </div>

              <Separator className="my-6" />

              <div className="mb-6">
                <label className="mb-2 block text-sm font-medium">Quantity</label>
                <div className="flex items-center gap-3">
                  <Button variant="outline" size="icon" onClick={() => setQuantity(Math.max(1, quantity - 1))}>
                    -
                  </Button>
                  <div className="flex-1 text-center text-2xl font-bold">{quantity}</div>
                  <Button variant="outline" size="icon" onClick={() => setQuantity(Math.min(10, quantity + 1))}>
                    +
                  </Button>
                </div>
              </div>

              <div className="mb-6 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">{formatEther(event.currentPrice * BigInt(quantity))} ETH</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Gas estimate</span>
                  <span className="font-medium">~0.002 ETH</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="font-medium">Total</span>
                  <span className="text-xl font-bold text-primary">
                    {formatEther(event.currentPrice * BigInt(quantity) + 2000000000000000n)} ETH
                  </span>
                </div>
              </div>

              <Button
                className="w-full glow-primary"
                size="lg"
                onClick={handleBuyTicket}
                disabled={isPending || isConfirming}
              >
                {isPending || isConfirming ? (
                  "Processing..."
                ) : (
                  <>
                    <Ticket className="mr-2 h-5 w-5" />
                    Buy {quantity} Ticket{quantity > 1 ? "s" : ""}
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>

              {!isConnected && (
                <p className="mt-3 text-center text-sm text-muted-foreground">
                  Connect your wallet to purchase tickets
                </p>
              )}
            </Card>
          </div>
        </div>
      </div>
    </>
  )
}
