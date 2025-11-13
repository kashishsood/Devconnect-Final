import { promises as fs } from "fs"
import path from "path"

const DB_PATH = path.join(process.cwd(), "data")

// Ensure data directory exists
async function ensureDataDir() {
  try {
    await fs.access(DB_PATH)
  } catch {
    await fs.mkdir(DB_PATH, { recursive: true })
  }
}

// Generic database operations
export async function readDB<T>(filename: string): Promise<T[]> {
  await ensureDataDir()
  const filePath = path.join(DB_PATH, `${filename}.json`)

  try {
    const data = await fs.readFile(filePath, "utf-8")
    return JSON.parse(data)
  } catch {
    return []
  }
}

export async function writeDB<T>(filename: string, data: T[]): Promise<void> {
  await ensureDataDir()
  const filePath = path.join(DB_PATH, `${filename}.json`)
  await fs.writeFile(filePath, JSON.stringify(data, null, 2))
}

export async function findOne<T extends { id: string }>(filename: string, id: string): Promise<T | null> {
  const data = await readDB<T>(filename)
  return data.find((item) => item.id === id) || null
}

export async function findByEmail<T extends { email: string }>(filename: string, email: string): Promise<T | null> {
  const data = await readDB<T>(filename)
  return data.find((item) => item.email.toLowerCase() === email.toLowerCase()) || null
}

export async function create<T extends { id: string }>(filename: string, item: T): Promise<T> {
  const data = await readDB<T>(filename)
  data.push(item)
  await writeDB(filename, data)
  return item
}

export async function update<T extends { id: string }>(
  filename: string,
  id: string,
  updates: Partial<T>,
): Promise<T | null> {
  const data = await readDB<T>(filename)
  const index = data.findIndex((item) => item.id === id)

  if (index === -1) return null

  data[index] = { ...data[index], ...updates }
  await writeDB(filename, data)
  return data[index]
}

export async function deleteItem<T extends { id: string }>(filename: string, id: string): Promise<boolean> {
  const data = await readDB<T>(filename)
  const filteredData = data.filter((item) => item.id !== id)

  if (filteredData.length === data.length) return false

  await writeDB(filename, filteredData)
  return true
}
