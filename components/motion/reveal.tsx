"use client"

import { motion, MotionConfig } from "motion/react"

const ease = [0.22, 1, 0.36, 1] as const

// Fades content up the first time it scrolls into view.
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode
  delay?: number
  className?: string
}) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={className}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -80px 0px" }}
        transition={{ duration: 0.6, delay, ease }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  )
}
