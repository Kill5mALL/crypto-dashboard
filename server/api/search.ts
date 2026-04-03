export default defineEventHandler(async (event): Promise<any> => {
  const query = getQuery(event);
  const searchTerm = query.q;

  if (!searchTerm || typeof searchTerm !== 'string') {
    return { coins: [] };
  }

  const config = useRuntimeConfig(event);
  const userApiKey = getHeader(event, 'x-user-cg-api-key');

  const headers: Record<string, string> = {};
  if (userApiKey) {
    headers['x-cg-demo-api-key'] = userApiKey;
  } else if (config.coingeckoApiKey) {
    headers['x-cg-demo-api-key'] = config.coingeckoApiKey as string;
  }

  try {
    const data: any = await $fetch(`https://api.coingecko.com/api/v3/search`, {
      headers,
      params: { query: searchTerm }
    });
    
    // CoinGecko search returns { coins: [], exchanges: [], icos: [], categories: [], nfts: [] }
    // We only care about coins for now
    return { 
      coins: (data.coins || []).slice(0, 8) // Limit to top 8 results for better UI
    };
  } catch (error: any) {
    throw createError({
      statusCode: error.response?.status || 500,
      statusMessage: error.message || 'Error fetching search results from CoinGecko'
    });
  }
});
