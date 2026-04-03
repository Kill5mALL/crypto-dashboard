<template>
  <div class="crypto-list-container glass-panel">
    <div class="list-header">
      <h3>{{ t('marketTrends') }}</h3>
      <div class="controls">
        <button class="btn active">24h</button>
        <button class="btn">7d</button>
      </div>
    </div>
    
    <div v-if="pending" class="loading">{{ t('loadingMarket') }}</div>
    <div v-else-if="error" class="error">{{ t('failedLoad') }}</div>
    
    <table v-else class="crypto-table">
      <thead>
        <tr>
          <th>{{ t('asset') }}</th>
          <th>{{ t('price') }}</th>
          <th>{{ t('change24h') }}</th>
          <th>{{ t('marketCap') }}</th>
          <th>{{ t('volume24h') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="coin in coins" :key="coin.id" class="crypto-row" @click="navigateTo(`/coin/${coin.id}`)">
          <td>
            <div class="asset-info">
              <img :src="coin.image" :alt="coin.name" class="coin-icon" />
              <div class="asset-names">
                <span class="name">{{ coin.name }}</span>
                <span class="symbol">{{ coin.symbol.toUpperCase() }}</span>
              </div>
            </div>
          </td>
          <td class="price">{{ currencySign }}{{ formatPrice(coin.current_price) }}</td>
          <td :class="coin.price_change_percentage_24h >= 0 ? 'text-green' : 'text-red'">
            {{ coin.price_change_percentage_24h >= 0 ? '+' : '' }}{{ coin.price_change_percentage_24h?.toFixed(2) }}%
          </td>
          <td>{{ currencySign }}{{ formatCompact(coin.market_cap) }}</td>
          <td>{{ currencySign }}{{ formatCompact(coin.total_volume) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useCurrency } from '~/composables/useCurrency';
import { useSettings } from '~/composables/useSettings';

const { symbol } = useCurrency();
const { t } = useSettings();
const currencySign = computed(() => symbol());

const props = defineProps<{
  coins: any[]
  pending: boolean
  error: any
}>()

const formatPrice = (val: number) => {
  if (!val) return '0.00';
  return val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: val < 1 ? 6 : 2 });
}

const formatCompact = (val: number) => {
  if (!val) return '0';
  return Intl.NumberFormat('en-US', {
    notation: "compact",
    maximumFractionDigits: 2
  }).format(val);
}
</script>

<style scoped>
.crypto-list-container {
  padding: 24px;
  width: 100%;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.list-header h3 {
  font-size: 20px;
}

.controls {
  display: flex;
  gap: 8px;
  background: rgba(0, 0, 0, 0.2);
  padding: 4px;
  border-radius: 8px;
}

.btn {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s ease;
}

.btn.active, .btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: var(--text-primary);
}

.loading, .error {
  text-align: center;
  padding: 40px;
  color: var(--text-secondary);
}

.crypto-table {
  width: 100%;
  border-collapse: collapse;
}

.crypto-table th {
  text-align: left;
  padding: 12px 16px;
  color: var(--text-secondary);
  font-weight: 500;
  font-size: 14px;
  border-bottom: 1px solid var(--panel-border);
}

.crypto-row {
  transition: background-color 0.2s ease;
  cursor: pointer;
}

.crypto-row:hover {
  background-color: rgba(255, 255, 255, 0.03);
}

.crypto-row td {
  padding: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
}

.asset-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.coin-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
}

.asset-names {
  display: flex;
  flex-direction: column;
}

.name {
  font-weight: 500;
  color: var(--text-primary);
}

.symbol {
  font-size: 12px;
  color: var(--text-secondary);
  text-transform: uppercase;
}

.price {
  font-weight: 500;
}
</style>
