import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaStar, FaPaperPlane, FaQuoteLeft, FaTruck, FaCheckCircle, FaSpinner } from 'react-icons/fa';
import { useLanguage } from '../../context/LanguageContext';
import './Welcome.css';
import './Reviews.css';

const STARS = [1, 2, 3, 4, 5];
const avatarColors = ['#FF6B35', '#22C55E', '#3B82F6', '#8B5CF6', '#EC4899'];
const getColor = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  return avatarColors[Math.abs(hash) % avatarColors.length];
};

const formatDate = (iso) => {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
};

const StarRating = ({ value, readonly = false, size = 16 }) => (
  <div className="rv-stars">
    {STARS.map((s) => (
      <span key={s} className={`rv-star${s <= value ? ' rv-star--on' : ''}${readonly ? ' rv-star--readonly' : ''}`} style={{ fontSize: size }}>
        <FaStar />
      </span>
    ))}
  </div>
);

const ReviewCard = ({ review, index, lang }) => (
  <motion.div className="rv-card" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: index * 0.07 }}>
    <FaQuoteLeft className="rv-quote-icon" />
    <p className="rv-comment">{review.comment}</p>
    <StarRating value={review.rating} readonly />
    <div className="rv-author">
      <div className="rv-avatar" style={{ background: getColor(review.name) }}>
        {review.name.slice(0, 2).toUpperCase()}
      </div>
      <div>
        <div className="rv-author-name">{review.name}</div>
        <div className="rv-author-meta">
          <span className={`rv-role-badge rv-role-badge--${review.role.toLowerCase()}`}>{review.role}</span>
          <span className="rv-date">{formatDate(review.created_at, lang)}</span>
        </div>
      </div>
    </div>
  </motion.div>
);

const Reviews = () => {
  const { t, language } = useLanguage();
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState('0');
  const [total, setTotal] = useState(0);
  const [loadingReviews, setLoadingReviews] = useState(true);

  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [name, setName] = useState('');
  const [role, setRole] = useState('Client');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const fetchReviews = async () => {
    setLoadingReviews(true);
    // Static testimonials for the public landing page
    const staticReviews = [
      { id: 1, name: 'Ahmed B.', role: 'Client', rating: 5, comment: 'Delivra made sending packages so easy. The real-time tracking is a game changer. My delivery arrived in under an hour!', created_at: '2026-05-15T10:00:00Z' },
      { id: 2, name: 'Sarah K.', role: 'Driver', rating: 5, comment: 'Working with Delivra has been great. The platform is user-friendly and I get consistent delivery requests. The earnings are reliable.', created_at: '2026-05-10T14:30:00Z' },
      { id: 3, name: 'Mohamed L.', role: 'Client', rating: 4, comment: 'Very impressed with the speed and professionalism. The driver was courteous and my package arrived in perfect condition.', created_at: '2026-05-05T09:15:00Z' },
      { id: 4, name: 'Lila R.', role: 'Driver', rating: 5, comment: 'Best delivery platform I have worked with. The customer support is excellent and the pay is fair. Highly recommended for drivers.', created_at: '2026-04-28T16:45:00Z' },
      { id: 5, name: 'Karim H.', role: 'Client', rating: 5, comment: 'I run a small restaurant and Delivra has transformed our delivery operations. Easy to use, reliable, and our customers love the tracking feature.', created_at: '2026-04-20T11:00:00Z' },
      { id: 6, name: 'Amira S.', role: 'Client', rating: 4, comment: 'Great service overall. The app is intuitive and I can schedule deliveries in advance. Only wish there were more drivers in my area.', created_at: '2026-04-12T08:30:00Z' },
    ];
    const ratings = staticReviews.map(r => r.rating);
    const avg = (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1);
    setReviews(staticReviews);
    setAvgRating(avg);
    setTotal(staticReviews.length);
    setLoadingReviews(false);
  };

  useEffect(() => { fetchReviews(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating) { setError(t('reviews_error_rating')); return; }
    if (!name.trim()) { setError(t('reviews_error_name')); return; }
    if (comment.trim().length < 10) { setError(t('reviews_error_comment')); return; }

    setSubmitting(true);
    setError('');
    try {
      const newReview = {
        id: Date.now(),
        name: name.trim(),
        role,
        rating,
        comment: comment.trim(),
        created_at: new Date().toISOString(),
      };
      setReviews((prev) => [newReview, ...prev]);
      setTotal((tv) => tv + 1);
      setSubmitted(true);
    } catch (err) {
      setError(t('reviews_error_network'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setRating(0); setName(''); setRole('Client'); setComment('');
    setSubmitted(false); setError('');
  };

  const ratingLabels = t('reviews_ratings');

  return (
    <div className="rv-page">
      <section className="rv-hero">
        <motion.div className="rv-hero-inner" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div className="rv-hero-icon"><FaStar size={32} color="#FF6B35" /></div>
          <h1 className="rv-hero-title">{t('reviews_title')}</h1>
          <p className="rv-hero-sub">{t('reviews_sub')}</p>
          <div className="rv-hero-stats">
            <div className="rv-stat">
              <span className="rv-stat-value">{avgRating}</span>
              <span className="rv-stat-label">{t('reviews_avg_label')}</span>
            </div>
            <div className="rv-stat-sep" />
            <div className="rv-stat">
              <span className="rv-stat-value">{total}</span>
              <span className="rv-stat-label">{t('reviews_total_label')}</span>
            </div>
            <div className="rv-stat-sep" />
            <div className="rv-stat">
              <span className="rv-stat-value">98%</span>
              <span className="rv-stat-label">{t('reviews_satisfaction_label')}</span>
            </div>
          </div>
        </motion.div>
      </section>

      <div className="rv-body">
        <motion.section className="rv-form-section" initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
          <h2 className="rv-section-title">{t('reviews_form_title')}</h2>
          <AnimatePresence mode="wait">
            {submitted ? (
              <motion.div key="success" className="rv-success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <FaCheckCircle size={44} color="#22C55E" />
                <h3>{t('reviews_success_title')}</h3>
                <p>{t('reviews_success_text')}</p>
                <button type="button" className="rv-btn rv-btn--outline" onClick={handleReset}>{t('reviews_success_btn')}</button>
              </motion.div>
            ) : (
              <motion.form key="form" className="rv-form" onSubmit={handleSubmit} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="rv-field">
                  <label className="rv-label">{t('reviews_rating_label')}</label>
                  <div className="rv-stars" onMouseLeave={() => setHovered(0)}>
                    {STARS.map((s) => (
                      <button key={s} type="button" className={`rv-star${s <= (hovered || rating) ? ' rv-star--on' : ''}`} style={{ fontSize: 34 }}
                        onMouseEnter={() => setHovered(s)} onClick={() => setRating(s)}>
                        <FaStar />
                      </button>
                    ))}
                  </div>
                  {rating > 0 && (
                    <span className="rv-rating-label">{ratingLabels[rating]}</span>
                  )}
                </div>

                <div className="rv-field">
                  <label className="rv-label" htmlFor="rv-name">{t('reviews_name_label')}</label>
                  <input id="rv-name" type="text" className="rv-input" placeholder={t('reviews_name_placeholder')} value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
                </div>

                <div className="rv-field">
                  <label className="rv-label">{t('reviews_role_label')}</label>
                  <div className="rv-role-pills">
                    {['Client', 'Driver'].map((r) => (
                      <button key={r} type="button" className={`rv-role-pill${role === r ? ' rv-role-pill--active' : ''}`} onClick={() => setRole(r)}>
                        {r === 'Driver' ? <FaTruck size={13} /> : null}
                        {r === 'Driver' ? t('register_role_driver') : t('register_role_client')}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rv-field">
                  <label className="rv-label" htmlFor="rv-comment">{t('reviews_comment_label')}</label>
                  <textarea id="rv-comment" className="rv-textarea" placeholder={t('reviews_comment_placeholder')} value={comment} onChange={(e) => setComment(e.target.value)} rows={4} maxLength={500} />
                  <span className="rv-char-count">{comment.length}/500</span>
                </div>

                {error && <p className="rv-error">{error}</p>}

                <button type="submit" className="rv-btn rv-btn--primary" disabled={submitting}>
                  {submitting ? <FaSpinner style={{ animation: 'spin 1s linear infinite' }} /> : <FaPaperPlane size={14} />}
                  {submitting ? t('reviews_submitting') : t('reviews_submit')}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.section>

        <section className="rv-list-section">
          <h2 className="rv-section-title">{t('reviews_list_title')}</h2>
          {loadingReviews ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#FF6B35' }}>
              <FaSpinner size={28} style={{ animation: 'spin 1s linear infinite' }} />
            </div>
          ) : (
            <div className="rv-grid">
              {reviews.map((review, i) => <ReviewCard key={review.id} review={review} index={i} lang={language} />)}
            </div>
          )}
        </section>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default Reviews;
