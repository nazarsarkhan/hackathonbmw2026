import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import type { LeadershipArchetype } from '@/types';

const ARCHETYPE_COLORS: Record<LeadershipArchetype, string> = {
  Visionary: '#a855f7',
  Operator: '#3b82f6',
  Diplomat: '#22c55e',
  Disruptor: '#f97316',
  Stabilizer: '#94a3b8',
};

interface ArchetypeDonutProps {
  distribution: Record<LeadershipArchetype, number>;
  label?: string;
  size?: number;
}

export function ArchetypeDonut({ distribution, label, size = 160 }: ArchetypeDonutProps) {
  const data = (Object.entries(distribution) as [LeadershipArchetype, number][])
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ name, value }));

  const total = data.reduce((s, d) => s + d.value, 0);

  if (total === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-full border-2 border-dashed border-border text-muted-foreground text-xs"
        style={{ width: size, height: size }}
      >
        Empty
      </div>
    );
  }

  return (
    <div style={{ width: size, height: size }} className="relative">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={size * 0.28}
            outerRadius={size * 0.46}
            strokeWidth={1}
            stroke="transparent"
          >
            {data.map((entry) => (
              <Cell
                key={entry.name}
                fill={ARCHETYPE_COLORS[entry.name as LeadershipArchetype]}
                opacity={0.85}
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
              fontSize: '11px',
            }}
            formatter={(value, name) => [
              `${value} (${Math.round((Number(value) / total) * 100)}%)`,
              name,
            ]}
          />
        </PieChart>
      </ResponsiveContainer>
      {/* Center label */}
      {label && (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-lg font-bold text-foreground tabular-nums">{total}</span>
          <span className="text-[0.6rem] text-muted-foreground uppercase tracking-wider">{label}</span>
        </div>
      )}
    </div>
  );
}
