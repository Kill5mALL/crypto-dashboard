<template>
  <div class="dashboard-page">
    <div class="header-section">
      <div>
        <h1 class="page-title">{{ t('marketOverview') }}</h1>
        <p class="page-subtitle">{{ t('trackTop') }}</p>
      </div>
      <div class="actions">
        <select class="currency-select glass-panel" :value="currency" @change="onCurrencyChange">
          <option value="usd">$ USD</option>
          <option value="rub">₽ RUB</option>
          <option value="uah">₴ UAH</option>
        </select>
      </div>
    </div>
    
    <div class="overview-cards">
      <div class="stat-card glass-panel">
        <div class="card-header">
          <BarChart3 :size="20" class="card-icon text-blue" />
          <span class="label">{{ t('marketCap') }}</span>
        </div>
        <div class="value-row">
          <span class="value">{{ currencySign }}2.4T</span>
          <span class="change text-green">+2.4%</span>
        </div>
      </div>
      <div class="stat-card glass-panel">
        <div class="card-header">
          <Activity :size="20" class="card-icon text-orange" />
          <span class="label">{{ t('volume24h') }}</span>
        </div>
        <div class="value-row">
          <span class="value">{{ currencySign }}64.2B</span>
          <span class="change text-red">-1.2%</span>
        </div>
      </div>
      <div class="stat-card glass-panel">
        <div class="card-header">
          <PieChart :size="20" class="card-icon text-purple" />
          <span class="label">{{ t('dominance') }}</span>
        </div>
        <div class="value-row">
          <span class="value">52.4%</span>
        </div>
      </div>
    </div>

    <div class="market-list">
      <CryptoList :coins="coins || []" :pending="pending" :error="error" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useFetch } from '#app';
import { computed } from 'vue';
import { useCurrency } from '~/composables/useCurrency';
import { useSettings } from '~/composables/useSettings';

const { currency, setCurrency, symbol } = useCurrency();
const { userApiKey, t } = useSettings();

const onCurrencyChange = (e: Event) => {
  setCurrency((e.target as HTMLSelectElement).value);
};

const currencySign = computed(() => symbol());

// Re-fetch when currency changes
const { data: coins, pending, error } = useFetch<any[]>('/api/markets', {
  params: { perPage: 15, currency: currency },
  headers: computed(() => ({
    'x-user-cg-api-key': userApiKey.value
  }))
});
</script>

<style scoped>
.dashboard-page {
  display: flex;
  flex-direction: column;
  gap: 32px;
  padding-bottom: 40px;
}

.header-section {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.page-title {
  font-size: 28px;
  margin-bottom: 4px;
}

.page-subtitle {
  color: var(--text-secondary);
  margin: 0;
}

.currency-select {
  padding: 10px 16px;
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  background: var(--panel-bg);
  color: var(--text-primary);
  font-weight: 600;
  font-size: 14px;
  font-family: inherit;
  cursor: pointer;
  outline: none;
  transition: all 0.2s ease;
  appearance: none;
  -webkit-appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%238b949e' viewBox='0 0 16 16'%3E%3Cpath d='M8 11L3 6h10z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  padding-right: 32px;
}

.currency-select:hover {
  border-color: var(--accent-color);
}

.currency-select:focus {
  border-color: var(--accent-color);
  box-shadow: 0 0 0 1px var(--accent-color);
}

.currency-select option {
  background: #161b22;
  color: var(--text-primary);
}

.overview-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
}

.stat-card {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  border-color: rgba(255, 255, 255, 0.15);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
}

.card-icon {
  font-size: 20px;
}

.label {
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.value-row {
  display: flex;
  align-items: baseline;
  gap: 12px;
}

.value {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary);
}

.change {
  font-size: 14px;
  font-weight: 500;
  padding: 4px 8px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 6px;
}
</style>
