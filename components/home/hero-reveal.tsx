"use client"

import { motion, MotionConfig, type Variants } from "motion/react"

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
}

const ease = [0.22, 1, 0.36, 1] as const

const item: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
}

// The headline and intro only slide, so they are readable before JavaScript loads.
const slide: Variants = {
  hidden: { y: 14 },
  show: { y: 0, transition: { duration: 0.7, ease } },
}

// Staggered fade-up for the hero text. Respects the "reduce motion" system setting.
export function HeroReveal({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div variants={container} initial="hidden" animate="show">
        {children}
      </motion.div>
    </MotionConfig>
  )
}

export function HeroRevealItem({
  children,
  fade = true,
}: {
  children: React.ReactNode
  fade?: boolean
}) {
  return <motion.div variants={fade ? item : slide}>{children}</motion.div>
}
