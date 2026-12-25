export type SiteStatus = "planned" | "running" | "paused" | "completed"

export function normalizeSiteStatus(status?: string | null): SiteStatus {
  if (status === "active") return "running"
  if (status === "running" || status === "paused" || status === "completed") {
    return status
  }
  return "planned"
}

export function hasSiteCoordinates(
  latitude?: number | null,
  longitude?: number | null
): boolean {
  return (
    typeof latitude === "number" &&
    Number.isFinite(latitude) &&
    typeof longitude === "number" &&
    Number.isFinite(longitude)
  )
}

export function getSiteTimezoneError(
  timezone?: string | null,
  latitude?: number | null,
  longitude?: number | null
): string | null {
  if (timezone) return null
  if (hasSiteCoordinates(latitude, longitude)) return null
  return "Select a timezone or provide latitude and longitude."
}

export interface NestedSiteLocation {
  title?: string
  description?: string
  latitude?: number
  longitude?: number
  is_active?: boolean
}

export interface NestedSiteDraft {
  site_name?: string
  address?: string
  locations?: NestedSiteLocation[]
}

export function validateNestedSites(sites: NestedSiteDraft[]): string | null {
  for (let siteIndex = 0; siteIndex < sites.length; siteIndex++) {
    const site = sites[siteIndex]
    if (!site.site_name?.trim()) {
      return `Site ${siteIndex + 1} needs a site name.`
    }
    if (!site.address?.trim()) {
      return `Site ${siteIndex + 1} needs an address.`
    }

    const locations = site.locations || []
    for (let locationIndex = 0; locationIndex < locations.length; locationIndex++) {
      const location = locations[locationIndex]
      const title = location.title?.trim() || ""
      const hasLat = typeof location.latitude === "number" && Number.isFinite(location.latitude)
      const hasLng = typeof location.longitude === "number" && Number.isFinite(location.longitude)
      const isBlank = !title && !location.description?.trim() && !hasLat && !hasLng

      if (isBlank) continue
      if (!title) {
        return `Site ${siteIndex + 1} location ${locationIndex + 1} needs a title.`
      }
      if (!hasLat || !hasLng) {
        return `Site ${siteIndex + 1} location ${locationIndex + 1} needs latitude and longitude.`
      }
    }
  }

  return null
}

export function serializeNestedSites<T extends NestedSiteDraft>(sites: T[]): T[] {
  return sites.map((site) => ({
    ...site,
    locations: (site.locations || []).filter((location) => {
      const title = location.title?.trim() || ""
      const hasLat = typeof location.latitude === "number" && Number.isFinite(location.latitude)
      const hasLng = typeof location.longitude === "number" && Number.isFinite(location.longitude)
      return Boolean(title && hasLat && hasLng)
    }),
  }))
}
