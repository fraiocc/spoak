"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { IconDiscord } from "./Icons";

export function DiscordButton() {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.5, duration: 0.3 }}
      className="fixed bottom-6 right-6 z-50 hidden md:block"
    >
      <Link
        href="/discord"
        className="flex h-16 w-16 items-center justify-center rounded-full glass-discord transition-all hover:scale-110 hover:shadow-[0_12px_40px_0_rgba(88,101,242,0.6)] active:scale-95"
        aria-label="Join our Discord server"
      >
        <IconDiscord className="h-8 w-8 text-white drop-shadow-md" />
      </Link>
    </motion.div>
  );
}
