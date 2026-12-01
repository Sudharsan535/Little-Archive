import { Link } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { GameLayout } from '../components/layout/GameLayout';
import { GamePanel } from '../components/ui/GamePanel';

interface ChamberSoonPageProps {
  sector: string;
  title: string;
  description: string;
}

export function ChamberSoonPage({ sector, title, description }: ChamberSoonPageProps) {
  return (
    <GameLayout zoneLabel={sector}>
      <div className="mx-auto max-w-2xl py-8">
        <GamePanel dialogue hudLabel="CHAMBER LOCKED // NEXT STAGE" accent="blush" className="p-8 text-center">
          <Sparkles className="mx-auto h-7 w-7 text-[#E9A7C8]" />
          <h1 className="mt-4 font-serif text-4xl font-medium text-[#F1E8D5]">{title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-[#F1E8D5]/75">{description}</p>
          <Link
            to="/dashboard"
            className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#8DEBFF]/40 bg-[#19152E] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-[#8DEBFF] transition-colors hover:border-[#8DEBFF]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Sanctuary
          </Link>
        </GamePanel>
      </div>
    </GameLayout>
  );
}

export default ChamberSoonPage;
