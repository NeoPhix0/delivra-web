import React from 'react';

const Footer = () => {
  return (
    <footer style={styles.footer}>
      <div style={styles.container}>
        <div style={styles.left}>
          <strong style={styles.brand}>Delivra</strong>
          <p style={styles.copy}>© {new Date().getFullYear()} Delivra. All rights reserved.</p>
        </div>

        <div style={styles.links}>
          <div style={styles.col}>
            <strong>Product</strong>
            <a style={styles.link} href="/welcome#features">Features</a>
            <a style={styles.link} href="/welcome#how">How it works</a>
          </div>
          <div style={styles.col}>
            <strong>Company</strong>
            <a style={styles.link} href="/welcome#partners">Partners</a>
            <a style={styles.link} href="/contact">Contact</a>
          </div>
        </div>

        <div style={styles.socials}>
          <strong style={{marginBottom:8}}>Follow us</strong>
          <div style={styles.icons}>
            <a href="#" aria-label="Twitter" style={styles.iconLink}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22 5.92c-.63.28-1.3.47-2 .55.72-.43 1.27-1.12 1.53-1.94-.67.4-1.4.7-2.18.86C18.9 4.4 17.94 4 16.9 4c-1.6 0-2.9 1.3-2.9 2.9 0 .23.03.45.07.66C11 7.45 8.35 6.03 6.6 3.64c-.25.44-.39.95-.39 1.5 0 1.04.53 1.96 1.34 2.5-.5-.02-.97-.15-1.38-.38v.04c0 1.4 1 2.57 2.34 2.83-.24.07-.5.1-.77.1-.19 0-.38-.02-.56-.06.38 1.2 1.5 2.07 2.83 2.09C9.73 15.6 8.4 16.2 6.95 16.2c-.18 0-.36-.01-.54-.03 1.04.66 2.27 1.05 3.6 1.05 4.32 0 6.68-3.58 6.68-6.69v-.3c.46-.33.86-.74 1.18-1.2-.42.19-.86.3-1.33.36.48-.29.85-.75 1.03-1.3z" fill="#1DA1F2"/>
              </svg>
            </a>
            <a href="#" aria-label="Facebook" style={styles.iconLink}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22 12.07C22 6.54 17.52 2 12 2S2 6.54 2 12.07c0 5 3.66 9.15 8.44 9.93v-7.03H7.9v-2.9h2.53V9.4c0-2.5 1.49-3.88 3.77-3.88 1.09 0 2.23.2 2.23.2v2.45h-1.25c-1.23 0-1.61.77-1.61 1.56v1.87h2.74l-.44 2.9h-2.3V22c4.78-.78 8.44-4.93 8.44-9.93z" fill="#1877F2"/>
              </svg>
            </a>
            <a href="#" aria-label="Instagram" style={styles.iconLink}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm5 6.2A4.8 4.8 0 1 0 16.8 13 4.8 4.8 0 0 0 12 8.2zM18.5 6.1a1.1 1.1 0 1 1-1.1-1.1 1.1 1.1 0 0 1 1.1 1.1z" fill="#E4405F"/>
              </svg>
            </a>
            <a href="#" aria-label="LinkedIn" style={styles.iconLink}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.025-3.038-1.852-3.038-1.853 0-2.136 1.445-2.136 2.94v5.667H9.352V9h3.414v1.561h.049c.476-.9 1.637-1.852 3.369-1.852 3.602 0 4.267 2.37 4.267 5.455v6.288zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM7.119 20.452H3.556V9h3.563v11.452z" fill="#0A66C2"/>
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

const styles = {
  footer: {
    background: '#FFF',
    borderTop: '1px solid rgba(0,0,0,0.05)',
    padding: '28px 0',
    marginTop: '40px',
  },
  container: {
    maxWidth: '1100px',
    margin: '0 auto',
    padding: '0 20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '20px',
  },
  left: {},
  brand: {
    fontSize: '20px',
    color: '#1A1A2E',
  },
  copy: {
    fontSize: '13px',
    color: '#666',
    marginTop: '8px',
  },
  links: { display: 'flex', gap: '40px' },
  col: { display: 'flex', flexDirection: 'column', gap: '8px' },
  link: { color: '#666', textDecoration: 'none', fontSize: '14px' },
  socials: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '8px' },
  icons: { display: 'flex', gap: '10px', marginTop: '4px' },
  iconLink: { display: 'inline-flex', width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 6, background: 'transparent', textDecoration: 'none' },
};

export default Footer;
