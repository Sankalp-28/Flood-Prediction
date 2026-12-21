import React from 'react';
import { ProjectInfo } from '../components/ProjectInfo';
import { Disclaimer } from '../components/Disclaimer';

export const AboutProjectPage: React.FC = () => {
  return (
    <div className="space-y-8">
      <section>
        <div className="text-xs font-medium text-cyan-400 mb-1">
          Documentation &amp; Architecture
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          About FloodSense
        </h1>
        <p className="mt-1.5 text-sm text-slate-300 max-w-3xl leading-relaxed">
          Technical specification of the machine-learning flood-risk features, FastAPI inference contract, and synthetic hydrological dataset.
        </p>
      </section>

      <ProjectInfo />

      <Disclaimer />
    </div>
  );
};
