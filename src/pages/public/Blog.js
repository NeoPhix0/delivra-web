import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaArrowLeft, FaClock, FaTag, FaUser, FaCalendarAlt, FaChevronRight, FaSpinner } from 'react-icons/fa';
import { blogService } from '../../services/api';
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

const formatDate = (iso) => {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
};

const ArticleDetail = ({ article, onBack }) => (
  <motion.div
    className="bl-detail"
    initial={{ opacity: 0, x: 30 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -30 }}
    transition={{ duration: 0.3 }}
  >
    <button className="bl-back-btn" onClick={onBack}>
      <FaArrowLeft size={14} /> Back to Blog
    </button>
    <div className="bl-detail-cover" style={{ backgroundImage: `url(${article.image})` }}>
      <div className="bl-detail-cover-overlay" />
      <span className="bl-category-badge" style={{ background: '#FF6B35' }}>Article</span>
    </div>
    <div className="bl-detail-body">
      <h1 className="bl-detail-title">{article.title}</h1>
      <div className="bl-detail-meta">
        <span><FaCalendarAlt size={12} /> {formatDate(article.createdAt)}</span>
        <span><FaClock size={12} /> {Math.ceil((article.body || '').split(' ').length / 200)} min read</span>
      </div>
      <div className="bl-detail-content">{renderBody(article.body)}</div>
    </div>
  </motion.div>
);

const Blog = () => {
  const { t, language } = useLanguage();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState(null);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        const response = await blogService.getAllPosts();
        console.log('Blog posts RAW:', JSON.stringify(response, null, 2));
        const list = Array.isArray(response) ? response : (response.posts || []);
        setPosts(list);
      } catch (err) {
        console.error('Failed to load blog posts:', err);
        setPosts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const formatReadTime = (body) => Math.ceil((body || '').split(' ').length / 200);

  return (
    <div className="bl-page">
      <AnimatePresence mode="wait">
        {selectedArticle ? (
          <ArticleDetail key="detail" article={selectedArticle} onBack={() => setSelectedArticle(null)} />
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
              {loading ? (
                <div className="bl-loading">
                  <FaSpinner className="bl-spinner" size={28} color="#FF6B35" />
                  <p>{t('blog_loading')}</p>
                </div>
              ) : (
                <>
                  {posts.length > 0 && (
                    <div className="bl-grid">
                      {posts.map((article, i) => (
                        <motion.div key={article.id} className="bl-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: i * 0.07 }} onClick={() => setSelectedArticle(article)}>
                          {article.image ? (
                            <div className="bl-card-img" style={{ backgroundImage: `url(${article.image})` }}>
                              <span className="bl-category-badge" style={{ background: '#FF6B35' }}>Article</span>
                            </div>
                          ) : (
                            <div className="bl-card-img" style={{ background: '#F1F5F9' }}>
                              <FaTag size={24} color="#CBD5E1" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }} />
                            </div>
                          )}
                          <div className="bl-card-body">
                            <h3 className="bl-card-title">{article.title}</h3>
                            <p className="bl-card-excerpt">{article.body?.substring(0, 150)}...</p>
                            <div className="bl-card-meta">
                              <span><FaCalendarAlt size={11} /> {formatDate(article.createdAt)}</span>
                              <span><FaClock size={11} /> {formatReadTime(article.body)} min</span>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}

                  {posts.length === 0 && (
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