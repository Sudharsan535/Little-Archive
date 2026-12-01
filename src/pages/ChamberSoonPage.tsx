import { Link } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { ArchiveLayout } from '../components/layout/ArchiveLayout';

interface ChamberSoonPageProps {
  sector: string;
  title: string;
  description: string;
}

export function ChamberSoonPage({ title, description }: ChamberSoonPageProps) {
  return (
    <ArchiveLayout>
      <div className="mx-auto max-w-xl py-10">
        <div className="editorial-card rounded-3xl p-8 text-center">
          <Sparkles className="mx-auto h-7 w-7 text-zinc-400" />
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
            {description}
          </p>
          <Link
            to="/dashboard"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>
      </div>
    </ArchiveLayout>
  );
}

export default ChamberSoonPage;
