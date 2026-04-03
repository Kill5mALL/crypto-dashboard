export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id');
  const query = getQuery(event);
  const days = query.days;
  const currency = query.currency || 'usd';

  const config = useRuntimeConfig(event);
  const userApiKey = getHeader(event, 'x-user-cg-api-key');
  
  const headers: Record<string, string> = {};
  if (userApiKey) {
    headers['x-cg-demo-api-key'] = userApiKey;
  } else if (config.coingeckoApiKey) {
    headers['x-cg-demo-api-key'] = config.coingeckoApiKey as string;
  }

  try {
    if (days) {
      // Fetching market chart specifically based on timeframe
      const chartData = await $fetch(`https://api.coingecko.com/api/v3/coins/${id}/market_chart`, {
        headers,
        params: { vs_currency: currency, days }
      });
      return { type: 'chart', data: chartData };
    } else {
      // Fetching basic coin info
      const coinData = await $fetch(`https://api.coingecko.com/api/v3/coins/${id}`, {
        headers,
        params: {
          localization: true,
          tickers: false,
          community_data: false,
          developer_data: false
        }
      });
      return { type: 'info', data: coinData };
    }
  } catch (error: any) {
    throw createError({
      statusCode: error.response?.status || 500,
      statusMessage: error.message || 'Error fetching data from CoinGecko'
    });
  }
});
