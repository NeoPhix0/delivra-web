import { useEffect } from 'react';

const APP_NAME = 'Delivra';

/**
 * Met à jour le document.title selon la page active.
 * @param {string} title - Le titre de la page (ex: "Tableau de bord")
 * @param {string} section - Section parente pour breadcrumb titre (ex: "Utilisateurs")
 */
const useDocumentTitle = (title, section) => {
  useEffect(() => {
    const parts = [section, title].filter(Boolean);
    const next = parts.length > 0 ? `${parts.join(' · ')} · ${APP_NAME}` : APP_NAME;
    document.title = next;
    return () => { document.title = APP_NAME; };
  }, [title, section]);
};

export default useDocumentTitle;