"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Scan, CheckCircle, XCircle } from "lucide-react"
import { Html5QrcodeScanner } from "html5-qrcode"
import { useEffect, useRef } from "react"

export default function VerifyPage() {
  const [scanning, setScanning] = useState(false)
  const [result, setResult] = useState<{ valid: boolean; data?: any } | null>(null)
  const scannerRef = useRef<Html5QrcodeScanner | null>(null)

  useEffect(() => {
    if (scanning && !scannerRef.current) {
      scannerRef.current = new Html5QrcodeScanner("qr-reader", { fps: 10, qrbox: 250 }, false)

      scannerRef.current.render(
        (decodedText) => {
          console.log("[v0] Scanned:", decodedText)
          // Verify on blockchain
          setResult({
            valid: true,
            data: {
              tokenId: "42",
              eventName: "Cosmic Beats Festival",
              seatNumber: "A-42",
              owner: "0x1234...5678",
            },
          })
          setScanning(false)
          scannerRef.current?.clear()
          scannerRef.current = null
        },
        (error) => {
          console.error("[v0] QR scan error:", error)
        },
      )
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear()
        scannerRef.current = null
      }
    }
  }, [scanning])

  return (
    <div className="container mx-auto max-w-2xl px-4 py-12">
      <div className="mb-8 text-center">
        <h1 className="mb-2 text-4xl font-bold">Verify Ticket</h1>
        <p className="text-muted-foreground">Scan QR code to verify ticket authenticity</p>
      </div>

      <Card className="border-border bg-card p-6">
        {!scanning && !result && (
          <div className="text-center">
            <div className="mb-6 inline-flex h-24 w-24 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Scan className="h-12 w-12" />
            </div>
            <h3 className="mb-2 text-xl font-semibold">Ready to Scan</h3>
            <p className="mb-6 text-muted-foreground">Click below to start scanning QR codes</p>
            <Button onClick={() => setScanning(true)} size="lg" className="glow-primary">
              <Scan className="mr-2 h-5 w-5" />
              Start Scanner
            </Button>
          </div>
        )}

        {scanning && (
          <div>
            <div id="qr-reader" className="overflow-hidden rounded-lg" />
            <Button
              onClick={() => {
                setScanning(false)
                if (scannerRef.current) {
                  scannerRef.current.clear()
                  scannerRef.current = null
                }
              }}
              variant="outline"
              className="mt-4 w-full"
            >
              Cancel
            </Button>
          </div>
        )}

        {result && (
          <div className="text-center">
            <div
              className={`mb-6 inline-flex h-24 w-24 items-center justify-center rounded-full ${
                result.valid ? "bg-accent/10 text-accent" : "bg-destructive/10 text-destructive"
              }`}
            >
              {result.valid ? <CheckCircle className="h-12 w-12" /> : <XCircle className="h-12 w-12" />}
            </div>

            <h3 className="mb-2 text-2xl font-bold">{result.valid ? "Valid Ticket" : "Invalid Ticket"}</h3>

            {result.valid && result.data && (
              <div className="mb-6 space-y-3 text-left">
                <div className="flex justify-between border-b border-border pb-2">
                  <span className="text-muted-foreground">Event</span>
                  <span className="font-medium">{result.data.eventName}</span>
                </div>
                <div className="flex justify-between border-b border-border pb-2">
                  <span className="text-muted-foreground">Token ID</span>
                  <span className="font-medium">#{result.data.tokenId}</span>
                </div>
                <div className="flex justify-between border-b border-border pb-2">
                  <span className="text-muted-foreground">Seat</span>
                  <span className="font-medium">{result.data.seatNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Owner</span>
                  <Badge variant="secondary">{result.data.owner}</Badge>
                </div>
              </div>
            )}

            <Button onClick={() => setResult(null)} className="w-full">
              Scan Another
            </Button>
          </div>
        )}
      </Card>
    </div>
  )
}
