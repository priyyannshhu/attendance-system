'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Device } from '@/lib/types/database'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Cpu, MoreVertical, Trash2, Key, Copy, Check, MapPin } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface DeviceListProps {
  devices: Device[]
  schoolId: string
}

const deviceTypeLabels: Record<string, string> = {
  entry: 'Entry',
  exit: 'Exit',
  classroom: 'Classroom',
}

const deviceTypeColors: Record<string, string> = {
  entry: 'bg-accent/10 text-accent',
  exit: 'bg-chart-3/10 text-chart-3',
  classroom: 'bg-primary/10 text-primary',
}

export function DeviceList({ devices, schoolId }: DeviceListProps) {
  const router = useRouter()
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [showApiKey, setShowApiKey] = useState<Device | null>(null)
  const [copied, setCopied] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleDelete() {
    if (!deleteId) return

    setIsDeleting(true)
    const supabase = createClient()

    await supabase.from('devices').delete().eq('id', deleteId)

    setDeleteId(null)
    setIsDeleting(false)
    router.refresh()
  }

  async function handleToggleActive(device: Device) {
    const supabase = createClient()

    await supabase
      .from('devices')
      .update({ is_active: !device.is_active })
      .eq('id', device.id)

    router.refresh()
  }

  function copyApiKey(apiKey: string) {
    navigator.clipboard.writeText(apiKey)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (devices.length === 0) {
    return (
      <Card className="border-border">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <Cpu className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">No devices yet</h3>
          <p className="text-muted-foreground text-center max-w-sm">
            Register your ESP32 RFID scanner devices to start tracking attendance automatically.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {devices.map((device) => (
          <Card key={device.id} className="border-border">
            <CardHeader className="flex flex-row items-start justify-between pb-2">
              <div className="flex items-center gap-3">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-md ${
                    device.is_active ? 'bg-accent/10' : 'bg-muted'
                  }`}
                >
                  <Cpu
                    className={`w-5 h-5 ${device.is_active ? 'text-accent' : 'text-muted-foreground'}`}
                  />
                </div>
                <div>
                  <CardTitle className="text-lg text-foreground">{device.device_name}</CardTitle>
                  <Badge className={deviceTypeColors[device.device_type]}>
                    {deviceTypeLabels[device.device_type]}
                  </Badge>
                </div>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="w-4 h-4" />
                    <span className="sr-only">Open menu</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setShowApiKey(device)}>
                    <Key className="w-4 h-4 mr-2" />
                    View API Key
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setDeleteId(device.id)}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardHeader>
            <CardContent className="space-y-4">
              {device.location && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4" />
                  <span>{device.location}</span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Status</span>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={device.is_active}
                    onCheckedChange={() => handleToggleActive(device)}
                  />
                  <span className={`text-sm ${device.is_active ? 'text-accent' : 'text-muted-foreground'}`}>
                    {device.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Last ping</span>
                <span className="text-foreground">
                  {device.last_ping
                    ? formatDistanceToNow(new Date(device.last_ping), { addSuffix: true })
                    : 'Never'}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Delete Device</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure you want to delete this device? The device will no longer be able to
              record attendance. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={!!showApiKey} onOpenChange={() => setShowApiKey(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-foreground flex items-center gap-2">
              <Key className="w-5 h-5" />
              API Key
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Use this API key in your ESP32 device configuration
            </DialogDescription>
          </DialogHeader>

          {showApiKey && (
            <div className="space-y-4">
              <div className="p-4 bg-secondary/50 rounded-lg">
                <p className="text-sm text-muted-foreground mb-2">Device: {showApiKey.device_name}</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 p-3 bg-background rounded-md text-sm font-mono text-foreground break-all">
                    {showApiKey.api_key}
                  </code>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => copyApiKey(showApiKey.api_key)}
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-accent" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>

              <div className="p-4 border border-border rounded-lg">
                <p className="text-sm font-medium text-foreground mb-2">ESP32 Configuration</p>
                <pre className="text-xs text-muted-foreground bg-secondary/30 p-3 rounded overflow-x-auto">
{`#define API_KEY "${showApiKey.api_key}"
#define API_ENDPOINT "/api/attendance"`}
                </pre>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
