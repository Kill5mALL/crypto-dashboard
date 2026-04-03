import { useState } from '#app';
import { watch, onMounted } from 'vue';

export type Language = 'en' | 'ru';

export const useSettings = () => {
  const language = useState<Language>('app-language', () => 'en');
  const accentColor = useState<string>('app-accent-color', () => '#3fb950');
  const userApiKey = useState<string>('app-user-api-key', () => '');

  const presets = [
    { name: 'Green', color: '#3fb950' },
    { name: 'Yellow', color: '#f2cc60' },
    { name: 'Red', color: '#f85149' },
    { name: 'Blue', color: '#58a6ff' },
  ];

  const translations: Record<Language, any> = {
    en: {
      settings: 'Settings',
      language: 'Language',
      theme: 'Theme Color',
      customColor: 'Custom HEX Color',
      overview: 'Overview',
      account: 'Account',
      logout: 'Logout',
      save: 'Save Changes',
      search: 'Search coins...',
      presets: 'Color Presets',
      marketOverview: 'Market Overview',
      trackTop: 'Track top cryptocurrencies in real-time',
      marketCap: 'Total Market Cap',
      volume24h: '24h Trading Volume',
      dominance: 'Bitcoin Dominance',
      personalAccount: 'Personal Account',
      manageProfile: 'Manage your profile, security, and preferences',
      displayName: 'Display Name',
      emailAddress: 'Email Address',
      avatar: 'Avatar',
      uploadImage: 'Upload Image',
      remove: 'Remove',
      editProfile: 'Edit Profile',
      cancel: 'Cancel',
      verified: 'Verified Account',
      anonymous: 'Anonymous',
      noEmail: 'No email provided',
      hintCustomColor: 'Enter HEX code or use the picker',
      dynamicPreview: 'Dynamic Theme Preview',
      realTime: 'Everything updates in real-time',
      actionBtn: 'Action Button',
      welcomeBack: 'Welcome Back',
      createAccount: 'Create an Account',
      signInToAccess: 'Sign in to access your dashboard',
      signUpToStart: 'Sign up to start tracking your portfolio',
      enterName: 'Enter your name',
      enterPassword: 'Enter your password',
      alreadyHaveAccount: 'Already have an account?',
      dontHaveAccount: 'Don\'t have an account?',
      fillAllFields: 'Please fill in all fields.',
      invalidEmail: 'Please enter a valid email address.',
      loginFailed: 'Login failed.',
      registrationFailed: 'Registration failed.',
      backToDashboard: 'Back to Dashboard',
      loadingCoin: 'Loading coin data...',
      failedCoin: 'Failed to load coin data. CoinGecko API may be rate-limited.',
      retry: 'Retry',
      priceChart: 'Price Chart',
      circulatingSupply: 'Circulating Supply',
      ath: 'All-Time High',
      about: 'About',
      noDescription: 'No description available.',
      readMore: 'Read more',
      showLess: 'Show less',
      marketTrends: 'Market Trends',
      asset: 'Asset',
      price: 'Price',
      change24h: '24h Change',
      loadingMarket: 'Loading market data...',
      failedLoad: 'Failed to load data',
      apiConfig: 'API Configuration',
      apiKeyLabel: 'CoinGecko API Key',
      apiKeyHint: 'Enter your own API key to bypass rate limits. Stored locally in your browser.',
      getApiKey: 'Get your free API key here',
    },
    ru: {
      settings: 'Настройки',
      language: 'Язык интерфейса',
      theme: 'Цвет темы',
      customColor: 'Свой HEX цвет',
      overview: 'Обзор',
      account: 'Аккаунт',
      logout: 'Выйти',
      save: 'Сохранить изменения',
      search: 'Поиск монет...',
      presets: 'Цветовые схемы',
      marketOverview: 'Обзор рынка',
      trackTop: 'Отслеживайте топовые криптовалюты в реальном времени',
      marketCap: 'Капитализация',
      volume24h: 'Объем (24ч)',
      dominance: 'Доминирование BTC',
      personalAccount: 'Личный кабинет',
      manageProfile: 'Управление профилем, безопасностью и предпочтениями',
      displayName: 'Отображаемое имя',
      emailAddress: 'Электронная почта',
      avatar: 'Аватар',
      uploadImage: 'Загрузить фото',
      remove: 'Удалить',
      editProfile: 'Редактировать профиль',
      cancel: 'Отмена',
      verified: 'Подтвержденный аккаунт',
      anonymous: 'Аноним',
      noEmail: 'Почта не указана',
      hintCustomColor: 'Введите HEX-код или выберите на палитре',
      dynamicPreview: 'Предпросмотр темы',
      realTime: 'Все обновляется мгновенно',
      actionBtn: 'Кнопка действия',
      welcomeBack: 'С возвращением',
      createAccount: 'Создать аккаунт',
      signInToAccess: 'Войдите, чтобы получить доступ к панели',
      signUpToStart: 'Зарегистрируйтесь, чтобы начать отслеживать портфель',
      enterName: 'Введите ваше имя',
      enterPassword: 'Введите ваш пароль',
      alreadyHaveAccount: 'Уже есть аккаунт?',
      dontHaveAccount: 'Нет аккаунта?',
      fillAllFields: 'Пожалуйста, заполните все поля.',
      invalidEmail: 'Пожалуйста, введите корректный email.',
      loginFailed: 'Ошибка входа.',
      registrationFailed: 'Ошибка регистрации.',
      backToDashboard: 'Назад к обзору',
      loadingCoin: 'Загрузка данных...',
      failedCoin: 'Не удалось загрузить данные. Возможно, превышен лимит API CoinGecko.',
      retry: 'Повторить',
      priceChart: 'График цены',
      circulatingSupply: 'В обращении',
      ath: 'Максимум (ATH)',
      about: 'О проекте',
      noDescription: 'Описание недоступно.',
      readMore: 'Читать далее',
      showLess: 'Свернуть',
      marketTrends: 'Тренды рынка',
      asset: 'Актив',
      price: 'Цена',
      change24h: 'Изм. 24ч',
      loadingMarket: 'Загрузка данных рынка...',
      failedLoad: 'Ошибка загрузки данных',
      apiConfig: 'Настройка API',
      apiKeyLabel: 'Ключ API CoinGecko',
      apiKeyHint: 'Введите свой API ключ, чтобы избежать ограничений. Хранится локально в браузере.',
      getApiKey: 'Получить бесплатный ключ здесь',
    }
  };

  const t = (key: string) => {
    return translations[language.value][key] || key;
  };

  const updateTheme = (color: string) => {
    accentColor.value = color;
    if (import.meta.client) {
      document.documentElement.style.setProperty('--accent-color', color);
      
      // Calculate hover color
      const hoverColor = darkenColor(color, 20);
      document.documentElement.style.setProperty('--accent-hover', hoverColor);
      
      // Calculate contrast text color
      const textOnAccent = getContrastColor(color);
      document.documentElement.style.setProperty('--text-on-accent', textOnAccent);
      
      localStorage.setItem('app_accent_color', color);
    }
  };

  const updateLanguage = (lang: Language) => {
    language.value = lang;
    if (import.meta.client) {
      localStorage.setItem('app_language', lang);
    }
  };

  const updateUserApiKey = (key: string) => {
    userApiKey.value = key;
    if (import.meta.client) {
      localStorage.setItem('app_user_api_key', key);
    }
  };

  const initSettings = () => {
    if (import.meta.client) {
      const savedLang = localStorage.getItem('app_language');
      const savedColor = localStorage.getItem('app_accent_color');
      const savedApiKey = localStorage.getItem('app_user_api_key');
      
      if (savedLang) language.value = savedLang as Language;
      if (savedApiKey) userApiKey.value = savedApiKey;
      if (savedColor) {
        accentColor.value = savedColor;
        updateTheme(savedColor);
      } else {
        // Init default theme variables
        updateTheme(accentColor.value);
      }
    }
  };

  // Helper to determine if text should be black or white
  function getContrastColor(hex: string) {
    hex = hex.replace('#', '');
    if (hex.length === 3) hex = hex.split('').map(s => s + s).join('');
    
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    
    const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
    return (yiq >= 150) ? '#000000' : '#ffffff';
  }

  // Helper to darken HEX color
  function darkenColor(hex: string, amount: number) {
    hex = hex.replace('#', '');
    if (hex.length === 3) hex = hex.split('').map(s => s + s).join('');
    
    let r = parseInt(hex.substring(0, 2), 16);
    let g = parseInt(hex.substring(2, 4), 16);
    let b = parseInt(hex.substring(4, 6), 16);

    r = Math.max(0, r - amount);
    g = Math.max(0, g - amount);
    b = Math.max(0, b - amount);

    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }

  return {
    language,
    accentColor,
    userApiKey,
    presets,
    t,
    updateTheme,
    updateLanguage,
    updateUserApiKey,
    initSettings
  };
};
