"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useAppKit, useAppKitAccount } from "@reown/appkit/react";
import { useSendTransaction, useBalance } from "wagmi";
import { parseEther } from "viem";
import Modal from "@/components/ui/Modal";
import { CopyButton } from "@/components/ui/CopyButton";
import { useTranslation } from "react-i18next";
import { IconExternalLink } from "@/components/ui/Icons";

const EVM_ADDRESS = "0xf09bA63D240Fb5144717CdD1b8375a1025F9Fa10";

const CRYPTO = [
  { name: "Ethereum",  symbol: "ETH", address: EVM_ADDRESS,                                       deeplink: (a: string) => `ethereum:${a}`, evm: true  },
  { name: "Bitcoin",   symbol: "BTC", address: "bc1qdmwq3ekcxmk7cewvxjmru8qg4m9x9qrkmacc8a",     deeplink: (a: string) => `bitcoin:${a}`,  evm: false },
  { name: "Solana",    symbol: "SOL", address: "Erv8bUB1aB4wwYSj9Vh3HLAY3LMoLmTHQNmp6s52pxK4",  deeplink: (a: string) => `solana:${a}`,   evm: false },
  { name: "Linea",     symbol: "ETH", address: EVM_ADDRESS,                                       deeplink: (a: string) => `ethereum:${a}`, evm: true  },
  { name: "Base",      symbol: "ETH", address: EVM_ADDRESS,                                       deeplink: (a: string) => `ethereum:${a}`, evm: true  },
  { name: "BNB Chain", symbol: "BNB", address: EVM_ADDRESS,                                       deeplink: (a: string) => `ethereum:${a}`, evm: true  },
  { name: "Tron",      symbol: "TRX", address: "THd6HJYV442wtt9ji87rSCZQBnPvv6BhYq",             deeplink: (a: string) => `tron:${a}`,     evm: false },
] as const;

const AMOUNTS = ["0.001", "0.005", "0.01", "0.05"];

function EvmDonate() {
  const { t } = useTranslation();
  const { open } = useAppKit();
  const { address, isConnected } = useAppKitAccount();
  const { data: balance } = useBalance({ address: address as `0x${string}` | undefined });
  const { sendTransaction, isPending, isSuccess, isError } = useSendTransaction();
  const [amount, setAmount] = useState("0.005");

  if (!isConnected) {
    return (
      <div className="mt-4 pt-4 border-t border-glass-border flex flex-col items-center gap-3">
        <p className="text-[13px] text-zinc-500">{t("sponsors.connectToSend")}</p>
        <button
          onClick={() => open()}
          className="w-full rounded-xl border border-primary/30 bg-primary/10 px-4 py-2.5 text-sm font-semibold text-primary hover:bg-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
        >
          {t("sponsors.connectWallet")}
        </button>
      </div>
    );
  }

  return (
    <div className="mt-5 pt-5 border-t border-glass-border space-y-4">
      <div className="flex items-center justify-between px-1">
        {balance && (
          <p className="text-xs text-zinc-500 font-medium">
            {t("sponsors.balance")}: <span className="text-zinc-300 ml-1">{parseFloat(balance.formatted).toFixed(4)} {balance.symbol}</span>
          </p>
        )}
        <button onClick={() => open()} className="text-xs font-mono text-primary hover:text-primary-light transition-colors ml-auto bg-primary/10 px-2 py-0.5 rounded-md border border-primary/20">
          {address?.slice(0, 6)}...{address?.slice(-4)}
        </button>
      </div>
      
      <div className="flex gap-2 flex-wrap">
        {AMOUNTS.map((a) => (
          <button
            key={a}
            onClick={() => setAmount(a)}
            className={`flex-1 rounded-xl px-2 py-2 text-[13px] font-medium transition-all ${
              amount === a
                ? "bg-primary border border-primary text-white shadow-[0_0_15px_rgba(111,81,218,0.3)]"
                : "glass-button border border-glass-border text-zinc-400 hover:text-white"
            }`}
          >
            {a}
          </button>
        ))}
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          step="0.001"
          min="0.0001"
          className="w-24 rounded-xl glass-panel border border-glass-border px-3 py-2 text-[13px] text-white placeholder-zinc-600 focus:border-primary/50 focus:outline-none transition-all shadow-inner [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          placeholder="custom"
        />
      </div>
      
      <button
        onClick={() => sendTransaction({ to: EVM_ADDRESS as `0x${string}`, value: parseEther(amount) })}
        disabled={isPending}
        className="w-full rounded-xl bg-primary border border-primary/50 px-4 py-3 text-sm font-semibold text-white hover:bg-primary-light hover:shadow-[0_0_20px_rgba(111,81,218,0.4)] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2"
      >
        {isPending ? t("sponsors.sending") : `${t("sponsors.send")} ${amount} ETH`}
      </button>
      
      {isSuccess && <p className="text-[13px] text-emerald-400 text-center font-medium">✓ {t("sponsors.txSuccess")}</p>}
      {isError   && <p className="text-[13px] text-red-400 text-center font-medium">✗ {t("sponsors.txError")}</p>}
    </div>
  );
}

interface DonateModalProps {
  open: boolean;
  onClose: () => void;
}

export default function DonateModal({ open, onClose }: DonateModalProps) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState(0);
  const coin = CRYPTO[selected];

  return (
    <Modal open={open} onClose={onClose} title={t("sponsors.donateTitle")}>
      <div className="space-y-6">
        
        {/* Network Selection */}
        <div className="flex flex-wrap gap-2">
          {CRYPTO.map((c, i) => (
            <button
              key={c.name}
              onClick={() => setSelected(i)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition-all duration-300 ${
                selected === i
                  ? "bg-primary/20 border border-primary/40 text-primary shadow-sm"
                  : "glass-button border border-glass-border text-zinc-400 hover:text-white hover:border-white/10"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        {/* QR and Address Info */}
        <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-start rounded-[1.5rem] glass-panel border border-glass-border p-5">
          <div className="shrink-0 rounded-[1.25rem] border border-white/10 bg-white p-3 shadow-md">
            <QRCodeSVG value={coin.deeplink(coin.address)} size={110} bgColor="#ffffff" fgColor="#000000" />
          </div>
          
          <div className="flex-1 w-full min-w-0 space-y-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1">{t("sponsors.network")}</p>
              <p className="text-base font-semibold text-white flex items-center gap-2">
                {coin.name} 
                <span className="rounded-md bg-white/5 border border-white/10 px-2 py-0.5 text-[11px] font-mono text-zinc-400">
                  {coin.symbol}
                </span>
              </p>
            </div>
            
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1">{t("sponsors.address")}</p>
              <p className="text-[13px] font-mono text-zinc-300 break-all leading-relaxed bg-black/40 rounded-lg p-2.5 border border-white/5 shadow-inner">
                {coin.address}
              </p>
            </div>
            
            <div className="flex gap-2">
              <CopyButton
                textToCopy={coin.address}
                successMessage={t("sponsors.cryptoCopied")}
                className="flex-1 rounded-xl border border-glass-border glass-button px-3 py-2.5 text-[13px] font-medium text-zinc-300 hover:border-primary/30 hover:text-primary transition-colors text-center shadow-sm"
              >
                {t("common.copy")}
              </CopyButton>
              <a
                href={coin.deeplink(coin.address)}
                className="flex-1 rounded-xl border border-glass-border glass-button px-3 py-2.5 text-[13px] font-medium text-zinc-300 hover:text-white transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                {t("sponsors.openWallet")}
                <IconExternalLink className="h-3.5 w-3.5 opacity-50" />
              </a>
            </div>
          </div>
        </div>

        {/* Web3 Send Tx Section */}
        {coin.evm && <EvmDonate />}

        <p className="text-[11px] text-zinc-500 text-center font-medium mt-2">{t("sponsors.qrHint")}</p>
      </div>
    </Modal>
  );
}
