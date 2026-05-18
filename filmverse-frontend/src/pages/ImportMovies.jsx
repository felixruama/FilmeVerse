import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import './ImportMovies.css'

export default function ImportMovies() {
  const { isStaff } = useAuth()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [imported, setImported] = useState(new Set())
  const [message, setMessage] = useState('')

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!query.trim()) return
    setSearching(true)
    setMessage('')
    try {
      const res = await api.post('/catalog/omdb/search/', { title: query })
      setResults(res.data)
      if (res.data.length === 0) {
        setMessage('No results found on OMDb')
      }
    } catch (err) {
      setMessage(err.response?.data?.error || 'Search failed')
      setResults([])
    }
    setSearching(false)
  }

  const handleImport = async (imdbId, title) => {
    try {
      await api.post('/catalog/omdb/import/', { imdb_id: imdbId })
      setImported(prev => new Set(prev).add(imdbId))
      setMessage(`"${title}" imported successfully!`)
    } catch (err) {
      setMessage(err.response?.data?.error || 'Import failed')
    }
  }

  if (!isStaff) {
    return (
      <div className="import-movies-page">
        <p className="text-muted text-center py-5">Staff access only.</p>
      </div>
    )
  }

  return (
    <div className="import-movies-page">
      <h2 className="import-title">Import Movies (OMDb)</h2>

      <form onSubmit={handleSearch} className="import-form">
        <div className="input-group">
          <input
            type="text"
            className="form-control event-form-input"
            placeholder="Search by title..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="btn btn-warning" type="submit" disabled={searching}>
            {searching ? 'Searching...' : 'Search OMDb'}
          </button>
        </div>
      </form>

      {message && (
        <div className={`alert ${message.includes('failed') || message.includes('No results') ? 'alert-danger' : 'alert-success'} py-2 mt-3`}>
          {message}
        </div>
      )}

      <div className="import-results mt-3">
        {results.map(item => (
          <div key={item.imdbID} className="import-card">
            <div className="import-poster">
              {item.Poster && item.Poster !== 'N/A' ? (
                <img src={item.Poster} alt={item.Title} />
              ) : (
                <div className="poster-placeholder-sm">🎬</div>
              )}
            </div>
            <div className="import-info">
              <h6 className="import-movie-title">{item.Title}</h6>
              <span className="import-year">{item.Year}</span>
              <span className="import-type">{item.Type}</span>
            </div>
            <button
              className={`btn btn-sm ${imported.has(item.imdbID) ? 'btn-success' : 'btn-outline-warning'}`}
              onClick={() => handleImport(item.imdbID, item.Title)}
              disabled={imported.has(item.imdbID)}
            >
              {imported.has(item.imdbID) ? '✓ Imported' : 'Import'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
