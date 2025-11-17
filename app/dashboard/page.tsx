"use client"

import { useAccount } from "wagmi"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TrendingUp, DollarSign, Ticket, Download, Calendar, ShoppingCart, BarChart3 } from "lucide-react"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts"

export default function DashboardPage() {
  const { address } = useAccount()
  const [selectedEvent, setSelectedEvent] = useState("all")
  const [timeRange, setTimeRange] = useState("30d")

  // Mock analytics data
  const stats = {
    totalRevenue: 45250,
    totalTicketsSold: 1234,
    activeEvents: 5,
    avgTicketPrice: 36.67,
    revenueGrowth: 23.5,
    ticketGrowth: 15.2,
  }

  const salesData = [
    { date: "Jan 1", primary: 4000, resale: 800 },
    { date: "Jan 8", primary: 3000, resale: 600 },
    { date: "Jan 15", primary: 5000, resale: 1200 },
    { date: "Jan 22", primary: 7000, resale: 1800 },
    { date: "Jan 29", primary: 6000, resale: 1500 },
    { date: "Feb 5", primary: 8000, resale: 2000 },
    { date: "Feb 12", primary: 9000, resale: 2200 },
  ]

  const revenueBreakdown = [
    { name: "Primary Sales", value: 38000, color: "#3b82f6" },
    { name: "Resale Royalties", value: 5250, color: "#8b5cf6" },
    { name: "Platform Fees", value: 2000, color: "#ef4444" },
  ]

  const eventPerformance = [
    { event: "Web3 Summit", sold: 450, total: 500, revenue: 18000 },
    { event: "Music Festival", sold: 380, total: 400, revenue: 15200 },
    { event: "Tech Meetup", sold: 200, total: 250, revenue: 6000 },
    { event: "Art Exhibition", sold: 150, total: 200, revenue: 4500 },
    { event: "Hackathon", sold: 54, total: 100, revenue: 1550 },
  ]

  const resaleActivity = [
    { date: "Week 1", listings: 45, sales: 32, avgPrice: 42 },
    { date: "Week 2", listings: 52, sales: 38, avgPrice: 45 },
    { date: "Week 3", listings: 48, sales: 35, avgPrice: 43 },
    { date: "Week 4", listings: 60, sales: 45, avgPrice: 48 },
  ]

  const gasCosts = [
    { month: "Jan", gasSpent: 250, revenue: 45000 },
    { month: "Feb", gasSpent: 180, revenue: 38000 },
    { month: "Mar", gasSpent: 320, revenue: 52000 },
  ]

  const attendeeDemographics = {
    byType: [
      { name: "New", value: 650, color: "#22c55e" },
      { name: "Returning", value: 584, color: "#3b82f6" },
    ],
    byTier: [
      { name: "Bronze", value: 450 },
      { name: "Silver", value: 320 },
      { name: "Gold", value: 150 },
      { name: "None", value: 314 },
    ],
  }

  const chartConfig = {
    primary: {
      label: "Primary Sales",
      color: "#3b82f6",
    },
    resale: {
      label: "Resale",
      color: "#8b5cf6",
    },
  }

  if (!address) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Connect Wallet</CardTitle>
            <CardDescription>Please connect your wallet to view analytics</CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20 py-12">
      <div className="container max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Analytics Dashboard</h1>
            <p className="text-muted-foreground">Track your event performance and revenue</p>
          </div>
          <div className="flex gap-3">
            <Select value={selectedEvent} onValueChange={setSelectedEvent}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Select Event" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Events</SelectItem>
                <SelectItem value="1">Web3 Summit</SelectItem>
                <SelectItem value="2">Music Festival</SelectItem>
              </SelectContent>
            </Select>
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Time Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
                <SelectItem value="1y">Last year</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export PDF
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <DollarSign className="w-4 h-4" />
                Total Revenue
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">${stats.totalRevenue.toLocaleString()}</div>
              <p className="text-sm text-green-600 flex items-center gap-1 mt-1">
                <TrendingUp className="w-4 h-4" />+{stats.revenueGrowth}% vs last period
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <Ticket className="w-4 h-4" />
                Tickets Sold
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalTicketsSold.toLocaleString()}</div>
              <p className="text-sm text-green-600 flex items-center gap-1 mt-1">
                <TrendingUp className="w-4 h-4" />+{stats.ticketGrowth}% vs last period
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Active Events
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.activeEvents}</div>
              <p className="text-sm text-muted-foreground mt-1">Currently running</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                Avg Ticket Price
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">${stats.avgTicketPrice}</div>
              <p className="text-sm text-muted-foreground mt-1">Per ticket</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="sales" className="w-full">
          <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-4 mb-8">
            <TabsTrigger value="sales">Sales</TabsTrigger>
            <TabsTrigger value="events">Events</TabsTrigger>
            <TabsTrigger value="resale">Resale</TabsTrigger>
            <TabsTrigger value="costs">Costs</TabsTrigger>
          </TabsList>

          {/* Sales Analytics */}
          <TabsContent value="sales" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Over Time</CardTitle>
                <CardDescription>Primary sales vs resale royalties</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={chartConfig} className="h-[400px]">
                  <AreaChart data={salesData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <ChartLegend content={<ChartLegendContent />} />
                    <Area
                      type="monotone"
                      dataKey="primary"
                      stackId="1"
                      stroke="#3b82f6"
                      fill="#3b82f6"
                      fillOpacity={0.6}
                    />
                    <Area
                      type="monotone"
                      dataKey="resale"
                      stackId="1"
                      stroke="#8b5cf6"
                      fill="#8b5cf6"
                      fillOpacity={0.6}
                    />
                  </AreaChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Breakdown</CardTitle>
                  <CardDescription>Distribution by source</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={revenueBreakdown}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {revenueBreakdown.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <ChartTooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2 mt-4">
                    {revenueBreakdown.map((item) => (
                      <div key={item.name} className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                          <span className="text-sm">{item.name}</span>
                        </div>
                        <span className="text-sm font-medium">${item.value.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Attendee Demographics</CardTitle>
                  <CardDescription>New vs returning attendees</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={attendeeDemographics.byType}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {attendeeDemographics.byType.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <ChartTooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Event Performance */}
          <TabsContent value="events">
            <Card>
              <CardHeader>
                <CardTitle>Event Performance</CardTitle>
                <CardDescription>Sales and revenue by event</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {eventPerformance.map((event) => {
                    const sellRate = (event.sold / event.total) * 100
                    return (
                      <div key={event.event} className="p-4 bg-secondary/50 rounded-lg">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-semibold">{event.event}</h3>
                            <p className="text-sm text-muted-foreground">
                              {event.sold} / {event.total} tickets sold
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold">${event.revenue.toLocaleString()}</p>
                            <p className="text-sm text-muted-foreground">Revenue</p>
                          </div>
                        </div>
                        <div className="w-full bg-secondary rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full transition-all"
                            style={{ width: `${sellRate}%` }}
                          />
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{sellRate.toFixed(1)}% sold</p>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Resale Activity */}
          <TabsContent value="resale">
            <Card>
              <CardHeader>
                <CardTitle>Resale Marketplace Activity</CardTitle>
                <CardDescription>Secondary market performance tracking</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={chartConfig} className="h-[400px]">
                  <BarChart data={resaleActivity}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <ChartLegend content={<ChartLegendContent />} />
                    <Bar dataKey="listings" fill="#3b82f6" name="New Listings" />
                    <Bar dataKey="sales" fill="#22c55e" name="Resales" />
                  </BarChart>
                </ChartContainer>

                <div className="grid md:grid-cols-3 gap-4 mt-6">
                  <div className="p-4 bg-secondary/50 rounded-lg text-center">
                    <ShoppingCart className="w-8 h-8 mx-auto mb-2 text-primary" />
                    <p className="text-2xl font-bold">205</p>
                    <p className="text-sm text-muted-foreground">Total Listings</p>
                  </div>
                  <div className="p-4 bg-secondary/50 rounded-lg text-center">
                    <TrendingUp className="w-8 h-8 mx-auto mb-2 text-green-600" />
                    <p className="text-2xl font-bold">150</p>
                    <p className="text-sm text-muted-foreground">Successful Resales</p>
                  </div>
                  <div className="p-4 bg-secondary/50 rounded-lg text-center">
                    <DollarSign className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                    <p className="text-2xl font-bold">$44.50</p>
                    <p className="text-sm text-muted-foreground">Avg Resale Price</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Gas Costs */}
          <TabsContent value="costs">
            <Card>
              <CardHeader>
                <CardTitle>Gas Costs vs Revenue</CardTitle>
                <CardDescription>Blockchain transaction costs analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={chartConfig} className="h-[400px]">
                  <LineChart data={gasCosts}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <ChartLegend content={<ChartLegendContent />} />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="gasSpent"
                      stroke="#ef4444"
                      strokeWidth={2}
                      name="Gas Spent ($)"
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="revenue"
                      stroke="#22c55e"
                      strokeWidth={2}
                      name="Revenue ($)"
                    />
                  </LineChart>
                </ChartContainer>

                <div className="grid md:grid-cols-3 gap-4 mt-6">
                  <div className="p-4 bg-secondary/50 rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">Total Gas Spent</p>
                    <p className="text-2xl font-bold text-red-600">$750</p>
                  </div>
                  <div className="p-4 bg-secondary/50 rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">Gas as % of Revenue</p>
                    <p className="text-2xl font-bold">0.56%</p>
                  </div>
                  <div className="p-4 bg-secondary/50 rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">Net Profit Margin</p>
                    <p className="text-2xl font-bold text-green-600">94.2%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
