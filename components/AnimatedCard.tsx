import React from 'react';
import { motion, Variants } from 'framer-motion';

interface AnimatedCardProps {
    children: React.ReactNode;
}

export const AnimatedCard: React.FC<AnimatedCardProps> = ({ children }) => {
    const cardVariants: Variants = {
        offscreen: {
            y: 50,
            opacity: 0
        },
        onscreen: {
            y: 0,
            opacity: 1,
            transition: {
                type: "spring",
                bounce: 0.4,
                duration: 0.8
            }
        }
    };

    return (
        <motion.div
            className="glass-card shadow-xl rounded-lg p-6 glow-effect"
            initial="offscreen"
            whileInView="onscreen"
            viewport={{ once: true, amount: 0.1 }}
            variants={cardVariants}
        >
            {children}
        </motion.div>
    );
};
