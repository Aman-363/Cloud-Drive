import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './routes/authRoutes.js'
import fileRoutes from './routes/fileRoutes.js'
dotenv.config()

import './config/db.js'

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}))
app.use(express.json())
app.use('/api/auth', authRoutes)
app.use('/api/files', fileRoutes)
// Health check route
app.get('/', (req, res) => {
  res.json({ message: 'CloudDrive API is running ✅' })
})

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})