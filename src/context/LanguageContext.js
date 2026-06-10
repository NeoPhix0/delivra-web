import React, { createContext, useContext, useState } from 'react';
import translations from '../i18n/translations';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(
    localStorage.getItem('delivra_lang') || 'FR'
  );

  const toggleLanguage = () => {
    const next = language === 'FR' ? 'EN' : 'FR';
    setLanguage(next);
    localStorage.setItem('delivra_lang', next);
  };

  const t = (key) => {
    const dict = translations[language] || translations['FR'];
    return dict[key] !== undefined ? dict[key] : key;
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
