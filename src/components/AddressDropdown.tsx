import { Button } from "@/components/ui/button"
import { wagmiConfig } from "@/config/wagmi"
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard"
import { cn } from "@/lib/utils"
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  LogOut,
  Network,
} from "lucide-react"
import { useEffect, useRef, useState } from "react"
import type { Address } from "viem"
import { useChainId, useDisconnect, useSwitchChain } from "wagmi"

type AddressDropdownProps = {
  address: Address
  displayName: string
  blockExplorerUrl: string | undefined
  isLocalNetwork: boolean
}

function shortenAddress(address: Address) {
  return address.slice(0, 6) + "..." + address.slice(-4)
}

type View = "main" | "networks"

export function AddressDropdown({
  address,
  displayName,
  blockExplorerUrl,
  isLocalNetwork,
}: AddressDropdownProps) {
  const { disconnect } = useDisconnect()
  const { isCopied, copyToClipboard } = useCopyToClipboard({ timeout: 1500 })
  const { switchChain, isPending: isSwitching } = useSwitchChain()
  const currentChainId = useChainId()

  const [open, setOpen] = useState(false)
  const [view, setView] = useState<View>("main")
  const ref = useRef<HTMLDivElement>(null)

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
        setView("main")
      }
    }
    if (open) document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [open])

  const label = displayName.startsWith("0x") ? shortenAddress(address) : displayName

  return (
    <div ref={ref} className="relative">
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          setOpen((prev) => {
            if (prev) setView("main")
            return !prev
          })
        }}
        className="gap-1.5 font-mono text-xs"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        {label}
        <ChevronDown
          className={cn("size-3.5 transition-transform duration-150", open && "rotate-180")}
        />
      </Button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-1.5 min-w-48 rounded-md border bg-popover p-1 shadow-md"
        >
          {view === "main" ? (
            <>
              {/* Copy address — always available */}
              <button
                role="menuitem"
                className="flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-xs transition-colors hover:bg-accent hover:text-accent-foreground"
                onClick={() => copyToClipboard(address)}
              >
                {isCopied ? (
                  <>
                    <Check className="size-3.5 text-green-500" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-3.5" />
                    <span>Copy Address</span>
                  </>
                )}
              </button>

              {/* View on explorer — disabled on local network, hidden if no URL */}
              {blockExplorerUrl && (
                isLocalNetwork ? (
                  <div
                    role="menuitem"
                    aria-disabled="true"
                    className="flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-xs opacity-40 cursor-not-allowed text-muted-foreground"
                  >
                    <ExternalLink className="size-3.5" />
                    <span>View on Etherscan</span>
                  </div>
                ) : (
                  <a
                    role="menuitem"
                    href={blockExplorerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-xs transition-colors hover:bg-accent hover:text-accent-foreground"
                    onClick={() => setOpen(false)}
                  >
                    <ExternalLink className="size-3.5" />
                    <span>View on Etherscan</span>
                  </a>
                )
              )}

              {/* Switch network — always available */}
              <button
                role="menuitem"
                className="flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-xs transition-colors hover:bg-accent hover:text-accent-foreground"
                onClick={() => setView("networks")}
              >
                <Network className="size-3.5" />
                <span>Switch Network</span>
                <ChevronDown className="ml-auto size-3.5 -rotate-90" />
              </button>

              <div className="my-1 h-px bg-border" />

              {/* Disconnect — always available */}
              <button
                role="menuitem"
                className="flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-xs text-destructive transition-colors hover:bg-destructive/10"
                onClick={() => {
                  disconnect()
                  setOpen(false)
                  setView("main")
                }}
              >
                <LogOut className="size-3.5" />
                <span>Disconnect</span>
              </button>
            </>
          ) : (
            <>
              {/* Network list header */}
              <button
                role="menuitem"
                className="flex w-full items-center gap-2 rounded-sm px-2.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                onClick={() => setView("main")}
              >
                <ArrowLeft className="size-3.5" />
                <span>Select Network</span>
              </button>

              <div className="my-1 h-px bg-border" />

              {/* Chain options — sourced directly from wagmiConfig */}
              {wagmiConfig.chains.map((chain) => {
                const isActive = chain.id === currentChainId
                return (
                  <button
                    key={chain.id}
                    role="menuitem"
                    disabled={isActive || isSwitching}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-xs transition-colors",
                      isActive
                        ? "cursor-default font-medium text-foreground"
                        : "hover:bg-accent hover:text-accent-foreground disabled:opacity-50"
                    )}
                    onClick={() => {
                      if (!isActive) {
                        switchChain({ chainId: chain.id })
                        setOpen(false)
                      }
                    }}
                  >
                    <span
                      className={cn(
                        "size-2 rounded-full",
                        isActive ? "bg-green-500" : "bg-muted-foreground/30"
                      )}
                    />
                    <span>{chain.name}</span>
                    {isActive && <Check className="ml-auto size-3.5 text-green-500" />}
                    {isSwitching && !isActive && (
                      <span className="ml-auto text-[10px] text-muted-foreground">switching...</span>
                    )}
                  </button>
                )
              })}
            </>
          )}
        </div>
      )}
    </div>
  )
}
