'use client';
// Registers GSAP plugins exactly once and exposes the shared eases.
import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { motion } from './motion';

let registered = false;

export function registerGsap() {
  if (registered || typeof window === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, Flip);
  CustomEase.create('lux', motion.ease.lux);
  CustomEase.create('luxInOut', motion.ease.inOut);
  CustomEase.create('luxIn', motion.ease.in);
  gsap.defaults({ ease: 'lux' });
  registered = true;
}

registerGsap();

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export { gsap, ScrollTrigger, SplitText, CustomEase, Flip };
