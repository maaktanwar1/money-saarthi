// AI Agent — StatCard sub-component
import { Card, CardContent } from '../ui';
import { COLOR_MAP } from './constants';

const StatCard = ({ title, value, icon: Icon, color, subtitle }) => {
  const c = COLOR_MAP[color] || color;

  return (
    <Card className="bg-[rgba(24,24,27,0.6)] border-white/[0.08]">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-2">
          <span className="text-[11px] text-zinc-400 uppercase tracking-wider">
            {title}
          </span>
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${c}1a` }}
          >
            <Icon size={16} color={c} />
          </div>
        </div>
        <p className="text-2xl font-bold font-mono" style={{ color: c }}>{value}</p>
        {subtitle && (
          <p className="text-[11px] text-zinc-500/60 mt-1">
            {subtitle}
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default StatCard;
