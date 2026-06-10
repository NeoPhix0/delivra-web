import React from 'react';
import { Link } from 'react-router-dom';
import { 
  FaTruck, FaBox, FaUsers, FaMapMarkerAlt, FaShieldAlt, 
  FaClock, FaMoneyBillWave, FaStar, FaArrowRight, FaCheckCircle,
  FaFacebook, FaTwitter, FaInstagram, FaLinkedin
} from 'react-icons/fa';

const HomePage = () => {
  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.logo}>
            <FaTruck size={32} color="#FF6B35" />
            <span style={styles.logoText}>Delivra</span>
          </div>
          <nav style={styles.nav}>
            <Link to="/login" style={styles.navLink}>Log in</Link>
            <Link to="/register" style={styles.navButton}>Sign up</Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section style={styles.hero}>
        <div style={styles.heroContent}>
          <h1 style={styles.heroTitle}>
            Fast, reliable delivery at your fingertips
          </h1>
          <p style={styles.heroDescription}>
            Delivra connects customers with trusted drivers for fast, secure deliveries anywhere.
          </p>
          <div style={styles.heroButtons}>
            <Link to="/register" style={styles.primaryButton}>
              Get started now <FaArrowRight size={14} />
            </Link>
            <Link to="/onboarding" style={styles.secondaryButton}>
              Learn more
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section style={styles.section}>
        <div style={styles.sectionContent}>
          <h2 style={styles.sectionTitle}>How it works</h2>
          <p style={styles.sectionSubtitle}>
            Our platform simplifies delivery in three easy steps
          </p>
          
          <div style={styles.featuresGrid}>
            <div style={styles.featureCard}>
              <div style={styles.featureIcon}>
                <FaBox size={40} color="#FF6B35" />
              </div>
              <h3 style={styles.featureTitle}>1. Create your request</h3>
              <p style={styles.featureDescription}>
                Describe your delivery, add pickup and drop-off addresses, and set your price.
              </p>
            </div>
            
            <div style={styles.featureCard}>
              <div style={styles.featureIcon}>
                <FaUsers size={40} color="#FF6B35" />
              </div>
              <h3 style={styles.featureTitle}>2. Choose a driver</h3>
              <p style={styles.featureDescription}>
                Browse available drivers, compare rates and ratings, and pick the right one.
              </p>
            </div>
            
            <div style={styles.featureCard}>
              <div style={styles.featureIcon}>
                <FaMapMarkerAlt size={40} color="#FF6B35" />
              </div>
              <h3 style={styles.featureTitle}>3. Track in real time</h3>
              <p style={styles.featureDescription}>
                Track your delivery live and receive updates at every stage.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section style={styles.sectionAlt}>
        <div style={styles.sectionContent}>
          <h2 style={styles.sectionTitle}>Why choose Delivra?</h2>
          <p style={styles.sectionSubtitle}>
            Unique benefits for an exceptional delivery experience
          </p>
          
          <div style={styles.benefitsGrid}>
            <div style={styles.benefitItem}>
              <FaClock size={24} color="#22C55E" />
              <span style={styles.benefitText}>Fast delivery</span>
            </div>
            <div style={styles.benefitItem}>
              <FaShieldAlt size={24} color="#22C55E" />
              <span style={styles.benefitText}>100% secure</span>
            </div>
            <div style={styles.benefitItem}>
              <FaMoneyBillWave size={24} color="#22C55E" />
              <span style={styles.benefitText}>Transparent pricing</span>
            </div>
            <div style={styles.benefitItem}>
              <FaStar size={24} color="#22C55E" />
              <span style={styles.benefitText}>Rated drivers</span>
            </div>
            <div style={styles.benefitItem}>
              <FaMapMarkerAlt size={24} color="#22C55E" />
              <span style={styles.benefitText}>GPS tracking</span>
            </div>
            <div style={styles.benefitItem}>
              <FaCheckCircle size={24} color="#22C55E" />
              <span style={styles.benefitText}>24/7 support</span>
            </div>
          </div>
        </div>
      </section>

      {/* Target Clients Section */}
      <section style={styles.section}>
        <div style={styles.sectionContent}>
          <h2 style={styles.sectionTitle}>Who we serve</h2>
          <p style={styles.sectionSubtitle}>
            Delivra serves anyone who needs fast, reliable deliveries
          </p>
          
          <div style={styles.clientsGrid}>
            <div style={styles.clientCard}>
              <div style={styles.clientIcon}>
                <FaUsers size={32} color="#FF6B35" />
              </div>
              <h3 style={styles.clientTitle}>Individuals</h3>
              <p style={styles.clientDescription}>
                Delivery for personal packages, documents, online orders, and more.
              </p>
            </div>
            
            <div style={styles.clientCard}>
              <div style={styles.clientIcon}>
                <FaBox size={32} color="#FF6B35" />
              </div>
              <h3 style={styles.clientTitle}>Retailers</h3>
              <p style={styles.clientDescription}>
                E-commerce, restaurants, pharmacies, and small businesses.
              </p>
            </div>
            
            <div style={styles.clientCard}>
              <div style={styles.clientIcon}>
                <FaTruck size={32} color="#FF6B35" />
              </div>
              <h3 style={styles.clientTitle}>Businesses</h3>
              <p style={styles.clientDescription}>
                B2B delivery, internal logistics, and document transport.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={styles.ctaSection}>
        <div style={styles.ctaContent}>
          <h2 style={styles.ctaTitle}>Ready to get started?</h2>
          <p style={styles.ctaDescription}>
            Join thousands of happy customers and discover a new way to deliver.
          </p>
          <Link to="/register" style={styles.ctaButton}>
            Create a free account
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={styles.footer}>
        <div style={styles.footerContent}>
          <div style={styles.footerSection}>
            <div style={styles.footerLogo}>
              <FaTruck size={28} color="#FF6B35" />
              <span style={styles.footerLogoText}>Delivra</span>
            </div>
            <p style={styles.footerDescription}>
              The trusted delivery platform.
            </p>
            <div style={styles.socialLinks}>
              <a href="#" style={styles.socialLink}><FaFacebook size={20} /></a>
              <a href="#" style={styles.socialLink}><FaTwitter size={20} /></a>
              <a href="#" style={styles.socialLink}><FaInstagram size={20} /></a>
              <a href="#" style={styles.socialLink}><FaLinkedin size={20} /></a>
            </div>
          </div>
          
          <div style={styles.footerSection}>
            <h4 style={styles.footerTitle}>Quick links</h4>
            <ul style={styles.footerLinks}>
              <li><Link to="/onboarding" style={styles.footerLink}>How it works</Link></li>
              <li><Link to="/register" style={styles.footerLink}>Sign up</Link></li>
              <li><Link to="/login" style={styles.footerLink}>Log in</Link></li>
              <li><a href="#" style={styles.footerLink}>Pricing</a></li>
            </ul>
          </div>
          
          <div style={styles.footerSection}>
            <h4 style={styles.footerTitle}>Support</h4>
            <ul style={styles.footerLinks}>
              <li><a href="#" style={styles.footerLink}>Help Center</a></li>
              <li><a href="#" style={styles.footerLink}>FAQ</a></li>
              <li><a href="#" style={styles.footerLink}>Contact</a></li>
              <li><a href="#" style={styles.footerLink}>Report an issue</a></li>
            </ul>
          </div>
          
          <div style={styles.footerSection}>
            <h4 style={styles.footerTitle}>Legal</h4>
            <ul style={styles.footerLinks}>
              <li><a href="#" style={styles.footerLink}>Terms of Use</a></li>
              <li><a href="#" style={styles.footerLink}>Privacy Policy</a></li>
              <li><a href="#" style={styles.footerLink}>Legal Notice</a></li>
            </ul>
          </div>
        </div>
        
        <div style={styles.footerBottom}>
          <p style={styles.footerCopyright}>
            © 2024 Delivra. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif'
  },
  header: {
    background: 'white',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    position: 'sticky',
    top: 0,
    zIndex: 1000
  },
  headerContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '20px 40px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    textDecoration: 'none'
  },
  logoText: {
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#1E293B'
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px'
  },
  navLink: {
    textDecoration: 'none',
    color: '#64748B',
    fontSize: '16px',
    fontWeight: '500',
    transition: 'color 0.3s'
  },
  navButton: {
    background: 'linear-gradient(135deg, #FF6B35, #E85D2E)',
    color: 'white',
    textDecoration: 'none',
    padding: '12px 24px',
    borderRadius: '30px',
    fontSize: '16px',
    fontWeight: '600',
    transition: 'transform 0.3s, box-shadow 0.3s'
  },
  hero: {
    background: 'linear-gradient(135deg, #FFF5F0 0%, #FFE8E0 100%)',
    padding: '100px 40px',
    textAlign: 'center'
  },
  heroContent: {
    maxWidth: '800px',
    margin: '0 auto'
  },
  heroTitle: {
    fontSize: '48px',
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: '24px',
    lineHeight: '1.2'
  },
  heroDescription: {
    fontSize: '18px',
    color: '#64748B',
    marginBottom: '40px',
    lineHeight: '1.6'
  },
  heroButtons: {
    display: 'flex',
    gap: '16px',
    justifyContent: 'center'
  },
  primaryButton: {
    background: 'linear-gradient(135deg, #FF6B35, #E85D2E)',
    color: 'white',
    textDecoration: 'none',
    padding: '16px 32px',
    borderRadius: '30px',
    fontSize: '16px',
    fontWeight: '600',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'transform 0.3s, box-shadow 0.3s'
  },
  secondaryButton: {
    background: 'white',
    color: '#FF6B35',
    textDecoration: 'none',
    padding: '16px 32px',
    borderRadius: '30px',
    fontSize: '16px',
    fontWeight: '600',
    border: '2px solid #FF6B35',
    transition: 'transform 0.3s, box-shadow 0.3s'
  },
  section: {
    padding: '80px 40px',
    background: 'white'
  },
  sectionAlt: {
    padding: '80px 40px',
    background: '#F8FAFC'
  },
  sectionContent: {
    maxWidth: '1200px',
    margin: '0 auto'
  },
  sectionTitle: {
    fontSize: '36px',
    fontWeight: 'bold',
    color: '#1E293B',
    textAlign: 'center',
    marginBottom: '16px'
  },
  sectionSubtitle: {
    fontSize: '18px',
    color: '#64748B',
    textAlign: 'center',
    marginBottom: '48px'
  },
  featuresGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '32px'
  },
  featureCard: {
    background: 'white',
    padding: '40px',
    borderRadius: '20px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
    textAlign: 'center'
  },
  featureIcon: {
    width: '80px',
    height: '80px',
    background: '#FFF5F0',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 24px'
  },
  featureTitle: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: '12px'
  },
  featureDescription: {
    fontSize: '16px',
    color: '#64748B',
    lineHeight: '1.6'
  },
  benefitsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '24px'
  },
  benefitItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '20px',
    background: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
  },
  benefitText: {
    fontSize: '16px',
    fontWeight: '500',
    color: '#1E293B'
  },
  clientsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '32px'
  },
  clientCard: {
    background: '#F8FAFC',
    padding: '40px',
    borderRadius: '20px',
    textAlign: 'center'
  },
  clientIcon: {
    width: '70px',
    height: '70px',
    background: 'white',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 24px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
  },
  clientTitle: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: '12px'
  },
  clientDescription: {
    fontSize: '16px',
    color: '#64748B',
    lineHeight: '1.6'
  },
  ctaSection: {
    background: 'linear-gradient(135deg, #FF6B35, #E85D2E)',
    padding: '80px 40px',
    textAlign: 'center'
  },
  ctaContent: {
    maxWidth: '600px',
    margin: '0 auto'
  },
  ctaTitle: {
    fontSize: '36px',
    fontWeight: 'bold',
    color: 'white',
    marginBottom: '16px'
  },
  ctaDescription: {
    fontSize: '18px',
    color: 'white',
    marginBottom: '32px',
    opacity: 0.9
  },
  ctaButton: {
    background: 'white',
    color: '#FF6B35',
    textDecoration: 'none',
    padding: '16px 40px',
    borderRadius: '30px',
    fontSize: '18px',
    fontWeight: 'bold',
    display: 'inline-block',
    transition: 'transform 0.3s, box-shadow 0.3s'
  },
  footer: {
    background: '#1E293B',
    color: 'white',
    padding: '60px 40px 20px'
  },
  footerContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '40px'
  },
  footerSection: {},
  footerLogo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '16px'
  },
  footerLogoText: {
    fontSize: '24px',
    fontWeight: 'bold'
  },
  footerDescription: {
    fontSize: '14px',
    color: '#94A3B8',
    marginBottom: '20px',
    lineHeight: '1.6'
  },
  socialLinks: {
    display: 'flex',
    gap: '16px'
  },
  socialLink: {
    color: '#94A3B8',
    fontSize: '20px',
    transition: 'color 0.3s'
  },
  footerTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    marginBottom: '20px'
  },
  footerLinks: {
    listStyle: 'none',
    padding: 0,
    margin: 0
  },
  footerLink: {
    color: '#94A3B8',
    textDecoration: 'none',
    fontSize: '14px',
    marginBottom: '12px',
    display: 'block',
    transition: 'color 0.3s'
  },
  footerBottom: {
    maxWidth: '1200px',
    margin: '40px auto 0',
    paddingTop: '20px',
    borderTop: '1px solid #334155',
    textAlign: 'center'
  },
  footerCopyright: {
    fontSize: '14px',
    color: '#94A3B8',
    margin: 0
  }
};

export default HomePage;
