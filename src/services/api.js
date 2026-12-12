import { createApi, fetchBaseQuery, retry } from "@reduxjs/toolkit/query/react";

const configuredRetries = Number(import.meta.env.VITE_API_MAX_RETRIES);
const configuredCacheTime = Number(import.meta.env.VITE_API_CACHE_TIME);
const maxRetries = Number.isFinite(configuredRetries) && configuredRetries >= 0
  ? configuredRetries
  : 2;
const keepUnusedDataFor = Number.isFinite(configuredCacheTime) && configuredCacheTime >= 0
  ? configuredCacheTime
  : 60;

const rawBaseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_COINGECKO_API_URL,
});

const staggeredBaseQuery = retry(
  async (args, api, extraOptions) => {
    const result = await rawBaseQuery(args, api, extraOptions);

    if (result.error?.status === 429) {
      const retryAfterHeader = result.meta?.response?.headers.get("Retry-After");
      const retryAfterSeconds = Number(retryAfterHeader);
      const waitSeconds = Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0
        ? retryAfterSeconds
        : 5;

      await new Promise((resolve) => setTimeout(resolve, waitSeconds * 1000));
      retry.fail(result.error);
    }

    return result;
  },
  { maxRetries }
);

export const api = createApi({
  reducerPath: "api",
  baseQuery: staggeredBaseQuery,
  keepUnusedDataFor,
  endpoints: (builder) => ({
    getAllCoins: builder.query({
      query: ({ currency, order, perPage, page, ids }) => ({
        url: "/coins/markets",
        params: {
          vs_currency: currency,
          order,
          per_page: perPage,
          page,
          ...(ids ? { ids } : {}),
        },
      }),
    }),

    getTrendingCoins: builder.query({
      async queryFn(currency = "inr", _queryApi, _extraOptions, baseQuery) {
        const trendingResult = await baseQuery("/search/trending");
        if (trendingResult.error) return { error: trendingResult.error };

        const items = trendingResult.data?.coins?.map(({ item }) => item).filter(Boolean) ?? [];
        if (items.length === 0) return { data: [] };

        const ids = [...new Set(items.map((item) => item.id).filter(Boolean))];
        if (ids.length === 0) return { data: [] };

        const marketResult = await baseQuery({
          url: "/coins/markets",
          params: {
            vs_currency: currency,
            ids: ids.join(","),
            order: "market_cap_desc",
            per_page: ids.length,
            page: 1,
            sparkline: false,
            price_change_percentage: "24h",
          },
        });

        if (marketResult.error) return { error: marketResult.error };

        const marketQuotes = new Map(
          (marketResult.data ?? []).map((coin) => [coin.id, coin])
        );

        return {
          data: items.map((item) => ({
            ...item,
            market_quote: marketQuotes.get(item.id) ?? null,
          })),
        };
      },
    }),

    getSearchCoins: builder.query({
      query: (query) => ({
        url: "/search",
        params: { query },
      }),
      transformResponse: (response) => (response.coins ?? []).map((coin) => ({
        id: coin.id,
        name: coin.name,
        symbol: coin.symbol,
        market_cap_rank: coin.market_cap_rank,
        thumb: coin.thumb,
        large: coin.large,
      })),
    }),

    getCoinById: builder.query({
      query: (id) => `/coins/${encodeURIComponent(id)}`,
    }),

    getCoinMarketChart: builder.query({
      query: ({ id, currency, days }) => ({
        url: `/coins/${encodeURIComponent(id)}/market_chart`,
        params: { vs_currency: currency, days },
      }),
      extraOptions: { maxRetries: 2 },
    }),
  }),
});

export const {
  useGetAllCoinsQuery,
  useGetTrendingCoinsQuery,
  useGetSearchCoinsQuery,
  useGetCoinMarketChartQuery,
  useGetCoinByIdQuery,
} = api;
