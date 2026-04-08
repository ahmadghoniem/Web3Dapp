import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useReadCounterCount } from "@/config/generated"
import { useIsContractDeployed } from "@/hooks/useIsContractDeployed"
import { useAccount, useChainId } from "wagmi"
import { wagmiConfig } from "@/config/wagmi"
import useProcessCounterIncrement from "../hooks/useProcessCounterIncrement"
import CounterCardPlaceholder from "./CounterCardPlaceholder"
import IncrementButton from "./IncrementButton"

export default function CounterCard() {
  const { isConnected } = useAccount()
  const chainId = useChainId()
  const { isDeployed } = useIsContractDeployed()

  const chainName = wagmiConfig.chains.find((c) => c.id === chainId)?.name ?? "Unknown"

  const {
    data: count,
    isLoading,
    isError,
    error,
    refetch
  } = useReadCounterCount({
    query: {
      refetchOnWindowFocus: false,
      enabled: isDeployed
    }
  })
  useProcessCounterIncrement(refetch)

  // Show placeholder when wallet is not connected, contract not found on chain, or still checking
  if (!isConnected || !isDeployed) {
    return <CounterCardPlaceholder isConnected={isConnected} isDeployed={isDeployed} chainName={chainName} />
  }

  return (
    <Card className="w-xs justify-between">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Counter App</CardTitle>
      </CardHeader>
      <CardContent className="flex justify-around">
        <div className="flex flex-col justify-between gap-2">
          <div>
            <div className="text-center">
              {isError && <p className="max-w-prose text-red-500">{error.cause.message}</p>}
              <p className="font-mono text-6xl font-bold tabular-nums transition-all">
                {isLoading ? "0" : count?.toString()}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <IncrementButton />
      </CardFooter>
    </Card>
  )
}
