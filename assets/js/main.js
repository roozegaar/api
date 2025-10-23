/**
 * Roozegaar API - JavaScript implementation
 * @version 1.0.0
 * @copyright (c) 2024 Mehdi Dimyadi - All rights reserved
 * @license MIT - https://github.com/MEHDIMYADI
 * @author Mehdi Dimyadi <mahdi2006d@gmail.com>
 * @website https://dimyadi.ir
 * @repository https://github.com/MEHDIMYADI/roozegaar-api
 * 
 * Description: JavaScript implementation for Roozegaar API
 * Features: Persian date conversion, holiday calculations, event management
 * 
 * Usage: 
 * - Personal and commercial use allowed with attribution
 * - Modification and distribution require permission
 * - No warranty for calendar accuracy
 */
class AppManager {
  constructor() {
    this.currentLang = localStorage.getItem('language') || 'fa';
    this.currentTheme = localStorage.getItem('theme') || 'light';
    this.translations = {};
    
    this.init();
  }

  async init() {
    await this.loadTranslations();
    this.applyLanguage();
    this.applyTheme();
    this.setupEventListeners();
  }

  async loadTranslations() {
    const langFile = `assets/lang/${this.currentLang}.json`;
    try {
      const response = await fetch(langFile);
      this.translations = await response.json();
    } catch (error) {
      console.error('Error loading translations:', error);
    }
  }

  applyLanguage() {
    // Update HTML lang attribute
    document.documentElement.lang = this.currentLang;
    
    // Update direction based on language
    if (this.currentLang === 'fa') {
      document.body.style.direction = 'rtl';
      document.body.classList.add('rtl');
      document.body.classList.remove('ltr');
    } else {
      document.body.style.direction = 'ltr';
      document.body.classList.add('ltr');
      document.body.classList.remove('rtl');
    }
      
    const now = new Date();
    const gregorianYear = now.getFullYear();
    const jDate = typeof toJalaali === "function"
        ? toJalaali(now.getFullYear(), now.getMonth() + 1, now.getDate())
        : { jy: now.getFullYear() - 621 };
    const persianYear = jDate.jy;
    const yearText = this.currentLang === 'fa' ? persianYear : gregorianYear;      
    
    // Update all translatable elements
    document.querySelectorAll('[data-i18n]').forEach(element => {
      const key = element.getAttribute('data-i18n');
      if (this.translations[key]) {
        let text = this.translations[key];
        if (text.includes('{year}')) {
          text = text.replace('{year}', yearText);
        }
        element.innerHTML = text; 
      }
    });
    
    // Update lang toggle button text
    const langToggle = document.getElementById('langToggle');
    if (langToggle) {
      langToggle.textContent = this.currentLang === 'fa' ? 'EN' : 'فا';
    }
    
    // Update theme toggle button text
    this.updateThemeToggleButton();
  }

  applyTheme() {
    if (this.currentTheme === 'dark') {
      document.body.classList.add('dark-theme');
      document.body.classList.remove('light-theme');
    } else {
      document.body.classList.add('light-theme');
      document.body.classList.remove('dark-theme');
    }
    
    this.updateThemeToggleButton();
  }

  updateThemeToggleButton() {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
      themeToggle.textContent = this.currentTheme === 'dark' ? '☀️' : '🌙';
    }
  }

  setupEventListeners() {
    // Language toggle
    const langToggle = document.getElementById('langToggle');
    if (langToggle) {
      langToggle.addEventListener('click', () => {
        this.currentLang = this.currentLang === 'fa' ? 'en' : 'fa';
        localStorage.setItem('language', this.currentLang);
        this.loadTranslations().then(() => {
          this.applyLanguage();
        });
      });
    }

    // Theme toggle
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        localStorage.setItem('theme', this.currentTheme);
        this.applyTheme();
      });
    }
    
    // Add interactive features for links
    const links = document.querySelectorAll('.link, .dev-link');
    links.forEach(link => {
      link.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-2px)';
      });
      link.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0)';
      });
    });
  }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new AppManager();
});