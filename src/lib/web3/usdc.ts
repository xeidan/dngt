import {
  erc20Abi,
  parseUnits,
} from "viem";
import { useWriteContract } from "wagmi";
import { USDC_ADDRESS } from "./config";

export function useUsdcTransfer() {
  const {
    writeContractAsync,
    isPending,
    error,
  } = useWriteContract();

  async function transferUsdc(
    recipient: `0x${string}`,
    amountUsdc: string,
  ) {
    const amount = parseUnits(amountUsdc, 6);

    return writeContractAsync({
      address: USDC_ADDRESS,
      abi: erc20Abi,
      functionName: "transfer",
      args: [recipient, amount],
    });
  }

  return {
    transferUsdc,
    isPending,
    error,
  };
}