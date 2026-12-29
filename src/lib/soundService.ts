import { NotificationKind } from "@/lib/notificationKinds"

type Tone = {
  frequency: number
  duration: number
  type?: OscillatorType
  gain?: number
  delay?: number
}

class SoundService {
  private enabled = true
  private context: AudioContext | null = null

  setEnabled(enabled: boolean) {
    this.enabled = enabled
    localStorage.setItem("sound_notifications_enabled", enabled ? "true" : "false")
  }

  isEnabled(): boolean {
    return this.enabled
  }

  loadSettings() {
    const saved = localStorage.getItem("sound_notifications_enabled")
    if (saved !== null) {
      this.enabled = saved === "true"
    }
    return this.enabled
  }

  playNotification(type?: string) {
    this.playKind(this.kindFromLegacy(type))
  }

  playKind(kind: NotificationKind, force = false) {
    if (!force && !this.enabled) return
    if (typeof window === "undefined") return

    const pattern = this.patternFor(kind)
    this.playPattern(pattern)
  }

  private kindFromLegacy(type?: string): NotificationKind {
    switch (type) {
      case "sos":
      case "alert":
      case "error":
        return type === "sos" ? "sos" : type === "alert" ? "geofence" : "connection"
      case "warning":
      case "location":
      case "away":
        return "geofence"
      case "status":
      case "success":
      case "info":
      default:
        return "status"
    }
  }

  private patternFor(kind: NotificationKind): Tone[] {
    switch (kind) {
      case "sos":
        return [
          { frequency: 880, duration: 0.16, type: "square", gain: 0.09 },
          { frequency: 620, duration: 0.16, type: "square", gain: 0.09, delay: 0.18 },
          { frequency: 880, duration: 0.16, type: "square", gain: 0.09, delay: 0.36 },
          { frequency: 620, duration: 0.22, type: "square", gain: 0.1, delay: 0.54 },
        ]
      case "geofence":
        return [
          { frequency: 740, duration: 0.12, type: "triangle", gain: 0.08 },
          { frequency: 520, duration: 0.18, type: "triangle", gain: 0.08, delay: 0.16 },
        ]
      case "operations":
        return [
          { frequency: 784, duration: 0.12, type: "sine", gain: 0.08 },
          { frequency: 988, duration: 0.16, type: "sine", gain: 0.08, delay: 0.15 },
        ]
      case "status":
        return [
          { frequency: 660, duration: 0.1, type: "sine", gain: 0.06 },
          { frequency: 880, duration: 0.14, type: "sine", gain: 0.06, delay: 0.12 },
        ]
      case "connection":
        return [{ frequency: 420, duration: 0.12, type: "sine", gain: 0.05 }]
      default:
        return [{ frequency: 587, duration: 0.14, type: "sine", gain: 0.06 }]
    }
  }

  private getContext() {
    const AudioCtx = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null
    if (!this.context) {
      this.context = new AudioCtx()
    }
    if (this.context.state === "suspended") {
      void this.context.resume()
    }
    return this.context
  }

  private playPattern(tones: Tone[]) {
    const context = this.getContext()
    if (!context) return

    const startAt = context.currentTime + 0.01

    tones.forEach((tone) => {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      const begin = startAt + (tone.delay || 0)
      const end = begin + tone.duration

      oscillator.type = tone.type || "sine"
      oscillator.frequency.setValueAtTime(tone.frequency, begin)
      gain.gain.setValueAtTime(0.0001, begin)
      gain.gain.exponentialRampToValueAtTime(tone.gain || 0.06, begin + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, end)

      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start(begin)
      oscillator.stop(end + 0.02)
    })
  }
}

export const soundService = new SoundService()
