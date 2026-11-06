import React from 'react';
import { Sparkles, Shield, Award, CheckCircle } from 'lucide-react';

interface HeroSectionProps {
  onExploreClick?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onExploreClick }) => {
  return (
    <section className="relative overflow-hidden pt-12 pb-16 md:pt-16 md:pb-20 border-b border-monochrome-200 dark:border-monochrome-800">
      {/* Background subtle monochrome noise & radial gradient */}
      <div className="absolute inset-0 bg-radial-gradient from-monochrome-100/60 dark:from-monochrome-900/40 via-transparent to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        {/* Prototype Accent: "Make it easy" handwritten wavy style badge */}
        <div className="inline-flex items-center space-x-2 mb-6">
          <span className="text-sm md:text-base font-serif italic text-monochrome-600 dark:text-monochrome-300 wave-underline px-2 tracking-wide font-medium">
            Make it easy ~
          </span>
        </div>

        {/* Primary Heading */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight font-display text-monochrome-950 dark:text-white max-w-4xl mx-auto leading-[1.08] mb-6">
          Discover Your <br className="hidden sm:inline" />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-monochrome-950 via-monochrome-700 to-monochrome-950 dark:from-white dark:via-monochrome-300 dark:to-white">
            Favourite Collection
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-base sm:text-lg md:text-xl text-monochrome-600 dark:text-monochrome-400 max-w-2xl mx-auto font-normal leading-relaxed mb-8">
          Explore our curated catalogue and discover available products. Reserve in advance for seamless, legally verified licensed counter collection.
        </p>

        {/* Feature Highlights / Trust Badges */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs sm:text-sm text-monochrome-700 dark:text-monochrome-300">
          <div className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full border border-monochrome-200 dark:border-monochrome-800 bg-white/70 dark:bg-monochrome-900/70 backdrop-blur-sm shadow-subtle">
            <Award className="w-4 h-4 text-monochrome-900 dark:text-monochrome-100" />
            <span className="font-medium">100% Authentic Brands</span>
          </div>

          <div className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full border border-monochrome-200 dark:border-monochrome-800 bg-white/70 dark:bg-monochrome-900/70 backdrop-blur-sm shadow-subtle">
            <Shield className="w-4 h-4 text-monochrome-900 dark:text-monochrome-100" />
            <span className="font-medium">State Excise Duty Paid</span>
          </div>

          <div className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full border border-monochrome-200 dark:border-monochrome-800 bg-white/70 dark:bg-monochrome-900/70 backdrop-blur-sm shadow-subtle">
            <CheckCircle className="w-4 h-4 text-monochrome-900 dark:text-monochrome-100" />
            <span className="font-medium">Quick Counter Pickup</span>
          </div>
        </div>
      </div>
    </section>
  );
};

