import { create, readDB } from "./db"
import { hashPassword, type User } from "./auth"

export async function createSampleData() {
  // Check if data already exists
  const existingUsers = await readDB<User>("users")
  if (existingUsers.length > 0) {
    return // Data already exists
  }

  // Create sample users
  const sampleUsers: User[] = [
    {
      id: "user_1",
      name: "John Doe",
      email: "john@example.com",
      username: "johndoe",
      password: await hashPassword("password123"),
      title: "Full Stack Developer",
      company: "Tech Corp",
      location: "San Francisco, CA",
      bio: "Passionate full-stack developer with 5+ years of experience in React, Node.js, and cloud technologies.",
      skills: ["React", "Node.js", "TypeScript", "AWS", "Docker"],
      github: "johndoe",
      linkedin: "johndoe",
      avatar_url: "/placeholder.svg?height=100&width=100&text=JD",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: "user_2",
      name: "Sarah Wilson",
      email: "sarah@example.com",
      username: "sarahw",
      password: await hashPassword("password123"),
      title: "Frontend Developer",
      company: "Design Studio",
      location: "New York, NY",
      bio: "Creative frontend developer specializing in modern web technologies and user experience design.",
      skills: ["React", "Vue.js", "CSS", "Figma", "JavaScript"],
      github: "sarahwilson",
      linkedin: "sarahwilson",
      avatar_url: "/placeholder.svg?height=100&width=100&text=SW",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: "user_3",
      name: "Mike Chen",
      email: "mike@example.com",
      username: "mikechen",
      password: await hashPassword("password123"),
      title: "Backend Engineer",
      company: "Data Systems Inc",
      location: "Seattle, WA",
      bio: "Backend engineer focused on scalable systems, microservices, and database optimization.",
      skills: ["Python", "Django", "PostgreSQL", "Redis", "Kubernetes"],
      github: "mikechen",
      linkedin: "mikechen",
      avatar_url: "/placeholder.svg?height=100&width=100&text=MC",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ]

  // Save users
  for (const user of sampleUsers) {
    await create("users", user)
  }

  // Create sample posts
  const samplePosts = [
    {
      id: "post_1",
      content: "Just deployed my latest React app with Next.js 14! The new app router is amazing. 🚀",
      type: "text",
      user_id: "user_1",
      created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
      updated_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      likes_count: 0,
      comments_count: 0,
      shares_count: 0,
    },
    {
      id: "post_2",
      content: "Working on a new design system for our company. Here's a sneak peek of the component library!",
      type: "text",
      user_id: "user_2",
      created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
      updated_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      likes_count: 0,
      comments_count: 0,
      shares_count: 0,
    },
    {
      id: "post_3",
      content: `// Here's a useful Python function for database connection pooling
import psycopg2.pool

def create_connection_pool():
    return psycopg2.pool.SimpleConnectionPool(
        1, 20,
        host="localhost",
        database="mydb",
        user="user",
        password="password"
    )`,
      type: "code",
      user_id: "user_3",
      created_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
      updated_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      likes_count: 0,
      comments_count: 0,
      shares_count: 0,
    },
  ]

  // Save posts
  for (const post of samplePosts) {
    await create("posts", post)
  }

  // Create sample meetings
  const sampleMeetings = [
    {
      id: "meeting_1",
      title: "React Best Practices Discussion",
      description: "Let's discuss the latest React patterns and best practices for 2024",
      date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
      time: "14:00",
      duration: 60,
      type: "video",
      status: "upcoming",
      organizer_id: "user_1",
      participants: ["user_2", "user_3"],
      meeting_url: "https://meet.google.com/abc-defg-hij",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: "meeting_2",
      title: "Design System Workshop",
      description: "Workshop on building scalable design systems",
      date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days from now
      time: "10:00",
      duration: 120,
      type: "video",
      status: "upcoming",
      organizer_id: "user_2",
      participants: ["user_1"],
      meeting_url: "https://zoom.us/j/123456789",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ]

  // Save meetings
  for (const meeting of sampleMeetings) {
    await create("meetings", meeting)
  }

  console.log("Sample data created successfully!")
}
