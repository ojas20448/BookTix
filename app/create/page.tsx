"use client"

import type React from "react"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar, Upload, ArrowRight } from "lucide-react"
import { useAccount, useWriteContract } from "wagmi"
import { CONTRACTS } from "@/lib/contracts"
import { parseEther } from "viem"
import { toast } from "sonner"

export default function CreateEventPage() {
  const { isConnected } = useAccount()
  const [step, setStep] = useState(1)
  const { writeContract, isPending } = useWriteContract()

  const [formData, setFormData] = useState({
    name: "",
    symbol: "",
    description: "",
    venue: "",
    category: "Music",
    totalSupply: "",
    basePrice: "",
    eventDate: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!isConnected) {
      toast.error("Please connect your wallet")
      return
    }

    try {
      const eventDateTimestamp = Math.floor(new Date(formData.eventDate).getTime() / 1000)

      writeContract({
        ...CONTRACTS.EventTicketNFT,
        functionName: "createEvent",
        args: [
          formData.name,
          formData.symbol,
          "ipfs://metadata", // In real app, upload to IPFS first
          BigInt(formData.totalSupply),
          parseEther(formData.basePrice),
          BigInt(eventDateTimestamp),
          formData.venue,
          formData.category,
        ],
      })

      toast.success("Event created successfully!")
    } catch (error) {
      console.error("[v0] Create event error:", error)
      toast.error("Failed to create event")
    }
  }

  if (!isConnected) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center">
          <h1 className="mb-4 text-4xl font-bold">Create Event</h1>
          <p className="text-muted-foreground">Please connect your wallet to create an event</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-12">
      <div className="mb-8">
        <h1 className="mb-2 text-4xl font-bold">Create Event</h1>
        <p className="text-muted-foreground">Launch your event with blockchain-verified tickets</p>
      </div>

      <div className="mb-8 flex justify-center gap-2">
        {[1, 2, 3].map((s) => (
          <div key={s} className={`h-2 w-24 rounded-full transition-all ${s <= step ? "bg-primary" : "bg-muted"}`} />
        ))}
      </div>

      <Card className="border-border bg-card p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {step === 1 && (
            <>
              <div>
                <Label htmlFor="name">Event Name</Label>
                <Input
                  id="name"
                  placeholder="Cosmic Beats Festival"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="symbol">Ticket Symbol</Label>
                <Input
                  id="symbol"
                  placeholder="CBF"
                  value={formData.symbol}
                  onChange={(e) => setFormData({ ...formData, symbol: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe your event..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                />
              </div>

              <div>
                <Label htmlFor="image">Event Image</Label>
                <div className="flex items-center gap-4">
                  <Button type="button" variant="outline" className="w-full bg-transparent">
                    <Upload className="mr-2 h-4 w-4" />
                    Upload Image
                  </Button>
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <Label htmlFor="venue">Venue</Label>
                <Input
                  id="venue"
                  placeholder="Digital Arena, Los Angeles"
                  value={formData.venue}
                  onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="category">Category</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Music">Music</SelectItem>
                    <SelectItem value="Sports">Sports</SelectItem>
                    <SelectItem value="Comedy">Comedy</SelectItem>
                    <SelectItem value="Tech">Tech</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="eventDate">Event Date</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="eventDate"
                    type="datetime-local"
                    className="pl-10"
                    value={formData.eventDate}
                    onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                    required
                  />
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <Label htmlFor="totalSupply">Total Tickets</Label>
                <Input
                  id="totalSupply"
                  type="number"
                  placeholder="500"
                  value={formData.totalSupply}
                  onChange={(e) => setFormData({ ...formData, totalSupply: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="basePrice">Base Price (ETH)</Label>
                <Input
                  id="basePrice"
                  type="number"
                  step="0.001"
                  placeholder="0.05"
                  value={formData.basePrice}
                  onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
                  required
                />
              </div>

              <Card className="border-primary/20 bg-primary/5 p-4">
                <h3 className="mb-2 font-semibold">Automatic Features Enabled</h3>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>✓ 15% early bird discount (first 20%)</li>
                  <li>✓ 10% group discount (5+ tickets)</li>
                  <li>✓ 5% loyalty cashback</li>
                  <li>✓ Dynamic pricing (bonding curve)</li>
                  <li>✓ 24hr anti-scalping lock</li>
                </ul>
              </Card>
            </>
          )}

          <div className="flex gap-4">
            {step > 1 && (
              <Button type="button" variant="outline" onClick={() => setStep(step - 1)} className="flex-1">
                Back
              </Button>
            )}

            {step < 3 ? (
              <Button type="button" onClick={() => setStep(step + 1)} className="flex-1">
                Continue
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button type="submit" className="flex-1 glow-primary" disabled={isPending}>
                {isPending ? "Creating..." : "Create Event"}
              </Button>
            )}
          </div>
        </form>
      </Card>
    </div>
  )
}
