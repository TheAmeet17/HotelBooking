import React from 'react';
import { useTranslation } from 'react-i18next';

export const LanguageSwitcher: React.FC = () => {
  const { i18n } = useTranslation();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'np' : 'en';
    i18n.changeLanguage(newLang);
  };

  return (
    <button
      onClick={toggleLanguage}
      className="flex items-center px-3 py-1 bg-white/10 hover:bg-white/20 rounded-full transition-colors text-sm font-medium ml-2"
      title="Switch Language"
    >
      <span className="mr-1">{i18n.language === 'en' ? '🇺🇸' : '🇳🇵'}</span>
      <span>{i18n.language === 'en' ? 'EN' : 'NP'}</span>
    </button>
  );
};
