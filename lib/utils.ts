import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date) {
  const d = new Date(date)
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export function formatTime(date: string | Date) {
  const d = new Date(date)
  return d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function formatDateTime(date: string | Date) {
  const d = new Date(date)
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function formatRelativeTime(date: string | Date) {
  const d = new Date(date)
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - d.getTime()) / 1000)

  if (diffInSeconds < 60) {
    return "just now"
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60)
  if (diffInMinutes < 60) {
    return `${diffInMinutes}m ago`
  }

  const diffInHours = Math.floor(diffInMinutes / 60)
  if (diffInHours < 24) {
    return `${diffInHours}h ago`
  }

  const diffInDays = Math.floor(diffInHours / 24)
  if (diffInDays < 7) {
    return `${diffInDays}d ago`
  }

  const diffInWeeks = Math.floor(diffInDays / 7)
  if (diffInWeeks < 4) {
    return `${diffInWeeks}w ago`
  }

  return formatDate(date)
}

export function generateId(prefix = "") {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substr(2, 9)
  return prefix ? `${prefix}_${timestamp}_${random}` : `${timestamp}_${random}`
}

export function truncateText(text: string, maxLength: number) {
  if (text.length <= maxLength) return text
  return text.substr(0, maxLength) + "..."
}

export function validateEmail(email: string) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function validatePassword(password: string) {
  return password.length >= 6
}

export function formatFileSize(bytes: number) {
  if (bytes === 0) return "0 Bytes"

  const k = 1024
  const sizes = ["Bytes", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
}

export function debounce<T extends (...args: any[]) => any>(func: T, wait: number): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null

  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

export function throttle<T extends (...args: any[]) => any>(func: T, limit: number): (...args: Parameters<T>) => void {
  let inThrottle: boolean

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

export function copyToClipboard(text: string) {
  return navigator.clipboard.writeText(text)
}

export function downloadFile(content: string, filename: string, contentType = "text/plain") {
  const blob = new Blob([content], { type: contentType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

export function generateAvatarUrl(name: string, size = 100) {
  const initials = getInitials(name)
  return `/placeholder.svg?height=${size}&width=${size}&text=${initials}`
}

export function isValidUrl(string: string) {
  try {
    new URL(string)
    return true
  } catch (_) {
    return false
  }
}

export function extractDomain(url: string) {
  try {
    return new URL(url).hostname
  } catch (_) {
    return url
  }
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w ]+/g, "")
    .replace(/ +/g, "-")
}

export function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function pluralize(count: number, singular: string, plural?: string) {
  if (count === 1) return `${count} ${singular}`
  return `${count} ${plural || singular + "s"}`
}

export function randomColor() {
  const colors = [
    "bg-red-500",
    "bg-blue-500",
    "bg-green-500",
    "bg-yellow-500",
    "bg-purple-500",
    "bg-pink-500",
    "bg-indigo-500",
    "bg-teal-500",
  ]
  return colors[Math.floor(Math.random() * colors.length)]
}

export function getStatusColor(status: string) {
  switch (status.toLowerCase()) {
    case "online":
      return "bg-green-500"
    case "away":
      return "bg-yellow-500"
    case "busy":
      return "bg-red-500"
    case "offline":
    default:
      return "bg-gray-400"
  }
}

export function getMeetingStatusColor(status: string) {
  switch (status.toLowerCase()) {
    case "upcoming":
      return "text-blue-600 bg-blue-50 border-blue-200"
    case "live":
      return "text-green-600 bg-green-50 border-green-200"
    case "completed":
      return "text-gray-600 bg-gray-50 border-gray-200"
    default:
      return "text-gray-600 bg-gray-50 border-gray-200"
  }
}

export function sortByDate<T extends { created_at: string }>(items: T[], ascending = false) {
  return items.sort((a, b) => {
    const dateA = new Date(a.created_at).getTime()
    const dateB = new Date(b.created_at).getTime()
    return ascending ? dateA - dateB : dateB - dateA
  })
}

export function groupByDate<T extends { created_at: string }>(items: T[]) {
  const groups: { [key: string]: T[] } = {}

  items.forEach((item) => {
    const date = formatDate(item.created_at)
    if (!groups[date]) {
      groups[date] = []
    }
    groups[date].push(item)
  })

  return groups
}

export function searchItems<T>(items: T[], query: string, fields: (keyof T)[]): T[] {
  if (!query.trim()) return items

  const searchQuery = query.toLowerCase()
  return items.filter((item) =>
    fields.some((field) => {
      const value = item[field]
      if (typeof value === "string") {
        return value.toLowerCase().includes(searchQuery)
      }
      if (Array.isArray(value)) {
        return value.some((v) => typeof v === "string" && v.toLowerCase().includes(searchQuery))
      }
      return false
    }),
  )
}

export function filterItems<T>(items: T[], filters: { [key: string]: any }): T[] {
  return items.filter((item) =>
    Object.entries(filters).every(([key, value]) => {
      if (value === null || value === undefined || value === "" || value === "all") {
        return true
      }

      const itemValue = (item as any)[key]

      if (Array.isArray(itemValue)) {
        return itemValue.includes(value)
      }

      if (typeof itemValue === "string" && typeof value === "string") {
        return itemValue.toLowerCase().includes(value.toLowerCase())
      }

      return itemValue === value
    }),
  )
}

export function paginateItems<T>(items: T[], page: number, limit: number) {
  const startIndex = (page - 1) * limit
  const endIndex = startIndex + limit

  return {
    items: items.slice(startIndex, endIndex),
    totalPages: Math.ceil(items.length / limit),
    currentPage: page,
    totalItems: items.length,
    hasNextPage: endIndex < items.length,
    hasPrevPage: page > 1,
  }
}
