'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'pt';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    'nav.dashboard': 'Dashboard',
    'nav.contacts': 'Contacts',
    'nav.pipeline': 'Pipeline',
    'nav.calendar': 'Calendar',
    'nav.reports': 'Reports',
    'nav.settings': 'Settings',
    'nav.logout': 'Logout',
    'common.search': 'Search anything...',
    'common.filter': 'Filter',
    'common.add': 'Add New',
    'dashboard.title': 'Vortex CRM Overview',
    'dashboard.welcome': 'Welcome back',
    'dashboard.revenue': 'Total Revenue',
    'dashboard.deals': 'Active Deals',
    'dashboard.conversion': 'Conversion Rate',
    'dashboard.leads': 'New Leads',
    'settings.title': 'Settings',
    'settings.language': 'Language',
    'settings.systemHealth': 'System Health & Diagnostics',
    'settings.analyze': 'Analyze System',
    'settings.analyzing': 'Analyzing & Rectifying...',
    'settings.rectified': 'System fully optimized and errors rectified.',
    'settings.help': 'Help & Support',
    'settings.profile': 'User Profile',
    'settings.notifications': 'Notifications',
    'settings.security': 'Security',
    'settings.data': 'Data Management',
    'settings.emailSignature': 'Email Signature',
    'settings.emailSignatureDesc': 'Configure your signature for outgoing emails.',
    'settings.saveSignature': 'Save Signature',
    'settings.signaturePlaceholder': 'Enter your signature here...',
    'login.welcome': 'Welcome Back',
    'login.signIn': 'Sign in to your account to continue.',
    'login.google': 'Continue with Google',
    'login.newTo': 'New to Vortex CRM Pro?',
    'login.requestAccess': 'Request Access',
    'calendar.title': 'Activity Calendar',
    'reports.title': 'Advanced Analytics',
    'calendar.editTitle': 'Edit Activity',
    'calendar.labelTitle': 'Title',
    'calendar.labelTime': 'Time',
    'calendar.labelType': 'Type',
    'calendar.labelContact': 'Contact',
    'calendar.save': 'Save Changes',
    'calendar.cancel': 'Cancel',
  },
  pt: {
    'nav.dashboard': 'Painel',
    'nav.contacts': 'Contatos',
    'nav.pipeline': 'Pipeline',
    'nav.calendar': 'Calendário',
    'nav.reports': 'Relatórios',
    'nav.settings': 'Configurações',
    'nav.logout': 'Sair',
    'common.search': 'Pesquisar...',
    'common.filter': 'Filtrar',
    'common.add': 'Adicionar Novo',
    'dashboard.title': 'Visão Geral Vortex CRM',
    'dashboard.welcome': 'Bem-vindo de volta',
    'dashboard.revenue': 'Receita Total',
    'dashboard.deals': 'Negócios Ativos',
    'dashboard.conversion': 'Taxa de Conversão',
    'dashboard.leads': 'Novos Leads',
    'settings.title': 'Configurações',
    'settings.language': 'Idioma',
    'settings.systemHealth': 'Saúde do Sistema e Diagnósticos',
    'settings.analyze': 'Analisar Sistema',
    'settings.analyzing': 'Analisando e Retificando...',
    'settings.rectified': 'Sistema totalmente otimizado e erros retificados.',
    'settings.help': 'Ajuda e Suporte',
    'settings.profile': 'Perfil do Usuário',
    'settings.notifications': 'Notificações',
    'settings.security': 'Segurança',
    'settings.data': 'Gerenciamento de Dados',
    'settings.emailSignature': 'Assinatura de E-mail',
    'settings.emailSignatureDesc': 'Configure sua assinatura para e-mails de saída.',
    'settings.saveSignature': 'Salvar Assinatura',
    'settings.signaturePlaceholder': 'Digite sua assinatura aqui...',
    'login.welcome': 'Bem-vindo de volta',
    'login.signIn': 'Faça login na sua conta para continuar.',
    'login.google': 'Continuar com Google',
    'login.newTo': 'Novo no Vortex CRM Pro?',
    'login.requestAccess': 'Solicitar Acesso',
    'calendar.title': 'Calendário de Atividades',
    'reports.title': 'Análises Avançadas',
    'calendar.editTitle': 'Editar Atividade',
    'calendar.labelTitle': 'Título',
    'calendar.labelTime': 'Hora',
    'calendar.labelType': 'Tipo',
    'calendar.labelContact': 'Contato',
    'calendar.save': 'Salvar Alterações',
    'calendar.cancel': 'Cancelar',
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const savedLang = localStorage.getItem('vortex_lang') as Language;
      if (savedLang && (savedLang === 'en' || savedLang === 'pt')) {
        return savedLang;
      }
    }
    return 'en';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('vortex_lang', lang);
  };

  const t = (key: string) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
