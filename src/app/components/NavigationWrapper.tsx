import { useNavigate, useLocation } from 'react-router'
import { motion, AnimatePresence } from 'motion/react'
import { ReactNode } from 'react'

// Page transition wrapper
export function PageTransition({ children }: { children: ReactNode }) {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -16 }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}

// Hook to inject click handlers into the page after render
export function useNavigation() {
  const navigate = useNavigate()
  return { navigate }
}
