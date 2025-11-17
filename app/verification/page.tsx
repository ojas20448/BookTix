"use client"

import { useState } from "react"
import { useAccount, useReadContract } from "wagmi"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ShieldCheck, AlertTriangle, TrendingUp, Users, Clock, Ban } from "lucide-react"
import { CONTRACTS } from "@/lib/contracts"

export default function VerificationPage() {
  const { address } = useAccount()
  const [verifyingAddress, setVerifyingAddress] = useState("")

  // Read user verification status
  const { data: verificationData } = useReadContract({
    address: CONTRACTS.AntiScalping.address,
    abi: CONTRACTS.AntiScalping.abi,
    functionName: "getUserVerification",
    args: address ? [address] : undefined,
  })

  // Read user behavior
  const { data: behaviorData } = useReadContract({
    address: CONTRACTS.AntiScalping.address,
    abi: CONTRACTS.AntiScalping.abi,
    functionName: "getUserBehavior",
    args: address ? [address] : undefined,
  })

  const isVerified = verificationData?.[0] as boolean
  const verifiedAt = verificationData?.[1] as bigint
  const trustScore = verificationData?.[2] as number

  const totalPurchases = behaviorData?.[0] as bigint
  const resoldCount = behaviorData?.[1] as bigint
  const quickPurchaseCount = behaviorData?.[2] as bigint
  const isFlagged = behaviorData?.[3] as boolean

  const getTrustScoreColor = (score: number) => {
    if (score >= 80) return "text-green-500"
    if (score >= 60) return "text-yellow-500"
    return "text-red-500"
  }

  const getTrustScoreLabel = (score: number) => {
    if (score >= 80) return "Excellent"
    if (score >= 60) return "Good"
    if (score >= 40) return "Fair"
    return "Poor"
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12">
      <div className="mb-8 text-center">
        <h1 className="mb-2 text-4xl font-bold">Account Verification</h1>
        <p className="text-muted-foreground">Verify your identity to access exclusive events and build trust</p>
      </div>

      {!address && (
        <Alert className="mb-6">
          <AlertDescription>Please connect your wallet to view verification status</AlertDescription>
        </Alert>
      )}

      {address && (
        <div className="space-y-6">
          {/* Verification Status Card */}
          <Card className="border-border bg-card p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold">Verification Status</h2>
              {isVerified ? (
                <Badge className="bg-green-500/10 text-green-500">
                  <ShieldCheck className="mr-1 h-4 w-4" />
                  Verified
                </Badge>
              ) : (
                <Badge variant="secondary">
                  <AlertTriangle className="mr-1 h-4 w-4" />
                  Not Verified
                </Badge>
              )}
            </div>

            {isVerified ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-lg border border-border p-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Verified Since</p>
                    <p className="font-medium">
                      {verifiedAt ? new Date(Number(verifiedAt) * 1000).toLocaleDateString() : "N/A"}
                    </p>
                  </div>
                  <ShieldCheck className="h-8 w-8 text-green-500" />
                </div>

                <div className="rounded-lg border border-border p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-sm font-medium">Trust Score</p>
                    <span className={`text-2xl font-bold ${getTrustScoreColor(trustScore || 0)}`}>
                      {trustScore || 0}/100
                    </span>
                  </div>
                  <Progress value={trustScore || 0} className="mb-2" />
                  <p className="text-sm text-muted-foreground">Status: {getTrustScoreLabel(trustScore || 0)}</p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-lg border border-border p-4">
                    <div className="mb-2 flex items-center gap-2 text-muted-foreground">
                      <TrendingUp className="h-4 w-4" />
                      <span className="text-sm">Total Purchases</span>
                    </div>
                    <p className="text-2xl font-bold">{totalPurchases?.toString() || "0"}</p>
                  </div>

                  <div className="rounded-lg border border-border p-4">
                    <div className="mb-2 flex items-center gap-2 text-muted-foreground">
                      <Users className="h-4 w-4" />
                      <span className="text-sm">Tickets Resold</span>
                    </div>
                    <p className="text-2xl font-bold">{resoldCount?.toString() || "0"}</p>
                  </div>

                  <div className="rounded-lg border border-border p-4">
                    <div className="mb-2 flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span className="text-sm">Quick Purchases</span>
                    </div>
                    <p className="text-2xl font-bold">{quickPurchaseCount?.toString() || "0"}</p>
                  </div>

                  <div className="rounded-lg border border-border p-4">
                    <div className="mb-2 flex items-center gap-2 text-muted-foreground">
                      <Ban className="h-4 w-4" />
                      <span className="text-sm">Account Status</span>
                    </div>
                    <Badge variant={isFlagged ? "destructive" : "secondary"}>{isFlagged ? "Flagged" : "Clean"}</Badge>
                  </div>
                </div>

                {isFlagged && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      Your account has been flagged for suspicious activity. Please contact support for review.
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <Alert>
                  <ShieldCheck className="h-4 w-4" />
                  <AlertDescription>
                    Verify your identity to unlock exclusive events, higher trust scores, and priority access. Some
                    high-demand events require verified accounts.
                  </AlertDescription>
                </Alert>

                <div className="rounded-lg border border-border bg-muted/50 p-6">
                  <h3 className="mb-4 font-semibold">Benefits of Verification</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-green-500" />
                      Access to verified-only events
                    </li>
                    <li className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-green-500" />
                      Higher trust score and priority access
                    </li>
                    <li className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-green-500" />
                      Reduced risk of account flagging
                    </li>
                    <li className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-green-500" />
                      Protection against scalpers
                    </li>
                  </ul>
                </div>

                <Button className="w-full" size="lg">
                  Start Verification Process
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  Verification is handled by trusted third-party KYC providers
                </p>
              </div>
            )}
          </Card>

          {/* Admin Section (for demo) */}
          <Card className="border-border bg-card p-6">
            <h2 className="mb-4 text-xl font-bold">Admin Controls</h2>
            <p className="mb-4 text-sm text-muted-foreground">
              Demo: In production, these controls would only be available to contract owners
            </p>

            <div className="space-y-4">
              <div>
                <Label htmlFor="verify-address">Verify Address (for testing)</Label>
                <div className="flex gap-2">
                  <Input
                    id="verify-address"
                    placeholder="0x..."
                    value={verifyingAddress}
                    onChange={(e) => setVerifyingAddress(e.target.value)}
                  />
                  <Button variant="outline">Verify</Button>
                </div>
              </div>

              <div className="grid gap-2 md:grid-cols-2">
                <Button variant="outline" size="sm">
                  Add to Whitelist
                </Button>
                <Button variant="outline" size="sm">
                  Clear Flag
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
