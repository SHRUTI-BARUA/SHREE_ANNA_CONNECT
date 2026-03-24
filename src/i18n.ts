import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: {
          "navigation": "Navigation",
          "dashboard": "Dashboard",
          "Marketplace": "Marketplace",
          "MyProducts": "My Products",
          "MyOrders": "My Orders",
          "MualityCertificates": "Quality Certificates",
          "MarketInsights": "Market Insights",
          "MilletInfo": "Millet Info",
          "Traceability": "Traceability",
          "Branding": "Branding",
          "GovtSchemes": "Govt Schemes",
          "language.switchToHindi": "Switch to Hindi",
          "language.switchToEnglish": "Switch to English",
          "nav.profile": "Profile",
          "nav.signOut": "Sign Out"
        }
      },
      hi: {
        translation: {
          "navigation": "नेविगेशन",
          "dashboard": "डैशबोर्ड",
          "Marketplace": "बाज़ार",
          "MyProducts": "मेरे उत्पाद",
          "MyOrders": "मेरे आदेश",
          "MualityCertificates": "गुणवत्ता प्रमाणपत्र",
          "MarketInsights": "बाजार अंतर्दृष्टि",
          "MilletInfo": "मिलेट जानकारी",
          "Traceability": "पता लगाने की क्षमता",
          "Branding": "ब्रांडिंग",
          "GovtSchemes": "सरकारी योजनाएं",
          "language.switchToHindi": "हिंदी में बदलें",
          "language.switchToEnglish": "अंग्रेज़ी में बदलें",
          "nav.profile": "प्रोफ़ाइल",
          "nav.signOut": "साइन आउट"
        }
      }
    },
    lng: "en",
    fallbackLng: "en",
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
