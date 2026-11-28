import { useState, useEffect } from 'react'
import FileCard from './FileCard'
import UploadModal from './UploadModal'
import { getFiles, deleteFile, starFile, trashFile, getFileUrl } from '../../services/fileService'
import { useToast } from '../../context/ToastContext'

function FileBrowser() {
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('grid')
  const [search, setSearch] = useState('')
  const [showUpload, setShowUpload] = useState(false)
  const toast = useToast()

  // Load files from backend on mount
  useEffect(() => {
    loadFiles()
  }, [])

  function loadFiles() {
    setLoading(true)
    getFiles()
      .then(data => setFiles(data))
      .catch(() => toast.error('Failed to load files'))
      .finally(() => setLoading(false))
  }

  // Permanent delete (use this later for "Delete forever" in the Trash tab)
  function handleDelete(id) {
    deleteFile(id)
      .then(() => {
        setFiles(prev => prev.filter(f => f.id !== id))
        toast.success('File deleted')
      })
      .catch(() => toast.error('Failed to delete file'))
  }

  function handleStar(id) {
    starFile(id)
      .then(updated => {
        setFiles(prev => prev.map(f => f.id === id ? updated : f))
        toast.success('Updated')
      })
      .catch(() => toast.error('Failed to update file'))
  }

  function handleTrash(id) {
    trashFile(id)
      .then(() => {
        setFiles(prev => prev.filter(f => f.id !== id))
        toast.success('Moved to trash')
      })
      .catch(() => toast.error('Failed to trash file'))
  }

  async function handleView(file) {
    // Open the tab immediately so the browser's popup blocker doesn't stop it
    const tab = window.open('', '_blank')
    if (!tab) {
      toast.error('Allow pop-ups to view files')
      return
    }
    try {
      const url = await getFileUrl(file.id, 'view')
      tab.opener = null
      tab.location.href = url
    } catch {
      tab.close()
      toast.error('Failed to open file')
    }
  }

  async function handleDownload(file) {
    try {
      const url = await getFileUrl(file.id, 'download')
      const a = document.createElement('a')
      a.href = url
      a.download = file.name
      document.body.appendChild(a)
      a.click()
      a.remove()
    } catch {
      toast.error('Failed to download file')
    }
  }

  function handleUploadComplete() {
    setShowUpload(false)
    loadFiles()
    toast.success('File uploaded successfully!')
  }

  const filteredFiles = files.filter(file =>
    file.name.toLowerCase().includes(search.toLowerCase())
  )

  function getFileType(mimeType) {
    if (!mimeType) return 'default'
    if (mimeType.startsWith('image/')) return 'image'
    if (mimeType === 'application/pdf') return 'pdf'
    if (mimeType.includes('word')) return 'doc'
    if (mimeType.startsWith('text/')) return 'text'
    return 'default'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400 text-sm">Loading files...</div>
      </div>
    )
  }

  return (
    <div>
      {/* Toolbar */}
      <div className="flex items-center justify-between mb-6 gap-4">
        <input
          type="text"
          placeholder="Search files..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 max-w-sm border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <div className="flex items-center gap-3">
          <div className="flex border border-gray-200 rounded-lg overflow-hidden">
            <button
              onClick={() => setView('grid')}
              className={`px-3 py-2 text-sm transition ${
                view === 'grid'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-500 hover:bg-gray-50'
              }`}
            >
              ⊞ Grid
            </button>
            <button
              onClick={() => setView('list')}
              className={`px-3 py-2 text-sm transition ${
                view === 'list'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-500 hover:bg-gray-50'
              }`}
            >
              ☰ List
            </button>
          </div>
          <button
            onClick={() => setShowUpload(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
          >
            ⬆ Upload
          </button>
        </div>
      </div>

      {/* Result count */}
      <p className="text-sm text-gray-500 mb-4">
        {filteredFiles.length} {filteredFiles.length === 1 ? 'file' : 'files'}
        {search && ` matching "${search}"`}
      </p>

      {/* Empty state */}
      {filteredFiles.length === 0 && !loading && (
        <div className="text-center py-20 text-gray-400">
          <div className="text-5xl mb-3">
            {search ? '🔍' : '📂'}
          </div>
          <p className="font-medium">
            {search ? 'No files found' : 'No files yet'}
          </p>
          <p className="text-sm mt-1">
            {search ? 'Try a different search term' : 'Upload your first file to get started'}
          </p>
          {!search && (
            <button
              onClick={() => setShowUpload(true)}
              className="mt-4 bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
            >
              ⬆ Upload file
            </button>
          )}
        </div>
      )}

      {/* Grid view */}
      {view === 'grid' && filteredFiles.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredFiles.map(file => (
            <FileCard
              key={file.id}
              file={{ ...file, type: getFileType(file.mime_type) }}
              onView={() => handleView(file)}
              onDownload={() => handleDownload(file)}
              onStar={() => handleStar(file.id)}
              onTrash={() => handleTrash(file.id)}
            />
          ))}
        </div>
      )}

      {/* List view */}
      {view === 'list' && filteredFiles.length > 0 && (
        <div className="flex flex-col gap-2">
          {filteredFiles.map(file => (
            <div key={file.id} className="flex items-center gap-4 bg-white border border-gray-200 rounded-xl px-4 py-3 hover:shadow-sm transition cursor-pointer">
              <span className="text-xl">
                {{ pdf: '📄', image: '🖼️', text: '📃', doc: '📝' }[getFileType(file.mime_type)] || '📎'}
              </span>
              <span className="flex-1 text-sm font-medium text-gray-800 truncate">{file.name}</span>
              <span className="text-xs text-gray-400 shrink-0">
                {file.size < 1024 * 1024
                  ? (file.size / 1024).toFixed(1) + ' KB'
                  : (file.size / 1024 / 1024).toFixed(1) + ' MB'}
              </span>
              <button
                onClick={() => handleTrash(file.id)}
                className="text-xs text-red-400 hover:text-red-600"
                aria-label="Move to trash"
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
      )}

      <UploadModal
        isOpen={showUpload}
        onClose={() => setShowUpload(false)}
        onUploadComplete={handleUploadComplete}
      />
    </div>
  )
}

export default FileBrowser