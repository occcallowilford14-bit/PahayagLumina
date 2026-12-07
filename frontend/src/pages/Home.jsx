
import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  const categories = [
    "News",
    "Editorial",
    "Feature",
    "Sports",
    "Literary",
  ];

  const articles = [
    {
      category: "News",
      title: "Campus News and Announcements",
      description:
        "Stay updated with the latest activities and announcements in our campus.",
    },
    {
      category: "Feature",
      title: "Stories That Inspire Students",
      description:
        "Discover meaningful stories and achievements from our student community.",
    },
    {
      category: "Sports",
      title: "Campus Sports Highlights",
      description:
        "Explore sports events and achievements of our student athletes.",
    },
  ];

  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">
            THE OFFICIAL CAMPUS PUBLICATION
          </span>

          <h1>
            Every Story Deserves
            <span> To Be Heard.</span>
          </h1>

          <p>
            Welcome to PahayagLumina, a campus paper workflow
            platform connecting student writers and editors through
            organized article submission, review, and publication.
          </p>

          <div className="hero-buttons">
            <Link to="/articles" className="hero-primary">
              Explore Articles
            </Link>

            <Link to="/register" className="hero-secondary">
              Join Our Publication
            </Link>
          </div>
        </div>

        <div className="hero-decoration">
          <div className="hero-letter">P</div>
          <p>NEWS • STORIES • STUDENT VOICES</p>
        </div>
      </section>

      <section className="category-section container">
        <div className="section-heading">
          <span>EXPLORE OUR PUBLICATION</span>
          <h2 className="section-title">Our Sections</h2>
          <p>Discover different stories from our campus community.</p>
        </div>

        <div className="category-grid">
          {categories.map((category, index) => (
            <Link
              to="/articles"
              className="category-card"
              key={category}
            >
              <span className="category-number">0{index + 1}</span>
              <h3>{category}</h3>
              <span className="category-arrow">→</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="featured-section">
        <div className="container">
          <div className="section-heading">
            <span>FROM OUR CAMPUS</span>
            <h2 className="section-title">Featured Sections</h2>
            <p>Explore different types of campus stories.</p>
          </div>

          <div className="article-preview-grid">
            {articles.map((article) => (
              <article className="article-preview" key={article.category}>
                <div className="article-image">
                  <span>{article.category}</span>
                </div>

                <div className="article-preview-content">
                  <small>{article.category}</small>
                  <h3>{article.title}</h3>
                  <p>{article.description}</p>
                  <Link to="/articles">Read Articles →</Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="about-section container">
        <div>
          <span>ABOUT THE PLATFORM</span>
          <h2 className="section-title">
            A Better Way to Manage Campus Stories
          </h2>
        </div>

        <div>
          <p>
            PahayagLumina helps student writers submit their articles
            and allows editors to review, provide feedback, approve,
            and publish content through one organized platform.
          </p>

          <Link to="/register" className="about-button">
            Get Started →
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Home;
