import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import './Articles.css'

function Story({ article }) {
  const reader = useRef(null)
  const section = article.category || article.section_name || 'Campus news'
  const content = article.content || ''
  const excerpt = content.trim().replace(/\s+/g, ' ')
  const words = excerpt.match(/\S+/g)?.length || 0
  const byline = (
    <p className="story-byline">
      By {article.author || 'Campus staff'} · {Math.max(1, Math.ceil(words / 220))} min read
    </p>
  )

  return (
    <article className="published-card">
      <span className="published-category">{section}</span>
      <h3>{article.title}</h3>
      {byline}
      <p className="story-preview">{excerpt.length > 175 ? excerpt.slice(0, 175) + '…' : excerpt}</p>
      <button
        className="story-action"
        aria-label={'Read ' + article.title}
        onClick={() => {
          reader.current.showModal()
          reader.current.scrollTop = 0
        }}
      >
        Read full article →
      </button>
      <dialog ref={reader} className="story-reader" aria-label={article.title}>
        <form method="dialog">
          <span className="published-category">{section}</span>
          <button className="story-action">Close ×</button>
        </form>
        <h2>{article.title}</h2>
        {byline}
        <div className="story-body">{content}</div>
      </dialog>
    </article>
  )
}

export default function Articles() {
  const [articles, setArticles] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    async function loadArticles() {
      setLoading(true)
      setError('')
      try {
        const data = await api.get('articles.php')
        if (!Array.isArray(data.articles)) throw new Error()
        if (active) setArticles(data.articles.filter(article => article.status === 'Published'))
      } catch {
        if (active) setError('We couldn’t load the articles. Please try again.')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadArticles()
    return () => { active = false }
  }, [attempt])

  const sections = [...new Set(articles.map(a => a.category || a.section_name).filter(Boolean))]
  const query = search.trim().toLowerCase()
  const results = articles.filter(article =>
    (!category || (article.category || article.section_name) === category) &&
    (!query || [article.title, article.content, article.author].some(value =>
      value?.toLowerCase().includes(query)
    ))
  )

  function clearFilters() {
    setSearch('')
    setCategory('')
  }

  return (
    <main className="articles-page">
      <div className="articles-masthead">
        <strong>PahayagLumina</strong>
        <nav aria-label="Account">
          <Link to="/login">Log in</Link>
          <Link className="articles-register" to="/register">Register</Link>
        </nav>
      </div>
      <section className="articles-hero">
        <span>CAMPUS PUBLICATION</span>
        <h1>Stories That Matter.</h1>
        <p>News and perspectives from our campus writers.</p>
      </section>
      <section className="articles-container">
        <div className="articles-heading">
          <h2>Explore articles</h2>
          <span role="status" className="article-count">
            {loading ? 'Loading articles…' : !error && (
              results.length + ' of ' + articles.length + (articles.length === 1 ? ' article' : ' articles')
            )}
          </span>
        </div>
        {error && (
          <div role="alert">
            {error} <button className="story-action" onClick={() => setAttempt(n => n + 1)}>Retry</button>
          </div>
        )}
        {!loading && !error && (articles.length === 0 ? (
          <p className="empty-articles">No articles have been published yet.</p>
        ) : (
          <>
            <input
              className="article-search"
              type="search"
              aria-label="Search by title, author or article text"
              placeholder="Search by title, author or article text"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <div className="category-filters" role="group" aria-label="Sections">
              {['', ...sections].map(item => (
                <button key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>
                  {item || 'All sections'}
                </button>
              ))}
              {(search || category) && <button onClick={clearFilters}>Clear filters</button>}
            </div>
            {results.length ? (
              <div className="articles-grid">
                {results.map(article => <Story key={article.id} article={article} />)}
              </div>
            ) : <p className="empty-articles">No matches. Try another search or clear the filters.</p>}
          </>
        ))}
      </section>
    </main>
  )
}
