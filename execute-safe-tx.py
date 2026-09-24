#!/usr/bin/env python3

import json
import os
import subprocess
import sys
import urllib.request

SAFE = "0x4806178a608875f0eF5f9ced69271FC9dFDe0A36"
RPC = "https://sepolia.base.org"
TX_HASH = "0xde42fd041126a3726efd3009e33963af8e6d4ec3cf674a5206b18cdd0a4325be"

API = (
    "https://api.safe.global/tx-service/basesep/api/v1/"
    f"multisig-transactions/{TX_HASH}/"
)

def run(cmd):
    print("\n$ " + " ".join(cmd))
    result = subprocess.run(
        cmd,
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )

    if result.stdout:
        print(result.stdout.strip())

    if result.returncode != 0:
        if result.stderr:
            print(result.stderr.strip(), file=sys.stderr)
        sys.exit(result.returncode)

    return result.stdout.strip()

print("Fetching exact Safe transaction...")
with urllib.request.urlopen(API) as response:
    tx = json.load(response)

print("\nSafe:")
print(tx["safe"])

print("Target:")
print(tx["to"])

print("Nonce:")
print(tx["nonce"])

print("SafeTxHash:")
print(tx["safeTxHash"])

print("Confirmations:")
print(f'{len(tx["confirmations"])}/{tx["confirmationsRequired"]}')

if tx["safe"] != SAFE:
    raise SystemExit(
        f"STOP: API returned unexpected Safe address:\n{tx['safe']}"
    )

if tx["nonce"] != 1:
    raise SystemExit(
        f"STOP: Expected nonce 1, got {tx['nonce']}"
    )

if len(tx["confirmations"]) < tx["confirmationsRequired"]:
    raise SystemExit("STOP: Transaction does not have enough signatures.")

# Safe requires signatures ordered by owner address.
confirmations = sorted(
    tx["confirmations"],
    key=lambda x: x["owner"].lower()
)

signatures = "0x" + "".join(
    c["signature"][2:] for c in confirmations
)

print("\nSignature owners:")
for c in confirmations:
    print("  " + c["owner"])

print("\nConstructing execTransaction calldata...")

# Safe's execTransaction ABI:
# execTransaction(
#   address to,
#   uint256 value,
#   bytes data,
#   uint8 operation,
#   uint256 safeTxGas,
#   uint256 baseGas,
#   uint256 gasPrice,
#   address gasToken,
#   address refundReceiver,
#   bytes signatures
# )

calldata = run([
    "cast",
    "calldata",
    "execTransaction(address,uint256,bytes,uint8,uint256,uint256,uint256,address,address,bytes)",
    tx["to"],
    tx["value"],
    tx["data"],
    str(tx["operation"]),
    str(tx["safeTxGas"]),
    str(tx["baseGas"]),
    str(tx["gasPrice"]),
    tx["gasToken"],
    tx["refundReceiver"],
    signatures,
])

print("\nSimulation against Base Sepolia...")
print("This is read-only. No transaction will be sent yet.")

simulation = subprocess.run(
    [
        "cast",
        "call",
        SAFE,
        calldata,
        "--rpc-url",
        RPC,
    ],
    text=True,
    stdout=subprocess.PIPE,
    stderr=subprocess.PIPE,
)

if simulation.returncode != 0:
    print("\n❌ SIMULATION FAILED")
    print(simulation.stderr.strip())
    print("\nNothing was sent.")
    print("\nThe exact Safe calldata was:")
    print(calldata)
    sys.exit(1)

print("\n✅ SIMULATION SUCCEEDED")
print(simulation.stdout.strip())

print("\nThe exact execTransaction calldata is:")
print(calldata)

print("\nNo transaction has been sent.")

if os.environ.get("EXECUTE_SAFE_TX") != "1":
    print(
        "\nTo execute this exact transaction, after reviewing the successful "
        "simulation, run:"
    )
    print("  EXECUTE_SAFE_TX=1 python3 execute-safe-tx.py")
    sys.exit(0)

private_key = os.environ.get("SAFE_EXECUTOR_PRIVATE_KEY")

if not private_key:
    raise SystemExit(
        "\nSimulation succeeded, but SAFE_EXECUTOR_PRIVATE_KEY is not set. "
        "No transaction was sent."
    )

print("\nSending Safe transaction...")

run([
    "cast",
    "send",
    SAFE,
    calldata,
    "--private-key",
    private_key,
    "--rpc-url",
    RPC,
])

print("\n✅ Safe execution transaction submitted.")
