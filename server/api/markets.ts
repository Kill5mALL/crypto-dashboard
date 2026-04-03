export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const currency = query.currency || 'usd';
  const perPage = query.perPage || 15;
  const page = query.page || 1;

  const config = useRuntimeConfig(event);
  const userApiKey = getHeader(event, 'x-user-cg-api-key');
  
  const headers: Record<string, string> = {};
  if (userApiKey) {
    headers['x-cg-demo-api-key'] = userApiKey;
  } else if (config.coingeckoApiKey) {
    headers['x-cg-demo-api-key'] = config.coingeckoApiKey as string;
  }

  try {
    const data = await $fetch(`https://api.coingecko.com/api/v3/coins/markets`, {
      headers,
      params: {
        vs_currency: currency,
        order: 'market_cap_desc',
        per_page: perPage,
        page: page,
        sparkline: true,
        price_change_percentage: '24h,7d'
      }
    });
    return data;
  } catch (error: any) {
    throw createError({
      statusCode: error.response?.status || 500,
      statusMessage: error.message || 'Error fetching data from CoinGecko'
    });
  }
});
