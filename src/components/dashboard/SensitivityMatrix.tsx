import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { getRankVolatility } from '@/lib/sensitivity';
import type { SensitivityScenario } from '@/types/precision';
import { cn } from '@/lib/utils';

const CANDIDATE_COLORS = ['#2563eb', '#22c55e', '#f59e0b', '#a855f7', '#ef4444'];

export function SensitivityMatrix({ matrix }: { matrix: SensitivityScenario[] }) {
  if (matrix.length === 0 || matrix[0].rankings.length === 0) return null;

  const candidates = matrix[0].rankings.map((r, i) => ({
    id: r.candidateId,
    name: r.candidateName,
    color: CANDIDATE_COLORS[i % CANDIDATE_COLORS.length],
  }));

  // Build data: one row per scenario, columns per candidate showing score
  const chartData = matrix.map((scenario) => {
    const row: Record<string, string | number> = { scenario: scenario.label };
    scenario.rankings.forEach((r) => {
      row[r.candidateName] = r.score;
    });
    return row;
  });

  return (
    <div className="space-y-6">
      {/* Score chart */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h4 className="text-sm font-medium text-muted-foreground mb-4">Score Under Different Composite Weights</h4>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis
              dataKey="scenario"
              tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }}
              angle={-30}
              textAnchor="end"
              interval={0}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }}
            />
            <Tooltip
              contentStyle={{
                background: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                fontSize: '11px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
            {candidates.map((c) => (
              <Bar key={c.id} dataKey={c.name} fill={c.color} opacity={0.8} radius={[3, 3, 0, 0]} maxBarSize={40} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Rank stability table */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h4 className="text-sm font-medium text-muted-foreground mb-4">Rank Stability Across Weight Scenarios</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 px-3 text-muted-foreground font-medium">Candidate</th>
                {matrix.map((s) => (
                  <th key={s.label} className="text-center py-2 px-2 text-muted-foreground font-medium whitespace-nowrap">
                    {s.label.split('(')[0].trim()}
                  </th>
                ))}
                <th className="text-center py-2 px-3 text-muted-foreground font-medium">Stability</th>
              </tr>
            </thead>
            <tbody>
              {candidates.map((c) => {
                const volatility = getRankVolatility(c.id, matrix);
                return (
                  <tr key={c.id} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="py-2 px-3">
                      <div className="flex items-center gap-2">
                        <div className="size-2 rounded-full shrink-0" style={{ background: c.color }} />
                        <span className="text-foreground font-medium truncate max-w-[120px]">{c.name}</span>
                      </div>
                    </td>
                    {matrix.map((s) => {
                      const rankEntry = s.rankings.find((r) => r.candidateId === c.id);
                      const rank = rankEntry?.rank ?? '-';
                      const isFirst = rank === 1;
                      return (
                        <td key={s.label} className="text-center py-2 px-2">
                          <span className={cn(
                            'inline-flex items-center justify-center size-5 rounded-full text-xs font-bold',
                            isFirst
                              ? 'bg-amber-500/20 text-amber-400'
                              : 'bg-muted text-muted-foreground'
                          )}>
                            {rank}
                          </span>
                        </td>
                      );
                    })}
                    <td className="text-center py-2 px-3">
                      <span className={cn(
                        'text-[0.6rem] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider',
                        volatility.isStable
                          ? 'bg-green-500/10 text-green-400'
                          : volatility.max - volatility.min <= 2
                          ? 'bg-amber-500/10 text-amber-400'
                          : 'bg-red-500/10 text-red-400'
                      )}>
                        {volatility.isStable ? 'Stable' : `${volatility.min}–${volatility.max}`}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
