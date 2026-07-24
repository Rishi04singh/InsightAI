"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  isLoggedIn: boolean;
  avatarUrl?: string;
}

interface DatasetState {
  dataset_id: string;
  filename: string;
  audit: any;
  columns: string[];
  head: any[];
  file_sources?: any[];
}

// Multilingual Dictionary
export const translations: Record<string, Record<string, string>> = {
  English: {
    dashboard: "Dashboard",
    upload: "Upload Dataset",
    clean: "1-Click AI Cleaning",
    visualize: "Data Visualizations",
    chat: "Chat With Data",
    insights: "AI Insights & Storytelling",
    ml: "AutoML Studio",
    forecast: "Time-Series Forecast",
    anomalies: "Anomaly Detection",
    reports: "Executive Reports",
    tools: "Developer AI Tools",
    admin: "System Admin",
    welcome: "Welcome to InsightAI Platform",
    qualityScore: "Data Quality Score",
    totalRows: "Total Rows",
    totalColumns: "Total Columns",
    activeDataset: "Active Dataset",
    loadSalesSample: "Load Sales Sample",
    loadChurnSample: "Load Churn Sample",
    login: "Log In",
    logout: "Log Out",
    userProfile: "User Profile",
    configureKey: "Configure API Key",
    keySet: "Gemini Key Active",
  },
  Spanish: {
    dashboard: "Panel de Control",
    upload: "Cargar Datos",
    clean: "Limpieza IA en 1-Clic",
    visualize: "Visualizaciones",
    chat: "Chat con Datos",
    insights: "Percepciones de IA",
    ml: "Estudio AutoML",
    forecast: "Pronóstico Temporal",
    anomalies: "Detección de Anomalías",
    reports: "Informes Ejecutivos",
    tools: "Herramientas de Desarrollador",
    admin: "Administración",
    welcome: "Bienvenido a Plataforma InsightAI",
    qualityScore: "Puntaje de Calidad",
    totalRows: "Filas Totales",
    totalColumns: "Columnas Totales",
    activeDataset: "Conjunto de Datos Activo",
    loadSalesSample: "Cargar Muestra Ventas",
    loadChurnSample: "Cargar Muestra Clientes",
    login: "Iniciar Sesión",
    logout: "Cerrar Sesión",
    userProfile: "Perfil de Usuario",
    configureKey: "Configurar Clave API",
    keySet: "Clave Gemini Activa",
  },
  French: {
    dashboard: "Tableau de Bord",
    upload: "Charger les Données",
    clean: "Nettoyage IA en 1-Clic",
    visualize: "Visualisations",
    chat: "Discuter avec les Données",
    insights: "Analyses IA",
    ml: "Studio AutoML",
    forecast: "Prévisions Temporelles",
    anomalies: "Détection d'Anomalies",
    reports: "Rapports Exécutifs",
    tools: "Outils Développeur",
    admin: "Administration System",
    welcome: "Bienvenue sur la plateforme InsightAI",
    qualityScore: "Score de Qualité",
    totalRows: "Total Lignes",
    totalColumns: "Total Colonnes",
    activeDataset: "Jeu de Données Actif",
    loadSalesSample: "Charger Échantillon Ventes",
    loadChurnSample: "Charger Échantillon Churn",
    login: "Se Connecter",
    logout: "Se Déconnecter",
    userProfile: "Profil Utilisateur",
    configureKey: "Configurer Clé API",
    keySet: "Clé Gemini Active",
  },
  German: {
    dashboard: "Dashboard",
    upload: "Daten Hochladen",
    clean: "1-Klick KI Bereinigung",
    visualize: "Daten visualisieren",
    chat: "Chat mit Daten",
    insights: "KI Erkenntnisse",
    ml: "AutoML Studio",
    forecast: "Zeitreihenprognose",
    anomalies: "Anomalie-Erkennung",
    reports: "Führungsberichte",
    tools: "Entwickler KI Tools",
    admin: "System-Administrator",
    welcome: "Willkommen bei der InsightAI-Plattform",
    qualityScore: "Datenqualitätswert",
    totalRows: "Gesamte Zeilen",
    totalColumns: "Gesamte Spalten",
    activeDataset: "Aktiver Datensatz",
    loadSalesSample: "Verkaufsbeispiel laden",
    loadChurnSample: "Abwanderungsbeispiel laden",
    login: "Anmelden",
    logout: "Abmelden",
    userProfile: "Benutzerprofil",
    configureKey: "API-Schlüssel konfigurieren",
    keySet: "Gemini-Schlüssel aktiv",
  },
  Hindi: {
    dashboard: "डैशबोर्ड",
    upload: "डेटा अपलोड करें",
    clean: "1-क्लिक एआई सफाई",
    visualize: "डेटा विज़ुअलाइज़ेशन",
    chat: "डेटा के साथ चैट करें",
    insights: "एआई अंतर्दृष्टि",
    ml: "ऑटो-एमएल स्टूडियो",
    forecast: "समय-श्रृंखला पूर्वानुमान",
    anomalies: "असामान्यता पहचान",
    reports: "कार्यकारी रिपोर्ट",
    tools: "डेवलपर एआई टूल्स",
    admin: "सिस्टम एडमिन",
    welcome: "InsightAI प्लेटफॉर्म में आपका स्वागत है",
    qualityScore: "डेटा गुणवत्ता स्कोर",
    totalRows: "कुल पंक्तियाँ",
    totalColumns: "कुल कॉलम",
    activeDataset: "सक्रिय डेटासेट",
    loadSalesSample: "बिक्री नमूना लोड करें",
    loadChurnSample: "चर्न नमूना लोड करें",
    login: "लॉग इन करें",
    logout: "लॉग आउट करें",
    userProfile: "उपयोगकर्ता प्रोफ़ाइल",
    configureKey: "एपीआई कुंजी कॉन्फ़िगर करें",
    keySet: "Gemini कुंजी सक्रिय",
  },
  Chinese: {
    dashboard: "仪表板",
    upload: "上传数据集",
    clean: "一键 AI 清洗",
    visualize: "数据可视化",
    chat: "数据智能对话",
    insights: "AI 商业洞察",
    ml: "AutoML 工作台",
    forecast: "时间序列预测",
    anomalies: "异常检测",
    reports: "高管分析报告",
    tools: "开发者 AI 工具",
    admin: "系统管理",
    welcome: "欢迎使用 InsightAI 商业智能平台",
    qualityScore: "数据质量得分",
    totalRows: "总行数",
    totalColumns: "总列数",
    activeDataset: "当前数据集",
    loadSalesSample: "加载销售示例",
    loadChurnSample: "加载客户流失示例",
    login: "登录",
    logout: "退出登录",
    userProfile: "用户个人资料",
    configureKey: "配置 API 密钥",
    keySet: "Gemini 密钥已启用",
  }
};

interface AppContextType {
  activeDataset: DatasetState | null;
  setActiveDataset: (ds: DatasetState | null) => void;
  apiKey: string;
  setApiKey: (key: string) => void;
  language: string;
  setLanguage: (lang: string) => void;
  user: UserProfile;
  loginUser: (email: string, name?: string) => void;
  logoutUser: () => void;
  t: (key: string) => string;
  showUserModal: boolean;
  setShowUserModal: (show: boolean) => void;
  theme: string;
  setTheme: (theme: string) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [activeDataset, setActiveDataset] = useState<DatasetState | null>(null);
  const defaultKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";
  const [apiKey, setApiKey] = useState<string>(defaultKey);
  const [language, setLanguage] = useState<string>("English");
  const [theme, setThemeState] = useState<string>("dark");
  const [user, setUser] = useState<UserProfile>({
    name: "Rishi Singh",
    email: "rishi@insightai.io",
    role: "Chief Data Officer & Admin",
    isLoggedIn: true,
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
  });

  useEffect(() => {
    const savedKey = localStorage.getItem("gemini_api_key");
    if (savedKey) setApiKey(savedKey);
    else setApiKey(defaultKey);

    const savedTheme = localStorage.getItem("insightai_theme") || "dark";
    setThemeState(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);

    const savedUser = localStorage.getItem("insightai_user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {}
    }
  }, []);

  const updateApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem("gemini_api_key", key);
  };

  const updateTheme = (newTheme: string) => {
    setThemeState(newTheme);
    localStorage.setItem("insightai_theme", newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
  };

  const loginUser = (email: string, name?: string) => {
    const newUser: UserProfile = {
      name: name || email.split("@")[0].toUpperCase(),
      email,
      role: "Business Analyst",
      isLoggedIn: true,
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
    };
    setUser(newUser);
    localStorage.setItem("insightai_user", JSON.stringify(newUser));
  };

  const logoutUser = () => {
    const loggedOut: UserProfile = {
      name: "Guest User",
      email: "guest@insightai.io",
      role: "Guest",
      isLoggedIn: false
    };
    setUser(loggedOut);
    localStorage.setItem("insightai_user", JSON.stringify(loggedOut));
  };

  const t = (key: string): string => {
    const dict = translations[language] || translations["English"];
    return dict[key] || translations["English"][key] || key;
  };

  const [showUserModal, setShowUserModal] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  return (
    <AppContext.Provider
      value={{
        activeDataset,
        setActiveDataset,
        apiKey,
        setApiKey: updateApiKey,
        language,
        setLanguage,
        user,
        loginUser,
        logoutUser,
        t,
        showUserModal,
        setShowUserModal,
        theme,
        setTheme: updateTheme,
        isMobileMenuOpen,
        setIsMobileMenuOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within an AppProvider");
  return context;
}
