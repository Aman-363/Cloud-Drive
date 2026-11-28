import api from './api'

export function getFiles(folderId = null) {
  return api.get('/files', {
    params: folderId ? { folderId } : {}
  }).then(res => res.data.files)
}

export function uploadFile(file, folderId = null) {
  const formData = new FormData()
  formData.append('file', file)
  if (folderId) formData.append('folderId', folderId)

  return api.post('/files/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (progressEvent) => {
      const percent = Math.round(
        (progressEvent.loaded * 100) / progressEvent.total
      )
      return percent
    }
  }).then(res => res.data.file)
}

export function deleteFile(id) {
  return api.delete(`/files/${id}`).then(res => res.data)
}

export function starFile(id) {
  return api.patch(`/files/${id}/star`).then(res => res.data.file)
}

export function trashFile(id) {
  return api.patch(`/files/${id}/trash`).then(res => res.data.file)
}
export async function getFileUrl(id, mode) {   // mode: 'view' | 'download'
  const res = await api.get(`/files/${id}/${mode}`)
  return res.data.url
}