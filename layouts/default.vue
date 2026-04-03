<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useProfile } from '~/composables/useProfile';
import { useAuth } from '~/composables/useAuth';
import { useSettings } from '~/composables/useSettings';

import { Zap, LayoutDashboard, UserCircle, Settings, Search, LogIn } from 'lucide-vue-next';

const profile = useProfile();
const router = useRouter();
const { isAuthenticated } = useAuth();
const { t, initSettings, userApiKey } = useSettings();

onMounted(() => {
  initSettings();
});

// Search functionality
const searchQuery = ref('');
const searchResults = ref<any[]>([]);
const isSearching = ref(false);
const showResults = ref(false);
let searchTimeout: any = null;

const handleSearch = async () => {
  if (!searchQuery.value.trim()) {
    searchResults.value = [];
    showResults.value = false;
    return;
  }

  isSearching.value = true;
  showResults.value = true;

  try {
    const data = await $fetch<any>('/api/search', { 
      params: { q: searchQuery.value },
      headers: { 'x-user-cg-api-key': userApiKey.value }
    });
    searchResults.value = data.coins || [];
  } catch (e) {
    searchResults.value = [];
  }
  isSearching.value = false;
};

watch(searchQuery, () => {
  if (searchTimeout) clearTimeout(searchTimeout);
  searchTimeout = setTimeout(handleSearch, 300);
});

const navigateToCoin = (id: string) => {
  router.push(`/coin/${id}`);
  searchQuery.value = '';
  showResults.value = false;
};

// Close search on click outside
const searchContainer = ref<HTMLElement | null>(null);
if (process.client) {
  window.addEventListener('click', (e: MouseEvent) => {
    if (searchContainer.value && !searchContainer.value.contains(e.target as Node)) {
      showResults.value = false;
    }
  });
}

const initials = computed(() => {
  if (!profile.value.name) return '??';
  const parts = profile.value.name.split(' ');
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return profile.value.name.substring(0, 2).toUpperCase();
});
</script>

<template>
  <div class="layout">
    <aside class="sidebar glass-panel">
      <div class="logo">
        <Zap class="logo-icon-svg" />
        <h2>CryptoDash</h2>
      </div>
      <nav class="nav-menu">
        <NuxtLink to="/" class="nav-item" active-class="active">
          <LayoutDashboard :size="18" class="nav-icon" />
          {{ t('overview') }}
        </NuxtLink>
        <NuxtLink to="/account" class="nav-item" active-class="active">
          <UserCircle :size="18" class="nav-icon" />
          {{ t('account') }}
        </NuxtLink>
        <NuxtLink to="/settings" class="nav-item" active-class="active">
          <Settings :size="18" class="nav-icon" />
          {{ t('settings') }}
        </NuxtLink>
      </nav>
    </aside>
    <main class="main-content">
      <header class="topbar">
        <div class="search-container" ref="searchContainer">
          <div class="search-bar glass-panel" :class="{ focused: showResults && searchResults.length > 0 }">
            <Search :size="16" class="search-icon" />
            <input 
              type="text" 
              v-model="searchQuery" 
              :placeholder="t('search')" 
              @focus="showResults = searchQuery.length > 0"
            />
            <div v-if="isSearching" class="search-loader"></div>
          </div>
          
          <div v-if="showResults && searchResults.length > 0" class="search-results glass-panel">
            <div 
              v-for="coin in searchResults" 
              :key="coin.id" 
              class="search-item"
              @click="navigateToCoin(coin.id)"
            >
              <img :src="coin.thumb" :alt="coin.name" class="search-thumb" />
              <div class="search-info">
                <span class="search-name">{{ coin.name }}</span>
                <span class="search-symbol">{{ coin.symbol.toUpperCase() }}</span>
              </div>
              <span class="search-rank">#{{ coin.market_cap_rank || '?' }}</span>
            </div>
          </div>
        </div>

        <NuxtLink v-if="isAuthenticated" to="/account" class="user-profile glass-panel">
          <div class="avatar" :style="profile.avatarUrl ? `background-image: url(${profile.avatarUrl}); background-size: cover; background-position: center; border-radius: 50%;` : ''">
            <span v-if="!profile.avatarUrl" style="color: white; font-weight: 600; font-size: 14px;">{{ initials }}</span>
          </div>
        </NuxtLink>
        <NuxtLink v-else to="/login" class="login-btn text-accent">
          <LogIn :size="16" class="login-icon" />
          {{ t('account') }}
        </NuxtLink>
      </header>
      <div class="content-area">
        <slot />
      </div>
    </main>
  </div>
</template>

<style scoped>
.layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
  padding: 16px;
  gap: 24px;
}

.sidebar {
  width: 260px;
  display: flex;
  flex-direction: column;
  padding: 24px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 48px;
}

.logo-icon-svg {
  width: 32px;
  height: 32px;
  color: var(--accent-color);
  filter: drop-shadow(0 0 8px var(--accent-color));
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 8px;
  color: var(--text-secondary);
  font-weight: 500;
  transition: all 0.2s ease;
}

.nav-icon {
  font-size: 18px;
}

.nav-menu {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  position: relative;
}

.search-container {
  position: relative;
  width: 300px;
  z-index: 100;
}

.search-bar {
  padding: 10px 16px;
  display: flex;
  align-items: center;
  gap: 10px;
  border-radius: 20px;
  transition: all 0.3s ease;
  position: relative;
}

.search-icon {
  color: var(--text-secondary);
  font-size: 16px;
}

.search-bar.focused {
  border-radius: 20px 20px 0 0;
  border-bottom-color: transparent;
}

.search-bar:focus-within {
  border-color: var(--accent-color);
  box-shadow: 0 0 12px rgba(var(--accent-color), 0.2);
}

.search-bar input {
  background: transparent;
  border: none;
  color: var(--text-primary);
  width: 100%;
  outline: none;
  font-family: inherit;
  font-size: 14px;
}

.search-bar input::placeholder {
  color: var(--text-secondary);
}

.search-loader {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.1);
  border-top-color: var(--accent-color);
  border-radius: 50%;
  animation: rotate 0.8s linear infinite;
  margin-left: 8px;
}

@keyframes rotate {
  to { transform: rotate(360deg); }
}

.search-results {
  position: absolute;
  top: calc(100% - 1px);
  left: 0;
  right: 0;
  border-radius: 0 0 20px 20px;
  background: rgba(22, 27, 34, 0.95);
  backdrop-filter: blur(20px);
  padding: 8px;
  max-height: 400px;
  overflow-y: auto;
  border-top: none;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
}

.search-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 12px;
  cursor: pointer;
  transition: background 0.2s;
}

.search-item:hover {
  background: rgba(255, 255, 255, 0.05);
}

.search-thumb {
  width: 24px;
  height: 24px;
  border-radius: 50%;
}

.search-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.search-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.search-symbol {
  font-size: 11px;
  color: var(--text-secondary);
}

.search-rank {
  font-size: 10px;
  background: rgba(255, 255, 255, 0.05);
  padding: 2px 6px;
  border-radius: 4px;
  color: var(--text-secondary);
}

.user-profile {
  padding: 6px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.user-profile:hover {
  transform: scale(1.05);
}

.login-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 12px;
  background: rgba(35, 134, 54, 0.1);
  color: var(--accent-color);
  font-weight: 600;
  text-decoration: none;
  border: 1px solid var(--accent-color);
  transition: all 0.2s ease;
}

.login-icon {
  font-size: 16px;
}

.login-btn:hover {
  background: rgba(35, 134, 54, 0.2);
  transform: translateY(-2px);
}

.avatar {
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, var(--accent-color), #238636);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.content-area {
  flex: 1;
  overflow-y: auto;
  padding-right: 8px;
}

.content-area::-webkit-scrollbar {
  width: 4px;
}

.content-area::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
}
.content-area::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}
</style>
