export interface Event {
  id: bigint
  name: string
  symbol: string
  metadataURI: string
  totalSupply: number
  soldTickets: number
  basePrice: bigint
  currentPrice: bigint
  eventDate: number
  organizer: string
  venue: string
  category: string
  cancelled: boolean
  image?: string
}

export interface Ticket {
  tokenId: bigint
  eventId: bigint
  owner: string
  seatNumber: number
  used: boolean
}

export interface Listing {
  listingId: bigint
  tokenId: bigint
  eventId: bigint
  seller: string
  price: bigint
  active: boolean
}
