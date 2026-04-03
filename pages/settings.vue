<template>
  <div class="settings-page">
    <header class="page-header">
      <h1>{{ t('settings') }}</h1>
    </header>

    <div class="settings-grid">
      <!-- Language Section -->
      <section class="settings-card glass-panel">
        <div class="card-icon language-icon"></div>
        <div class="card-content">
          <h3>{{ t('language') }}</h3>
          <div class="language-options">
            <button 
              class="lang-btn" 
              :class="{ active: language === 'en' }"
              @click="updateLanguage('en')"
            >
              English
            </button>
            <button 
              class="lang-btn" 
              :class="{ active: language === 'ru' }"
              @click="updateLanguage('ru')"
            >
              Русский
            </button>
          </div>
        </div>
      </section>

      <!-- Theme Presets Section -->
      <section class="settings-card glass-panel">
        <div class="card-icon theme-icon"></div>
        <div class="card-content">
          <h3>{{ t('presets') }}</h3>
          <div class="color-presets">
            <button 
              v-for="preset in presets" 
              :key="preset.name"
              class="preset-btn"
              :style="{ backgroundColor: preset.color }"
              :title="preset.name"
              :class="{ active: accentColor === preset.color }"
              @click="updateTheme(preset.color)"
            >
              <div v-if="accentColor === preset.color" class="check-mark" :style="{ color: getContrastColor(preset.color) }">✓</div>
            </button>
          </div>
        </div>
      </section>

      <!-- Custom HEX Section -->
      <section class="settings-card glass-panel">
        <div class="card-icon custom-icon"></div>
        <div class="card-content">
          <h3>{{ t('customColor') }}</h3>
          <div class="custom-color-input">
            <div class="color-picker-wrapper">
              <input 
                type="color" 
                :value="accentColor" 
                @input="updateTheme(($event.target as HTMLInputElement).value)"
                class="color-picker"
              />
            </div>
            <input 
              type="text" 
              :value="accentColor" 
              @input="handleHEXInput"
              placeholder="#000000"
              class="hex-text-input"
            />
          </div>
          <p class="hint">{{ t('hintCustomColor') }}</p>
        </div>
      </section>

      <!-- API Configuration Section -->
      <section class="settings-card glass-panel full-width">
        <div class="card-icon api-icon"></div>
        <div class="card-content">
          <h3>{{ t('apiConfig') }}</h3>
          <div class="api-key-input">
            <input 
              type="password" 
              :value="userApiKey" 
              @input="updateUserApiKey(($event.target as HTMLInputElement).value)"
              :placeholder="t('apiKeyLabel')"
              class="hex-text-input"
            />
          </div>
          <p class="hint">{{ t('apiKeyHint') }}</p>
          <a href="https://www.coingecko.com/en/api/pricing" target="_blank" class="api-link">
            {{ t('getApiKey') }} →
          </a>
        </div>
      </section>
    </div>

    <!-- Live Preview (CSS based) -->
    <div class="preview-banner glass-panel">
      <div class="preview-content">
        <div class="preview-box"></div>
        <div class="preview-text">
          <span class="main-text">{{ t('dynamicPreview') }}</span>
          <span class="sub-text">{{ t('realTime') }}</span>
        </div>
        <button class="preview-btn">{{ t('actionBtn') }}</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useSettings, type Language } from '~/composables/useSettings';

const { language, accentColor, userApiKey, presets, t, updateTheme, updateLanguage, updateUserApiKey } = useSettings();

const handleHEXInput = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const val = target.value;
  if (/^#[0-9A-F]{6}$/i.test(val)) {
    updateTheme(val);
  }
};

// Internal copy for local use in preset buttons if needed, 
// though global CSS is primary.
function getContrastColor(hex: string) {
  hex = hex.replace('#', '');
  if (hex.length === 3) hex = hex.split('').map(s => s + s).join('');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
  return (yiq >= 150) ? '#000000' : '#ffffff';
}
</script>

<style scoped>
.settings-page {
  animation: fadeIn 0.4s ease-out;
}

.page-header {
  margin-bottom: 32px;
}

.page-header h1 {
  font-size: 28px;
  color: var(--text-primary);
}

.settings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
  margin-bottom: 32px;
}

.full-width {
  grid-column: 1 / -1;
}

.settings-card {
  padding: 24px;
  display: flex;
  gap: 20px;
  transition: transform 0.2s ease, border-color 0.2s;
}

.settings-card:hover {
  transform: translateY(-4px);
  border-color: var(--accent-color);
}

.card-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.card-content {
  flex: 1;
}

.card-content h3 {
  font-size: 18px;
  margin-bottom: 16px;
  color: var(--text-primary);
}

/* Language Buttons */
.language-options {
  display: flex;
  gap: 12px;
}

.lang-btn {
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid var(--panel-border);
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;
}

.lang-btn:hover {
  border-color: var(--accent-color);
  color: var(--text-primary);
}

.lang-btn.active {
  background: var(--accent-color);
  border-color: var(--accent-color);
  color: var(--text-on-accent);
}

/* Color Presets */
.color-presets {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.preset-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s, border-color 0.2s;
  padding: 0;
}

.preset-btn:hover {
  transform: scale(1.1);
}

.preset-btn.active {
  border-color: var(--text-primary);
  box-shadow: 0 0 0 2px var(--accent-color);
}

.check-mark {
  color: white;
  font-weight: bold;
  text-shadow: 0 1px 2px rgba(0,0,0,0.3);
}

/* Custom Color Input */
.custom-color-input {
  display: flex;
  gap: 12px;
  align-items: center;
}

.color-picker-wrapper {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid var(--panel-border);
  position: relative;
}

.color-picker {
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  cursor: pointer;
  padding: 0;
  border: none;
}

.hex-text-input {
  flex: 1;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--panel-border);
  border-radius: 8px;
  padding: 8px 12px;
  color: var(--text-primary);
  font-family: monospace;
  outline: none;
}

.hex-text-input:focus {
  border-color: var(--accent-color);
}

.api-link {
  display: inline-block;
  margin-top: 12px;
  color: var(--accent-color);
  font-size: 13px;
  font-weight: 500;
  text-decoration: none;
  transition: opacity 0.2s;
}

.api-link:hover {
  opacity: 0.8;
}

.hint {
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: 8px;
}

/* Icon classes */
.language-icon { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' fill='%238b949e' viewBox='0 0 16 16'%3E%3Cpath d='M4.545 6.714L4.11 8H3l1.862-5h1.284L8 8H6.833l-.435-1.286H4.545zm1.634-.736L5.443 3.99 4.716 5.978h1.463z'/%3E%3Cpath d='M0 15a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1H0zm4-4h8a1 1 0 0 1 1 1H3a1 1 0 0 1 1-1z'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: center; }
.theme-icon { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' fill='%238b949e' viewBox='0 0 16 16'%3E%3Cpath d='M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm0 13V2a6 6 0 1 1 0 12z'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: center; }
.custom-icon { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' fill='%238b949e' viewBox='0 0 16 16'%3E%3Cpath d='M13.354.646a1.207 1.207 0 0 0-1.708 0L8.5 3.793l-.646-.647a.5.5 0 1 0-.708.708L8.293 5l-7.147 7.146a.5.5 0 0 0-.146.354v2.5a.5.5 0 0 0 .5.5h2.5a.5.5 0 0 0 .354-.146L11.5 8.207l1.146 1.147a.5.5 0 0 0 .708-.708l-.647-.646 3.147-3.146a1.207 1.207 0 0 0 0-1.708l-2-2z'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: center; }
.api-icon { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' fill='%238b949e' viewBox='0 0 16 16'%3E%3Cpath d='M3.5 11.5a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-1 0v-1a.5.5 0 0 1 .5-.5zm3 0a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-1 0v-1a.5.5 0 0 1 .5-.5zm3 0a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-1 0v-1a.5.5 0 0 1 .5-.5zm3 0a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-1 0v-1a.5.5 0 0 1 .5-.5zM3 3h10a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: center; }

/* Preview Banner */
.preview-banner {
  padding: 24px;
}

.preview-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.preview-box {
  width: 60px;
  height: 60px;
  background: var(--accent-color);
  border-radius: 12px;
  box-shadow: 0 0 20px 0 var(--accent-color);
  opacity: 0.8;
}

.preview-text {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.main-text {
  font-weight: 600;
  font-size: 18px;
  color: var(--text-primary);
}

.sub-text {
  font-size: 14px;
  color: var(--text-secondary);
}

.preview-btn {
  background: var(--accent-color);
  color: var(--text-on-accent);
  border: none;
  padding: 12px 24px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.preview-btn:hover {
  background: var(--accent-hover);
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
