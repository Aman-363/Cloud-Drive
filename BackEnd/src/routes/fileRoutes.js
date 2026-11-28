import express from 'express'
import multer from 'multer'
import { protect } from '../middleware/authMiddleware.js'
import {
  uploadFile,
  getFiles,
  deleteFile,
  starFile,
  trashFile,
   viewFile,
  downloadFile,
} from '../controllers/fileController.js'

const router = express.Router()
const upload = multer({ storage: multer.memoryStorage() })

router.get('/',          protect, getFiles)
router.post('/upload',   protect, upload.single('file'), uploadFile)
router.delete('/:id',    protect, deleteFile)
router.patch('/:id/star',  protect, starFile)
router.patch('/:id/trash', protect, trashFile)
router.get('/:id/view',     protect, viewFile)
router.get('/:id/download', protect, downloadFile)
export default router