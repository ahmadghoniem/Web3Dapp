import { AddressDropdown } from "@/components/AddressDropdown"
import { FaucetButton } from "@/components/FaucetButton"
import { Button } from "@/components/ui/button"
import { wagmiConfig } from "@/config/wagmi"
import { getExplorerUrl } from "@/lib/utils"
import { ConnectButton } from "@rainbow-me/rainbowkit"
import { AlertTriangle, Wallet } from "lucide-react"
import type { Address } from "viem"
import { formatUnits } from "viem"
import { useBalance } from "wagmi"
import { hardhat, sepolia } from "wagmi/chains"

function BalanceBadge({ address, chainId }: { address: Address; chainId: number }) {
  const { data: balance } = useBalance({ address, chainId })
  if (!balance) return null
  const formatted = parseFloat(formatUnits(balance.value, balance.decimals)).toFixed(4)
  return (
    <span className="text-muted-foreground font-mono text-xs tabular-nums">
      {formatted} {balance.symbol}
    </span>
  )
}

export default function RainbowKitConnectButton() {
  return (
    <ConnectButton.Custom>
      {({ account, chain, openConnectModal, openChainModal, mounted }) => {
        if (!mounted) return null

        const connected = account && chain

        // ── State 1: Not connected ──────────────────────────────────────────
        if (!connected) {
          return (
            <Button size="sm" onClick={openConnectModal} className="gap-1.5 font-mono text-xs">
              <Wallet className="size-3.5" />
              Connect Wallet
            </Button>
          )
        }

        // ── State 2: Unsupported / wrong network ────────────────────────────
        if (chain.unsupported) {
          return (
            <Button
              size="sm"
              variant="destructive"
              onClick={openChainModal}
              className="animate-pulse gap-1.5 font-mono text-xs"
            >
              <AlertTriangle className="size-3.5" />
              Wrong Network
            </Button>
          )
        }

        // ── State 3 & 4: Connected (local or remote) ────────────────────────
        const isLocalNetwork = chain.id === hardhat.id
        const isOnSepolia = chain.id === sepolia.id
        const blockExplorerUrl = getExplorerUrl(chain.id, account.address, "address")
        const chainName = wagmiConfig.chains.find((c) => c.id === chain.id)?.name

        return (
          <div className="flex items-center gap-2">
            {/* Faucet only on Sepolia */}
            {isOnSepolia && <FaucetButton />}

            <div className="flex flex-col items-end gap-0.5">
              <BalanceBadge address={account.address as Address} chainId={chain.id} />
              {chainName && (
                <span className="text-muted-foreground font-mono text-[10px]">{chainName}</span>
              )}
            </div>

            <AddressDropdown
              address={account.address as Address}
              displayName={account.displayName}
              blockExplorerUrl={blockExplorerUrl === "#" ? undefined : blockExplorerUrl}
              isLocalNetwork={isLocalNetwork}
            />
          </div>
        )
      }}
    </ConnectButton.Custom>
  )
}
