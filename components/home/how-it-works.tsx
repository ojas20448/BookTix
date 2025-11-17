"use client"

import { Wallet, ShoppingCart, Ticket, Shield } from "lucide-react"
import { motion } from "framer-motion"

const steps = [
  {
    icon: Wallet,
    title: "Connect Wallet",
    description: "Link your Web3 wallet to get started with secure transactions",
  },
  {
    icon: ShoppingCart,
    title: "Browse & Buy",
    description: "Explore events and purchase tickets as NFTs directly on-chain",
  },
  {
    icon: Ticket,
    title: "Own Your Ticket",
    description: "Your ticket is stored securely in your wallet as an NFT",
  },
  {
    icon: Shield,
    title: "Verify & Attend",
    description: "Scan your ticket QR code at the event for instant verification",
  },
]

export function HowItWorks() {
  return (
    <section className="border-b border-border/40 py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold md:text-4xl">How It Works</h2>
          <p className="mt-2 text-muted-foreground">Simple, secure, and transparent ticketing</p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              viewport={{ once: true }}
              className="group relative"
            >
              <div className="rounded-lg border border-border bg-card p-6 transition-all hover:border-primary/50 hover:shadow-lg hover:shadow-primary/20">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <step.icon className="h-6 w-6" />
                </div>
                <h3 className="mb-2 text-xl font-semibold">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.description}</p>
              </div>
              {index < steps.length - 1 && (
                <div className="absolute right-0 top-1/2 hidden h-px w-full -translate-y-1/2 translate-x-full bg-gradient-to-r from-primary/50 to-transparent lg:block" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
