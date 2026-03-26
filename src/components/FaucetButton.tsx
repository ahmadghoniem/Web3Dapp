import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Droplets } from "lucide-react"

const SEPOLIA_FAUCET_URL = "https://cloud.google.com/application/web3/faucet/ethereum/sepolia"

export function FaucetButton() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          asChild
          className="gap-1.5 font-mono text-xs"
        >
          <a href={SEPOLIA_FAUCET_URL} target="_blank" rel="noopener noreferrer">
            <Droplets className="size-3.5 text-blue-400" />
            Get Sepolia ETH
          </a>
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">
        Opens Google's Sepolia faucet in a new tab
      </TooltipContent>
    </Tooltip>
  )
}
