import { PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3'
import { v4 as uuidv4 } from 'uuid'
import pool from '../config/db.js'
import s3 from '../config/s3.js'
import dotenv from 'dotenv'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

dotenv.config()

// POST /api/files/upload
export async function uploadFile(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' })
    }

    const file = req.file
    const fileId = uuidv4()
    const s3Key = `uploads/${req.userId}/${fileId}-${file.originalname}`

    // Upload to S3
    await s3.send(new PutObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: s3Key,
      Body: file.buffer,
      ContentType: file.mimetype,
    }))

    // Save metadata to PostgreSQL
    const result = await pool.query(
      `INSERT INTO files (name, size, mime_type, s3_key, folder_id, owner_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        file.originalname,
        file.size,
        file.mimetype,
        s3Key,
        req.body.folderId || null,
        req.userId,
      ]
    )

    res.status(201).json({ file: result.rows[0] })

  } catch (err) {
    console.error('Upload error:', err.message)
    res.status(500).json({ error: 'Upload failed' })
  }
}

// GET /api/files
export async function getFiles(req, res) {
  try {
    const folderId = req.query.folderId || null

    const result = await pool.query(
      `SELECT * FROM files 
       WHERE owner_id = $1 
       AND is_trashed = FALSE
       AND folder_id IS NOT DISTINCT FROM $2
       ORDER BY created_at DESC`,
      [req.userId, folderId]
    )

    res.json({ files: result.rows })

  } catch (err) {
    console.error('Get files error:', err.message)
    res.status(500).json({ error: 'Failed to get files' })
  }
}

// DELETE /api/files/:id
export async function deleteFile(req, res) {
  try {
    const { id } = req.params

    // Get file from database
    const result = await pool.query(
      'SELECT * FROM files WHERE id = $1 AND owner_id = $2',
      [id, req.userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'File not found' })
    }

    const file = result.rows[0]

    // Delete from S3
    await s3.send(new DeleteObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: file.s3_key,
    }))

    // Delete from database
    await pool.query('DELETE FROM files WHERE id = $1', [id])

    res.json({ message: 'File deleted successfully' })

  } catch (err) {
    console.error('Delete error:', err.message)
    res.status(500).json({ error: 'Delete failed' })
  }
}

// PATCH /api/files/:id/star
export async function starFile(req, res) {
  try {
    const { id } = req.params

    const result = await pool.query(
      `UPDATE files SET is_starred = NOT is_starred 
       WHERE id = $1 AND owner_id = $2
       RETURNING *`,
      [id, req.userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'File not found' })
    }

    res.json({ file: result.rows[0] })

  } catch (err) {
    console.error('Star error:', err.message)
    res.status(500).json({ error: 'Failed to star file' })
  }
}

// PATCH /api/files/:id/trash
export async function trashFile(req, res) {
  try {
    const { id } = req.params

    const result = await pool.query(
      `UPDATE files SET is_trashed = NOT is_trashed
       WHERE id = $1 AND owner_id = $2
       RETURNING *`,
      [id, req.userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'File not found' })
    }

    res.json({ file: result.rows[0] })

  } catch (err) {
    console.error('Trash error:', err.message)
    res.status(500).json({ error: 'Failed to trash file' })
  }
}


// GET /api/files/:id/view and /api/files/:id/download
async function sendSignedUrl(req, res, disposition) {
  try {
    const result = await pool.query(
      'SELECT name, mime_type, s3_key FROM files WHERE id = $1 AND owner_id = $2',
      [req.params.id, req.userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'File not found' })
    }

    const file = result.rows[0]

    const command = new GetObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: file.s3_key,
      ResponseContentType: file.mime_type,
      ResponseContentDisposition: `${disposition}; filename*=UTF-8''${encodeURIComponent(file.name)}`,
    })

    const url = await getSignedUrl(s3, command, { expiresIn: 300 }) // valid for 5 minutes
    res.json({ url })

  } catch (err) {
    console.error('Signed URL error:', err.message)
    res.status(500).json({ error: 'Could not generate file link' })
  }
}

export const viewFile = (req, res) => sendSignedUrl(req, res, 'inline')
export const downloadFile = (req, res) => sendSignedUrl(req, res, 'attachment')
