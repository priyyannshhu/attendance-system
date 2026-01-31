'use client'

import React from "react"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus, Loader2, Key, Copy, Check } from 'lucide-react'

interface CreateDeviceDialogProps {
  schoolId: string
}

function generateApiKey(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = 'sk_'
  for (let i = 0; i < 32; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

export function CreateDeviceDialog({ schoolId }: CreateDeviceDialogProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<'form' | 'success'>('form')
  const [isLoading, setIsLoading] = useState(false)
  const [deviceType, setDeviceType] = useState('entry')
  const [apiKey, setApiKey] = useState('')
  const [deviceName, setDeviceName] = useState('')
  const [copied, setCopied] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const supabase = createClient()
    const newApiKey = generateApiKey()

    const { error } = await supabase.from('devices').insert({
      school_id: schoolId,
      device_name: formData.get('device_name') as string,
      device_type: deviceType,
      location: formData.get('location') as string || null,
      api_key: newApiKey,
    })

    setIsLoading(false)

    if (!error) {
      setApiKey(newApiKey)
      setDeviceName(formData.get('device_name') as string)
      setStep('success')
      router.refresh()
    }
  }

  function copyApiKey() {
    navigator.clipboard.writeText(apiKey)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleClose() {
    setOpen(false)
    setStep('form')
    setApiKey('')
    setDeviceName('')
    setDeviceType('entry')
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => isOpen ? setOpen(true) : handleClose()}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Add Device
        </Button>
      </DialogTrigger>
      <DialogContent>
        {step === 'form' ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-foreground">Register New Device</DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Add an ESP32 RFID scanner device to your school
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="device_name" className="text-foreground">Device Name *</Label>
                <Input
                  id="device_name"
                  name="device_name"
                  placeholder="e.g., Main Entrance Scanner"
                  required
                  disabled={isLoading}
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="device_type" className="text-foreground">Device Type</Label>
                <Select value={deviceType} onValueChange={setDeviceType} disabled={isLoading}>
                  <SelectTrigger className="bg-background">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="entry">Entry (Check-in)</SelectItem>
                    <SelectItem value="exit">Exit (Check-out)</SelectItem>
                    <SelectItem value="classroom">Classroom</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location" className="text-foreground">Location</Label>
                <Input
                  id="location"
                  name="location"
                  placeholder="e.g., Building A, Ground Floor"
                  disabled={isLoading}
                  className="bg-background"
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={handleClose} disabled={isLoading}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    'Create Device'
                  )}
                </Button>
              </DialogFooter>
            </form>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-foreground flex items-center gap-2">
                <Key className="w-5 h-5 text-accent" />
                Device Created Successfully
              </DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Save this API key - it won&apos;t be shown again in full
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="p-4 bg-accent/10 border border-accent/20 rounded-lg">
                <p className="text-sm font-medium text-foreground mb-2">
                  API Key for &quot;{deviceName}&quot;
                </p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 p-3 bg-background rounded-md text-sm font-mono text-foreground break-all">
                    {apiKey}
                  </code>
                  <Button variant="outline" size="icon" onClick={copyApiKey}>
                    {copied ? (
                      <Check className="w-4 h-4 text-accent" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>

              <div className="p-4 border border-border rounded-lg">
                <p className="text-sm font-medium text-foreground mb-2">
                  Add to your ESP32 code:
                </p>
                <pre className="text-xs text-muted-foreground bg-secondary/30 p-3 rounded overflow-x-auto">
{`// WiFi and API Configuration
#define WIFI_SSID "your-wifi-ssid"
#define WIFI_PASSWORD "your-wifi-password"
#define API_KEY "${apiKey}"
#define SERVER_URL "https://your-domain.vercel.app"`}
                </pre>
              </div>
            </div>

            <DialogFooter>
              <Button onClick={handleClose}>Done</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
