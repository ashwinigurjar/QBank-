import { useQuery } from '@tanstack/react-query'
import { fxApi } from '../api/fxApi'

export function useFxRates() {
  return useQuery({
    queryKey: ['fx-rates'],
    queryFn: async () => {
      const res = await fxApi.getRates()
      return res.data
    },
    refetchInterval: 10_000,
    staleTime: 5_000,
  })
}
