import { useState } from "react"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Info,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface Notification {
  id: string
  title: string
  subtitle: string
  type: "info" | "success" | "warning" | "error"
  time: string
  description: string
  points?: string[]
  image?: string
}

import aiTourGuideLogo from "../../public/aiTourGuide_logo.png";
import aiTourGuideImage4 from "@/assets/aiTourGuide_image4.png";

export default function Notifications() {
  const [notifications] = useState<Notification[]>([
    {
      id: "1",
      title: "Welcome to AI Tour Guide!",
      subtitle: "Your personalized learning journey begins here",
      type: "info",
      time: "Just now",
      description:
        "We're thrilled to have you onboard! AI Tour Guide helps students, teachers, and parents connect through smart learning insights. Here's what you can do:",
      points: [
        "🎯 Explore personalized learning journeys",
        "🧠 Track progress with AI-powered analytics",
        "👩‍🏫 Engage in interactive lessons and tasks",
      ],
      image: aiTourGuideLogo
    },
    {
      id: "3",
      title: "System Enhancement Alert",
      subtitle: "Improved performance and smoother workflows",
      type: "success",
      time: "5 hours ago",
      description:
        "Our backend and frontend systems just got faster! Enjoy a smoother experience and reduced loading times throughout the platform.",
      points: [
        "⚙️ Faster API response times",
        "📊 Optimized dashboard rendering",
        "🔒 Enhanced security protocols"
      ],
      image: aiTourGuideImage4
    }
    
  ])

  const [selected, setSelected] = useState<Notification | null>(
    notifications[0]
  )

  const getTypeIcon = (type: Notification["type"]) => {
    switch (type) {
      case "info":
        return <Info className="h-5 w-5 text-blue-400" />
      case "success":
        return <CheckCircle2 className="h-5 w-5 text-green-400" />
      case "warning":
        return <AlertTriangle className="h-5 w-5 text-yellow-400" />
      case "error":
        return <XCircle className="h-5 w-5 text-red-400" />
    }
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-neutral-900 text-neutral-100 p-6 gap-6">
      {/* LEFT SIDE — Notification List */}
      <Card className="w-full md:w-1/3 bg-neutral-800 border-neutral-700 shadow-xl">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            Notifications
          </CardTitle>
        </CardHeader>
        <Separator className="bg-neutral-700" />
        <CardContent className="p-0">
          <ScrollArea className="h-[70vh]">
            <div className="divide-y divide-neutral-700">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => setSelected(notif)}
                  className={cn(
                    "p-4 flex flex-col gap-1 cursor-pointer transition-all duration-200",
                    selected?.id === notif.id
                      ? "bg-neutral-700/70"
                      : "hover:bg-neutral-800/60"
                  )}
                >
                  <div className="flex items-center gap-2">
                    {getTypeIcon(notif.type)}
                    <h4 className="text-sm font-semibold">{notif.title}</h4>
                  </div>
                  <p className="text-xs text-neutral-400">{notif.subtitle}</p>
                  <p className="text-xs text-neutral-500">{notif.time}</p>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* RIGHT SIDE — Notification Detail */}
      <Card className="flex-1 bg-neutral-800 border-neutral-700 shadow-xl">
        {selected ? (
          <>
            <CardHeader>
              <div className="flex items-center gap-3">
                {getTypeIcon(selected.type)}
                <div>
                  <CardTitle className="text-xl font-semibold">
                    {selected.title}
                  </CardTitle>
                  <p className="text-sm text-neutral-400">
                    {selected.subtitle}
                  </p>
                </div>
              </div>
              <p className="text-xs text-neutral-500 mt-2">
                {selected.time}
              </p>
            </CardHeader>

            <Separator className="bg-neutral-700" />

            <CardContent className="space-y-4 pb-4">
            <p className="text-neutral-200 leading-relaxed mb-5">
                {selected.description}
              </p>


              {selected.image && (
                <img
                src={selected.image}
                alt="Notification"
                className="w-full max-w-xl h-110 rounded-lg border border-neutral-700 shadow-md"
              />
              )}

              {selected.points && (
                <ul className="list-disc list-inside space-y-1 text-neutral-300">
                  {selected.points.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              )}
            </CardContent>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-neutral-500">
            <Info className="h-8 w-8 mb-2 text-neutral-400" />
            <p>Select a notification to view details</p>
          </div>
        )}
      </Card>
    </div>
  )
}
