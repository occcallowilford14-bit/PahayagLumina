
import { Link } from 'react-router-dom'
import './Home.css'

const featuredArticles = [
  {
    category: 'CAMPUS NEWS',
    title: 'The Voice of Our Campus',
    description:
      'Discover stories, activities, and meaningful updates from our campus community.',
    image:
      'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=900',
  },
  {
    category: 'STUDENT LIFE',
    title: 'Life Beyond the Classroom',
    description:
      'Explore the experiences, achievements, and talents of our students.',
    image:
      'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=900',
  },
  {
    category: 'EDUCATION',
    title: 'Learning Through Every Story',
    description:
      'Read ideas and perspectives that inspire our academic community.',
    image:
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=900',
  },
]

export default function Home() {
  return (
    <main className="home-page">

      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">
            THE VOICE OF OUR CAMPUS
          </span>

          <h1>
            Every Story
            <br />
            Deserves To Be <span>Heard.</span>
          </h1>

          <p>
            A space where student voices, campus stories,
            and meaningful ideas come together.
          </p>

          <div className="hero-buttons">
            <Link to="/articles" className="btn-primary">
              Explore Articles →
            </Link>

            <Link to="/register" className="btn-outline">
              Become a Writer
            </Link>
          </div>

          <div className="hero-note">
            <span>✦</span> Stories that inform. Voices that inspire.
          </div>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200"
            alt="Students on a university campus"
          />

          <div className="image-caption">
            <span>CAMPUS PUBLICATION</span>
            <strong>Sharing stories that matter.</strong>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="intro-section">
        <div>
          <span className="section-label">WELCOME TO PAHAYAGLUMINA</span>
          <h2>Where Campus Stories Come Alive.</h2>
        </div>

        <p>
          PahayagLumina is a campus paper workflow platform
          designed to organize student article submissions,
          editorial reviews, and publication.
        </p>
      </section>

      {/* FEATURED ARTICLES */}
      <section className="articles-section">
        <div className="section-heading">
          <div>
            <span className="section-label">DISCOVER OUR STORIES</span>
            <h2>Latest Campus Articles</h2>
            <p>Read stories and perspectives from our campus writers.</p>
          </div>

          <Link to="/articles" className="view-all">
            View All Articles →
          </Link>
        </div>

        <div className="article-grid">
          {featuredArticles.map((article, index) => (
            <article className="article-card" key={index}>
              <img src={article.image} alt={article.title} />

              <div className="article-content">
                <span className="article-category">
                  {article.category}
                </span>

                <h3>{article.title}</h3>

                <p>{article.description}</p>

                <Link to="/articles" className="read-more">
                  Read More →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="about-section">
        <div className="about-icon">✦</div>

        <div>
          <span className="section-label">OUR PURPOSE</span>
          <h2>Giving Every Student a Voice.</h2>

          <p>
            From article submission to editorial approval,
            PahayagLumina helps writers and editors work
            together in one organized digital platform.
          </p>
        </div>

        <Link to="/register" className="about-button">
          Join Our Community →
        </Link>
      </section>

    </main>
  )
}
