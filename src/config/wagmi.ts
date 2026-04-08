import { getDefaultConfig } from "@rainbow-me/rainbowkit"
import { http, webSocket } from "viem"
import { baseSepolia, hardhat, sepolia } from "wagmi/chains"

const isDev = import.meta.env.DEV

const ETHEREUM_SEPOLIA_RPC_URL = import.meta.env.VITE_ETHEREUM_SEPOLIA_RPC_URL
const BASE_SEPOLIA_RPC_URL = import.meta.env.VITE_BASE_SEPOLIA_RPC_URL

export const APP_URLS = {
  ENS: "https://sepolia.app.ens.domains/"
} as const

const baseTransports = {
  [sepolia.id]: webSocket(ETHEREUM_SEPOLIA_RPC_URL),
  [baseSepolia.id]: webSocket(BASE_SEPOLIA_RPC_URL)
}

const transports = isDev
  ? { [hardhat.id]: http("http://127.0.0.1:8545"), ...baseTransports }
  : baseTransports

export const wagmiConfig = getDefaultConfig({
  appName: "BasicWeb3",
  projectId: "274b012d8a8d3072c778cb84b7e55898",
  chains: isDev ? [hardhat, sepolia, baseSepolia] : [sepolia, baseSepolia],
  transports
})
