<template>
  <div class="coin-page">
    <!-- Top Bar -->
    <div class="coin-topbar">
      <NuxtLink to="/" class="back-link">&larr; {{ t('backToDashboard') }}</NuxtLink>
      <select class="currency-select glass-panel" :value="currency" @change="onCurrencyChange">
        <option value="usd">$ USD</option>
        <option value="rub">₽ RUB</option>
        <option value="uah">₴ UAH</option>
      </select>
    </div>

    <div v-if="infoPending" class="loading glass-panel">{{ t('loadingCoin') }}</div>
    <div v-else-if="infoError" class="error glass-panel">
      <p>{{ t('failedCoin') }}</p>
      <button class="retry-btn" @click="loadCoinInfo">{{ t('retry') }}</button>
    </div>

    <template v-else-if="coinInfo">
      <!-- Coin Header -->
      <div class="glass-panel coin-header">
        <div class="coin-identity">
          <img :src="coinInfo.image?.large" :alt="coinInfo.name" class="coin-logo" />
          <div>
            <h1 class="coin-name">{{ coinInfo.localization?.name?.[language] || coinInfo.name }}</h1>
            <span class="coin-symbol">{{ coinInfo.symbol?.toUpperCase() }}</span>
            <span class="coin-rank">#{{ coinInfo.market_cap_rank }}</span>
          </div>
        </div>
        <div class="price-block">
          <span class="current-price">{{ currencySign }}{{ formatPrice(coinInfo.market_data?.current_price?.[currency]) }}</span>
          <span 
            class="price-change"
            :class="(coinInfo.market_data?.price_change_percentage_24h ?? 0) >= 0 ? 'text-green' : 'text-red'"
          >
            {{ (coinInfo.market_data?.price_change_percentage_24h ?? 0) >= 0 ? '+' : '' }}{{ coinInfo.market_data?.price_change_percentage_24h?.toFixed(2) }}%
          </span>
        </div>
      </div>

      <!-- Chart Section -->
      <div class="glass-panel chart-section">
        <div class="chart-header">
          <h3>{{ t('priceChart') }}</h3>
          <div class="timeframe-btns">
            <button 
              v-for="tf in timeframes" 
              :key="tf.value" 
              :class="['tf-btn', { active: selectedTimeframe === tf.value }]"
              @click="changeTimeframe(tf.value)"
            >
              {{ tf.label }}
            </button>
          </div>
        </div>
        <div v-if="chartPending" class="chart-loading">{{ t('loadingCoin') }}</div>
        <PriceChart 
          v-else-if="chartPrices.length"
          :prices="chartPrices"
          :is-positive="chartIsPositive" 
        />
      </div>

      <!-- Stats Grid -->
      <div class="stats-grid">
        <div class="glass-panel stat-card">
          <span class="stat-label">{{ t('marketCap') }}</span>
          <span class="stat-value">{{ currencySign }}{{ formatCompact(coinInfo.market_data?.market_cap?.[currency]) }}</span>
        </div>
        <div class="glass-panel stat-card">
          <span class="stat-label">{{ t('volume24h') }}</span>
          <span class="stat-value">{{ currencySign }}{{ formatCompact(coinInfo.market_data?.total_volume?.[currency]) }}</span>
        </div>
        <div class="glass-panel stat-card">
          <span class="stat-label">{{ t('circulatingSupply') }}</span>
          <span class="stat-value">{{ formatCompact(coinInfo.market_data?.circulating_supply) }}</span>
        </div>
        <div class="glass-panel stat-card">
          <span class="stat-label">{{ t('ath') }}</span>
          <span class="stat-value">{{ currencySign }}{{ formatPrice(coinInfo.market_data?.ath?.[currency]) }}</span>
        </div>
      </div>

      <!-- Additional Info -->
      <div class="glass-panel info-section">
        <h3>{{ t('about') }} {{ coinInfo.name }}</h3>
        <div v-if="coinInfo.description?.[language] || coinInfo.description?.en" class="coin-desc" v-html="truncatedDescription"></div>
        <p v-else class="no-desc">{{ t('noDescription') }}</p>
        <button v-if="(coinInfo.description?.[language] || coinInfo.description?.en)?.length > 400" class="read-more" @click="showFullDesc = !showFullDesc">
          {{ showFullDesc ? t('showLess') : t('readMore') }}
        </button>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useCurrency } from '~/composables/useCurrency';
import { useSettings } from '~/composables/useSettings';
import { cryptoOverrides } from '~/utils/cryptoTranslations';

const route = useRoute();
const coinId = route.params.id as string;
const { currency, setCurrency, symbol } = useCurrency();
const { t, language, userApiKey } = useSettings();
const currencySign = computed(() => symbol());

const onCurrencyChange = (e: Event) => {
  setCurrency((e.target as HTMLSelectElement).value);
};

const timeframes = [
  { label: '1D', value: '1' },
  { label: '7D', value: '7' },
  { label: '1M', value: '30' },
];
const selectedTimeframe = ref('7');
const showFullDesc = ref(false);

const coinInfo = ref<any>(null);
const infoPending = ref(true);
const infoError = ref(false);

const loadCoinInfo = async () => {
  infoPending.value = true;
  infoError.value = false;
  try {
    const res = await $fetch<any>(`/api/coin/${coinId}`, {
      headers: { 'x-user-cg-api-key': userApiKey.value }
    });
    coinInfo.value = res?.data || null;
  } catch (e) {
    infoError.value = true;
  }
  infoPending.value = false;
};

// Fetch chart data
const chartPrices = ref<number[][]>([]);
const chartPending = ref(true);

const fetchChart = async (days: string) => {
  chartPending.value = true;
  try {
    const res = await $fetch<any>(`/api/coin/${coinId}`, { 
      params: { days, currency: currency.value },
      headers: { 'x-user-cg-api-key': userApiKey.value }
    });
    chartPrices.value = res.data?.prices || [];
  } catch (e) {
    chartPrices.value = [];
  }
  chartPending.value = false;
};

const chartIsPositive = computed(() => {
  if (chartPrices.value.length < 2) return true;
  return chartPrices.value[chartPrices.value.length - 1][1] >= chartPrices.value[0][1];
});

const changeTimeframe = (tf: string) => {
  selectedTimeframe.value = tf;
  fetchChart(tf);
};

// Initial load
loadCoinInfo().then(() => {
  if (coinInfo.value) fetchChart(selectedTimeframe.value);
});

watch(currency, () => {
  fetchChart(selectedTimeframe.value);
});

const truncatedDescription = computed(() => {
  // Check overrides first
  const override = cryptoOverrides[coinId]?.[language.value];
  if (override) {
    if (showFullDesc.value || override.length <= 400) return override;
    return override.substring(0, 400) + '...';
  }

  // Fallback to API description
  const desc = coinInfo.value?.description?.[language.value] || coinInfo.value?.description?.en || '';
  if (showFullDesc.value || desc.length <= 400) return desc;
  return desc.substring(0, 400) + '...';
});

const formatPrice = (val: number) => {
  if (!val) return '0.00';
  return val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: val < 1 ? 6 : 2 });
};

const formatCompact = (val: number) => {
  if (!val) return '0';
  return Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 2
  }).format(val);
};
</script>

<style scoped>
.coin-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding-bottom: 40px;
}

.back-link {
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  transition: color 0.2s;
}

.back-link:hover {
  color: var(--text-primary);
}

.coin-topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.currency-select {
  padding: 8px 14px;
  border: 1px solid var(--panel-border);
  border-radius: 10px;
  background: var(--panel-bg);
  color: var(--text-primary);
  font-weight: 600;
  font-size: 13px;
  font-family: inherit;
  cursor: pointer;
  outline: none;
  transition: all 0.2s ease;
  appearance: none;
  -webkit-appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%238b949e' viewBox='0 0 16 16'%3E%3Cpath d='M8 11L3 6h10z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  padding-right: 28px;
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

.loading, .error {
  text-align: center;
  padding: 60px;
  color: var(--text-secondary);
  font-size: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.error p {
  margin: 0;
}

.retry-btn {
  padding: 10px 24px;
  border: 1px solid var(--accent-color);
  border-radius: 10px;
  background: rgba(35, 134, 54, 0.1);
  color: var(--accent-color);
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.retry-btn:hover {
  background: rgba(35, 134, 54, 0.2);
  transform: translateY(-2px);
}

/* Coin Header */
.coin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 28px 32px;
}

.coin-identity {
  display: flex;
  align-items: center;
  gap: 16px;
}

.coin-logo {
  width: 48px;
  height: 48px;
  border-radius: 50%;
}

.coin-name {
  margin: 0;
  font-size: 28px;
}

.coin-symbol {
  font-size: 14px;
  color: var(--text-secondary);
  font-weight: 500;
  margin-right: 8px;
}

.coin-rank {
  font-size: 12px;
  padding: 3px 8px;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 6px;
  color: var(--text-secondary);
  font-weight: 600;
}

.price-block {
  text-align: right;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.current-price {
  font-size: 32px;
  font-weight: 700;
}

.price-change {
  font-size: 16px;
  font-weight: 600;
}

/* Chart Section */
.chart-section {
  padding: 24px 28px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.chart-header h3 {
  margin: 0;
  font-size: 18px;
}

.timeframe-btns {
  display: flex;
  gap: 4px;
  background: rgba(0, 0, 0, 0.2);
  padding: 4px;
  border-radius: 8px;
}

.tf-btn {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  padding: 6px 14px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  font-size: 13px;
  transition: all 0.2s ease;
}

.tf-btn.active, .tf-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: var(--text-primary);
}

.chart-loading {
  text-align: center;
  padding: 80px;
  color: var(--text-secondary);
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.stat-card {
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: transform 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
}

.stat-label {
  font-size: 13px;
  color: var(--text-secondary);
  font-weight: 500;
}

.stat-value {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
}

/* Info Section */
.info-section {
  padding: 28px 32px;
}

.info-section h3 {
  margin: 0 0 16px 0;
  font-size: 18px;
}

.info-section p {
  color: var(--text-secondary);
  line-height: 1.7;
  font-size: 14px;
  margin: 0;
}

.no-desc {
  color: var(--text-secondary);
  font-style: italic;
}

.read-more {
  background: transparent;
  border: none;
  color: var(--accent-color);
  font-weight: 600;
  cursor: pointer;
  padding: 0;
  margin-top: 8px;
  font-size: 14px;
  transition: opacity 0.2s;
}

.read-more:hover {
  opacity: 0.8;
}
</style>
