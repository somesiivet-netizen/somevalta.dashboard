import React from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import CallToAction from '@/components/CallToAction';
import WelcomeMessage from '@/components/WelcomeMessage';
function HomePage() {
  const logoUrl = 'https://etodgwhcnugulpnwutgy.supabase.co/storage/v1/object/public/IMAGES/Untitled-1%20copy%20(1).png';
  return <>
      <Helmet>
        <title>SomeVaIta - Strategy & Creation</title>
        <meta name="description" content="Welcome to SomeVaIta, where we turn your ideas into reality." />
      </Helmet>
      <div className='min-h-screen flex flex-col items-center justify-center p-4 overflow-hidden relative bg-black'>
        <motion.div initial={{
        opacity: 0,
        y: -50
      }} animate={{
        opacity: 1,
        y: 0
      }} transition={{
        duration: 0.8,
        ease: 'easeOut'
      }} className='flex flex-col items-center gap-8 w-full max-w-md text-center'>
          <motion.img src={logoUrl} alt="SomeVaIta Logo" className="w-48 h-48 object-contain" initial={{
          scale: 0.5,
          opacity: 0
        }} animate={{
          scale: 1,
          opacity: 1
        }} transition={{
          duration: 0.7,
          delay: 0.2,
          type: 'spring',
          stiffness: 120
        }} />
          <div className='flex flex-col gap-2 w-full'>
            <CallToAction />
            <WelcomeMessage />
          </div>
        </motion.div>
        <Link to="/control-board" className="absolute bottom-10 right-10 px-6 py-3 bg-transparent border-2 border-primary rounded-lg text-primary font-semibold hover:bg-primary hover:text-primary-foreground transition-all duration-300 shadow-[0_0_15px_hsl(var(--primary)/0.5)] hover:shadow-[0_0_25px_hsl(var(--primary)/0.8)]">
          Control Board
        </Link>
      </div>
    </>;
}
export default HomePage;