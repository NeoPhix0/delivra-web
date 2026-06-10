import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaArrowLeft, FaClock, FaTag, FaUser, FaCalendarAlt, FaChevronRight, FaSpinner } from 'react-icons/fa';
import { useLanguage } from '../../context/LanguageContext';
import './Blog.css';

const renderBody = (text) =>
  text.split('\n\n').map((para, i) => {
    if (para.startsWith('## ')) {
      return <h3 key={i} className="bl-article-h3">{para.replace('## ', '')}</h3>;
    }
    if (para.trim().startsWith('- ') || /^\d+\./.test(para.trim())) {
      return (
        <ul key={i} className="bl-article-list">
          {para.split('\n').filter(Boolean).map((line, j) => (
            <li key={j}>{line.replace(/^[-\d.]\s*/, '')}</li>
          ))}
        </ul>
      );
    }
    const parsed = para.split(/(\*\*[^*]+\*\*)/).map((part, j) =>
      part.startsWith('**') ? <strong key={j}>{part.slice(2, -2)}</strong> : part
    );
    return <p key={i} className="bl-article-p">{parsed}</p>;
  });

const formatDate = (iso, lang) => {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString(lang === 'FR' ? 'fr-FR' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' });
};

const ArticleDetail = ({ article, onBack, t, lang }) => (
  <motion.div
    className="bl-detail"
    initial={{ opacity: 0, x: 30 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -30 }}
    transition={{ duration: 0.3 }}
  >
    <button className="bl-back-btn" onClick={onBack}>
      <FaArrowLeft size={14} /> {t('blog_back')}
    </button>
    <div className="bl-detail-cover" style={{ backgroundImage: `url(${article.image_url})` }}>
      <div className="bl-detail-cover-overlay" />
      <span className="bl-category-badge" style={{ background: article.category_color }}>{article.category}</span>
    </div>
    <div className="bl-detail-body">
      <h1 className="bl-detail-title">{article.title}</h1>
      <div className="bl-detail-meta">
        <span><FaUser size={12} /> {article.author}</span>
        <span><FaCalendarAlt size={12} /> {formatDate(article.created_at, lang)}</span>
        <span><FaClock size={12} /> {article.read_time_minutes} {t('blog_min_read')}</span>
      </div>
      <div className="bl-detail-content">{renderBody(article.body)}</div>
    </div>
  </motion.div>
);

const Blog = () => {
  const { t, language } = useLanguage();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState(0);
  const [selectedArticle, setSelectedArticle] = useState(null);

  const categories = t('blog_categories');

  useEffect(() => {
    const fetchPosts = async () => {
      // TODO: Remplacer par nouvelle implémentation avec nouvelle API backend
      console.warn('[TODO] Blog.fetchPosts - À reconnecter avec nouvelle API backend');
      try {
        setLoading(true);
        // Mock implementation - retourne un tableau vide
        setPosts([]);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const EN_CATEGORIES = ['All', 'Launch', 'Features', 'Drivers', 'Tips', 'Security'];
  const activeCategoryEN = EN_CATEGORIES[activeCategory];

  const featured = posts.find((p) => p.featured);
  const filtered = posts.filter(
    (p) => !p.featured && (activeCategory === 0 || p.category === activeCategoryEN)
  );
  const showFeatured = featured && (activeCategory === 0 || activeCategoryEN === featured.category);

  return (
    <div className="bl-page">
      <AnimatePresence mode="wait">
        {selectedArticle ? (
          <ArticleDetail key="detail" article={selectedArticle} onBack={() => setSelectedArticle(null)} t={t} lang={language} />
        ) : (
          <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <div className="bl-hero">
              <motion.div className="bl-hero-inner" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                <span className="bl-hero-eyebrow">{t('blog_eyebrow')}</span>
                <h1 className="bl-hero-title">{t('blog_title')}</h1>
                <p className="bl-hero-sub">{t('blog_sub')}</p>
              </motion.div>
            </div>

            <div className="bl-body">
              <div className="bl-filters">
                {categories.map((cat, i) => (
                  <button key={cat} className={`bl-filter-btn${activeCategory === i ? ' active' : ''}`} onClick={() => setActiveCategory(i)}>
                    {cat}
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="bl-loading">
                  <FaSpinner className="bl-spinner" size={28} color="#FF6B35" />
                  <p>{t('blog_loading')}</p>
                </div>
              ) : (
                <>
                  {showFeatured && (
                    <motion.div className="bl-featured" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} onClick={() => setSelectedArticle(featured)}>
                      <div className="bl-featured-img" style={{ backgroundImage: `url(${featured.image_url})` }}>
                        <div className="bl-featured-img-overlay" />
                        <span className="bl-category-badge bl-category-badge--lg" style={{ background: featured.category_color }}>
                          ⭐ Featured · {featured.category}
                        </span>
                      </div>
                      <div className="bl-featured-content">
                        <h2 className="bl-featured-title">{featured.title}</h2>
                        <p className="bl-featured-excerpt">{featured.excerpt}</p>
                        <div className="bl-featured-meta">
                          <span><FaUser size={12} /> {featured.author}</span>
                          <span><FaCalendarAlt size={12} /> {formatDate(featured.created_at, language)}</span>
                          <span><FaClock size={12} /> {featured.read_time_minutes} min</span>
                        </div>
                        <button className="bl-read-btn">{t('blog_read_btn')} <FaChevronRight size={12} /></button>
                      </div>
                    </motion.div>
                  )}

                  {filtered.length > 0 && (
                    <div className="bl-grid">
                      {filtered.map((article, i) => (
                        <motion.div key={article.id} className="bl-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: i * 0.07 }} onClick={() => setSelectedArticle(article)}>
                          <div className="bl-card-img" style={{ backgroundImage: `url(${article.image_url})` }}>
                            <span className="bl-category-badge" style={{ background: article.category_color }}>{article.category}</span>
                          </div>
                          <div className="bl-card-body">
                            <h3 className="bl-card-title">{article.title}</h3>
                            <p className="bl-card-excerpt">{article.excerpt}</p>
                            <div className="bl-card-meta">
                              <span><FaCalendarAlt size={11} /> {formatDate(article.created_at, language)}</span>
                              <span><FaClock size={11} /> {article.read_time_minutes} min</span>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}

                  {filtered.length === 0 && !showFeatured && (
                    <div className="bl-empty">
                      <FaTag size={32} color="#D1D5DB" />
                      <p>{t('blog_empty')}</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Blog;
