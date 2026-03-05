
import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import Loader from "./Loader"

export default function FileAndLinkUploader() {
  const [file, setFile] = useState<File | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [website, setWebsite] = useState("")
  const [loading, setLoading] = useState<Boolean>(false);

  // Handle file upload and validation
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploaded = e.target.files?.[0]
    if (!uploaded) return

    if (uploaded.type !== "application/pdf") {
      toast.warning("File type not supported. Please upload a PDF.")
      e.target.value = ""
      return
    }

    if (uploaded.size > 10 * 1024 * 1024) {
      toast.warning("File size exceeded 10MB limit.")
      e.target.value = ""
      return
    }

    setFile(uploaded)
    toast.success("File uploaded successfully!")
  }

  // Handle website validation
  const handleWebsiteChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setWebsite(e.target.value)
  }

  const isValidUrl = (url: string) => {
    try {
      new URL(url)
      return true
    } catch {
      return false
    }
  }

  // Submit handler
  const handleSubmit = async () => {
    if (!file && !website) {
      toast.warning("Please upload a file or enter a website link.")
      return
    }

    try {
      setLoading(true);

      if (file) {
        const formData = new FormData()
        formData.append("files", file)

        const response = await fetch("/api/upload-pdfs", {
          method: "POST",
          body: formData,
        })

        const data = await response.json()

        if (response.ok) {
          toast.success(data.message || "PDF uploaded successfully!")
        } else {
          toast.error(data.error || "Failed to upload PDF")
        }
      }

      if (website) {
        if (!isValidUrl(website)) {
          toast.warning("Invalid website link.")
          return
        }

        const response = await fetch("/api/upload-url", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ url: website }),
        })

        const data = await response.json()

        if (response.ok) {
          toast.success(data.message || "Website processed successfully!")
          setWebsite("");
        } else {
          toast.error(data.detail || "Failed to process website")
        }
      }

    } catch (error) {
      console.error(error);
      toast.error("Something went wrong. Please try again.")
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {loading && <Loader fullscreen />}

      <div className="w-full max-w-6xl mx-auto p-6 space-y-6 bg-background rounded-xl border">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <Label htmlFor="file-upload" className="text-sm font-medium text-muted-foreground">
              Upload PDF
            </Label>
            <Input
              id="file-upload"
              type="file"
              accept="application/pdf"
              onChange={handleFileUpload}
              className="cursor-pointer"
            />
            {file && (
              <div
                onClick={() => setPreviewOpen(true)}
                className="cursor-pointer rounded-md border p-3 hover:bg-muted/40 transition"
              >
                <p className="font-medium text-foreground">{file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(file.size / 1024 / 1024).toFixed(2)} MB • {file.type}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <Label htmlFor="website" className="text-sm font-medium text-muted-foreground">
              Website Link
            </Label>
            <Input
              id="website"
              placeholder="https://example.com"
              value={website}
              onChange={handleWebsiteChange}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={handleSubmit}>Submit</Button>
        </div>

        <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>{file?.name}</DialogTitle>
            </DialogHeader>
            {file && (
              <iframe
                src={URL.createObjectURL(file)}
                title="PDF Preview"
                className="w-full h-[500px] rounded-md border"
              />
            )}
          </DialogContent>
        </Dialog>
      </div> </>
  )
}
