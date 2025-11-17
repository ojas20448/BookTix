"use client"
import type { Event } from "@/types"

export function useEvents() {
  // In a real app, you'd fetch all event IDs first, then fetch details for each
  // For now, we'll simulate with mock data
  const events: Event[] = [
    {
      id: 1n,
      name: "Cosmic Beats Festival",
      symbol: "CBF",
      metadataURI: "",
      totalSupply: 500,
      soldTickets: 342,
      basePrice: 50000000000000000n,
      currentPrice: 55000000000000000n,
      eventDate: Math.floor(Date.now() / 1000) + 86400 * 30,
      organizer: "0x0000000000000000000000000000000000000000",
      venue: "Digital Arena, Los Angeles",
      category: "Music",
      cancelled: false,
      image: "/music-festival-neon.jpg",
    },
    {
      id: 2n,
      name: "Web3 Summit 2024",
      symbol: "W3S",
      metadataURI: "",
      totalSupply: 1000,
      soldTickets: 876,
      basePrice: 100000000000000000n,
      currentPrice: 120000000000000000n,
      eventDate: Math.floor(Date.now() / 1000) + 86400 * 15,
      organizer: "0x0000000000000000000000000000000000000000",
      venue: "Convention Center, San Francisco",
      category: "Tech",
      cancelled: false,
      image: "/tech-conference.png",
    },
    {
      id: 3n,
      name: "Comedy Night Live",
      symbol: "CNL",
      metadataURI: "",
      totalSupply: 200,
      soldTickets: 45,
      basePrice: 30000000000000000n,
      currentPrice: 32000000000000000n,
      eventDate: Math.floor(Date.now() / 1000) + 86400 * 7,
      organizer: "0x0000000000000000000000000000000000000000",
      venue: "Laugh Factory, NYC",
      category: "Comedy",
      cancelled: false,
      image: "/comedy-club.png",
    },
  ]

  return {
    events,
    isLoading: false,
  }
}
