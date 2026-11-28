import { useState, useEffect, useRef } from 'react'

function MenuItem({ onClick, danger, children }) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={`w-full text-left px-3 py-2 text-sm flex items-center gap-2 hover:bg-gray-50 ${
        danger ? 'text-red-600' : 'text-gray-700'
      }`}
    >
      {children}
    </button>
  )
}

function FileCard({ file, onView, onDownload, onStar, onTrash }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  const icons = {
    pdf:    { icon: '📄', bg: 'bg-red-50',    text: 'text-red-600' },
    image:  { icon: '🖼️', bg: 'bg-purple-50', text: 'text-purple-600' },
    doc:    { icon: '📝', bg: 'bg-blue-50',   text: 'text-blue-600' },
    text:   { icon: '📃', bg: 'bg-green-50',  text: 'text-green-600' },
    folder: { icon: '📁', bg: 'bg-yellow-50', text: 'text-yellow-600' },
    default:{ icon: '📎', bg: 'bg-gray-50',   text: 'text-gray-600' },
  }

  const style = icons[file.type] || icons.default

  function formatSize(bytes) {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / 1024 / 1024).toFixed(1) + ' MB'
  }

  // Close the menu on outside click or Escape
  useEffect(() => {
    if (!menuOpen) return

    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false)
    }
    function handleEscape(e) {
      if (e.key === 'Escape') setMenuOpen(false)
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [menuOpen])

  // Wraps an action: stops the click from reaching the card, closes the menu, runs the action
  function run(action) {
    return (e) => {
      e.stopPropagation()
      setMenuOpen(false)
      action?.()
    }
  }

  // Assumes the backend returns a boolean `starred` column; rename if yours differs
  const isStarred = Boolean(file.is_starred)

  return (
    <div
      onClick={onView}
      className="relative bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition cursor-pointer"
    >
      {/* Actions menu */}
      <div ref={menuRef} className="absolute top-2 right-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            setMenuOpen((open) => !open)
          }}
          aria-label="File actions"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 text-lg leading-none"
        >
          ⋮
        </button>

        {menuOpen && (
          <div
            role="menu"
            className="absolute right-0 mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-20"
          >
            <MenuItem onClick={run(onView)}>👁️ View</MenuItem>
            <MenuItem onClick={run(onDownload)}>⬇️ Download</MenuItem>
            <MenuItem onClick={run(onStar)}>
              {isStarred ? '☆ Remove star' : '⭐ Add star'}
            </MenuItem>
            <div className="my-1 border-t border-gray-100" />
            <MenuItem onClick={run(onTrash)} danger>🗑️ Move to trash</MenuItem>
          </div>
        )}
      </div>

      {/* Icon */}
      <div className={`w-12 h-12 rounded-lg ${style.bg} flex items-center justify-center text-2xl mb-3`}>
        {style.icon}
      </div>

      {/* File name */}
      <p className="text-sm font-medium text-gray-800 truncate mb-1">
        {isStarred && <span className="mr-1">⭐</span>}
        {file.name}
      </p>

      {/* File size */}
      <p className="text-xs text-gray-400">
        {formatSize(file.size)}
      </p>
    </div>
  )
}

export default FileCard




// function FileCard({ file }) {
//   const icons = {
//     pdf:    { icon: '📄', bg: 'bg-red-50',    text: 'text-red-600' },
//     image:  { icon: '🖼️', bg: 'bg-purple-50', text: 'text-purple-600' },
//     doc:    { icon: '📝', bg: 'bg-blue-50',   text: 'text-blue-600' },
//     text:   { icon: '📃', bg: 'bg-green-50',  text: 'text-green-600' },
//     folder: { icon: '📁', bg: 'bg-yellow-50', text: 'text-yellow-600' },
//     default:{ icon: '📎', bg: 'bg-gray-50',   text: 'text-gray-600' },
//   }

//   const style = icons[file.type] || icons.default

//   function formatSize(bytes) {
//     if (bytes < 1024) return bytes + ' B'
//     if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
//     return (bytes / 1024 / 1024).toFixed(1) + ' MB'
//   }

//   return (
//     <div className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition cursor-pointer">
//       {/* Icon */}
//       <div className={`w-12 h-12 rounded-lg ${style.bg} flex items-center justify-center text-2xl mb-3`}>
//         {style.icon}
//       </div>

//       {/* File name */}
//       <p className="text-sm font-medium text-gray-800 truncate mb-1">
//         {file.name}
//       </p>

//       {/* File size */}
//       <p className="text-xs text-gray-400">
//         {formatSize(file.size)}
//       </p>
//     </div>
//   )
// }

// export default FileCard