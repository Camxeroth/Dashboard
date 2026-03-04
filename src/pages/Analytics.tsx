import { useEffect, useMemo } from 'react';
import { useAuthUser, useMonthRecords, useCurrentDate, useAppStore } from '../store/useAppStore';
import { subscribeToMonthHabits } from '../services/firebaseService';
import { computeAdvancedMetrics } from '../utils/analytics';
import { StreakBadge } from '../components/ui/StreakBadge';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, PieChart, Pie, Cell,
    RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';

/* ── Custom Tooltips ── */
const tooltipStyle = { backgroundColor: '#111111', border: '1px solid #2a2a2a', borderRadius: '8px' };

function CustomPieTooltip({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number }> }) {
    if (!active || !payload || payload.length === 0) return null;
    return (
        <div className="px-3 py-2 rounded-lg text-sm" style={{ ...tooltipStyle, animation: 'fadeIn 200ms ease-out' }}>
            <p className="font-medium text-white">{payload[0].name}</p>
            <p className="text-gray-400">{payload[0].value} hábitos</p>
        </div>
    );
}

export default function Analytics() {
    const user = useAuthUser();
    const dateStr = useCurrentDate();
    const monthRecords = useMonthRecords();
    const setMonthRecords = useAppStore(state => state.setMonthRecords);

    const currentYearMonth = dateStr.substring(0, 7);

    useEffect(() => {
        if (!user) return;
        const unsubscribe = subscribeToMonthHabits(user.uid, currentYearMonth, (records) => {
            setMonthRecords(records);
        });
        return () => unsubscribe();
    }, [user, currentYearMonth, setMonthRecords]);

    const metrics = useMemo(() => computeAdvancedMetrics(monthRecords), [monthRecords]);

    const hasEnoughData = monthRecords.length > 0;

    const stdDevLabel = metrics.monthlyStdDev < 0.15
        ? 'Disciplina estable'
        : metrics.monthlyStdDev < 0.30 ? 'Variabilidad moderada' : 'Inconsistencia alta';

    if (!hasEnoughData) {
        return (
            <div className="h-full flex flex-col gap-6 animate-in fade-in duration-500">
                <header className="pb-4 border-b border-border/50">
                    <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
                </header>
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-text-muted mb-2">Sin datos suficientes</h2>
                        <p className="text-text-muted/60">Completa tus hábitos diarios para visualizar tus métricas aquí.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col gap-6 animate-in fade-in duration-500 pb-20">
            <header className="pb-4 border-b border-border/50">
                <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
                <p className="text-text-muted mt-1">Tu progreso en {currentYearMonth}</p>
            </header>

            {/* ── Primary KPI: Performance Global ── */}
            <div className="card-surface p-8 text-center">
                <h3 className="font-semibold text-text-muted mb-1 uppercase text-xs tracking-widest">Performance Global</h3>
                <p className="text-7xl font-bold tracking-tight">{metrics.performanceGlobal}</p>
                <p className="text-text-muted text-sm mt-2">Índice compuesto (0–100) • Hábitos 40% + Enfoque 20% + Sueño 20% + Nutrición 10% + Entreno 10%</p>
            </div>

            {/* ── Streak + Momentum Row ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="card-surface p-6 px-8">
                    <h3 className="font-semibold text-text-muted mb-2 uppercase text-xs tracking-widest">Momentum</h3>
                    <p className="text-5xl font-bold">{metrics.momentum}</p>
                </div>
                <div className="card-surface p-6 px-8 flex items-center justify-between">
                    <div>
                        <h3 className="font-semibold text-text-muted mb-2 uppercase text-xs tracking-widest">Racha Actual</h3>
                        <p className="text-5xl font-bold">{metrics.currentStreak} <span className="text-lg text-text-muted">días</span></p>
                    </div>
                    <StreakBadge streak={metrics.currentStreak} />
                </div>
                <div className="card-surface p-6 px-8">
                    <h3 className="font-semibold text-text-muted mb-2 uppercase text-xs tracking-widest">Mejor Racha</h3>
                    <p className="text-5xl font-bold">{metrics.bestStreak} <span className="text-lg text-text-muted">días</span></p>
                </div>
                <div className="card-surface p-6 px-8 relative overflow-hidden">
                    <h3 className="font-semibold text-text-muted mb-2 uppercase text-xs tracking-widest">Cumplimiento</h3>
                    <p className="text-5xl font-bold">{metrics.monthlyCompliance}%</p>
                    <div className="absolute bottom-0 left-0 h-1 bg-white/30" style={{ width: `${metrics.monthlyCompliance}%` }} />
                </div>
            </div>

            {/* ── Module Averages Row ── */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="card-surface p-5">
                    <h3 className="font-semibold text-text-muted mb-1 uppercase text-[10px] tracking-widest">Enfoque Prom.</h3>
                    <p className="text-3xl font-bold">{metrics.focusAvg}</p>
                    <p className="text-text-muted text-xs mt-1">{metrics.deepWorkPct}% Deep Work</p>
                </div>
                <div className="card-surface p-5">
                    <h3 className="font-semibold text-text-muted mb-1 uppercase text-[10px] tracking-widest">Sueño Prom.</h3>
                    <p className="text-3xl font-bold">{metrics.sleepAvg}</p>
                </div>
                <div className="card-surface p-5">
                    <h3 className="font-semibold text-text-muted mb-1 uppercase text-[10px] tracking-widest">Nutrición Prom.</h3>
                    <p className="text-3xl font-bold">{metrics.nutritionAvg}</p>
                    <p className="text-text-muted text-xs mt-1">{metrics.healthyDaysPct}% saludable</p>
                </div>
                <div className="card-surface p-5">
                    <h3 className="font-semibold text-text-muted mb-1 uppercase text-[10px] tracking-widest">Entreno Prom.</h3>
                    <p className="text-3xl font-bold">{metrics.trainingAvg}</p>
                </div>
            </div>

            {/* ── Advanced Analytics Row ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="card-surface p-6">
                    <h3 className="font-semibold text-text-muted mb-2 uppercase text-xs tracking-widest">Prob. de Ruptura</h3>
                    <p className="text-4xl font-bold">{metrics.breakProbability}%</p>
                    <p className="text-text-muted text-xs mt-1">Probabilidad estimada de ruptura mañana</p>
                </div>
                <div className="card-surface p-6">
                    <h3 className="font-semibold text-text-muted mb-2 uppercase text-xs tracking-widest">Proyección 30d</h3>
                    <p className="text-4xl font-bold">~{metrics.projectedCompliance30d}%</p>
                    <p className="text-text-muted text-xs mt-1">Si mantienes esta tendencia</p>
                </div>
                <div className="card-surface p-6">
                    <h3 className="font-semibold text-text-muted mb-2 uppercase text-xs tracking-widest">Desv. Estándar</h3>
                    <p className="text-4xl font-bold">{metrics.monthlyStdDev}</p>
                    <p className="text-text-muted text-xs mt-1">{stdDevLabel}</p>
                </div>
                <div className="card-surface p-6">
                    <h3 className="font-semibold text-text-muted mb-2 uppercase text-xs tracking-widest">Monte Carlo</h3>
                    <p className="text-2xl font-bold">{metrics.monteCarlo.perfectWeeksPct}%</p>
                    <p className="text-text-muted text-xs mt-1">semanas perfectas esperadas</p>
                    <p className="text-lg font-bold mt-2">{metrics.monteCarlo.breakIn7DaysPct}%</p>
                    <p className="text-text-muted text-xs">ruptura en 7 días</p>
                </div>
            </div>

            {/* ── Radar Chart + Module Time Series ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Radar */}
                <div className="card-surface p-6 min-h-[350px] flex flex-col">
                    <h3 className="font-semibold mb-6 tracking-wide">Perfil Conductual</h3>
                    <div className="flex-1 w-full h-full min-h-[250px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <RadarChart data={metrics.radarData}>
                                <PolarGrid stroke="#2a2a2a" />
                                <PolarAngleAxis dataKey="subject" stroke="#888888" fontSize={11} />
                                <PolarRadiusAxis domain={[0, 10]} tick={false} axisLine={false} />
                                <Radar dataKey="value" stroke="#ffffff" fill="#ffffff" fillOpacity={0.15} strokeWidth={2} />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Module Lines */}
                <div className="card-surface p-6 min-h-[350px] lg:col-span-2 flex flex-col">
                    <h3 className="font-semibold mb-6 tracking-wide">Variables Diarias</h3>
                    <div className="flex-1 w-full h-full min-h-[250px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={metrics.moduleTimeSeries}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" vertical={false} />
                                <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis domain={[0, 10]} stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: '#ffffff' }} />
                                <Line type="monotone" dataKey="focus" stroke="#ffffff" strokeWidth={2} dot={false} name="Enfoque" />
                                <Line type="monotone" dataKey="sleep" stroke="#aaaaaa" strokeWidth={2} dot={false} name="Sueño" />
                                <Line type="monotone" dataKey="nutrition" stroke="#777777" strokeWidth={1.5} dot={false} name="Nutrición" />
                                <Line type="monotone" dataKey="training" stroke="#555555" strokeWidth={1.5} dot={false} name="Entreno" />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* ── Focus Distribution + Correlation Insights ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Focus Histogram */}
                <div className="card-surface p-6 min-h-[300px] flex flex-col">
                    <h3 className="font-semibold mb-6 tracking-wide">Distribución de Enfoque</h3>
                    <div className="flex-1 w-full h-full min-h-[200px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={metrics.focusDistribution}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" vertical={false} />
                                <XAxis dataKey="range" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: '#ffffff' }} />
                                <Bar dataKey="count" fill="#ffffff" radius={[4, 4, 0, 0]} maxBarSize={50} name="Días" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Correlation Insights */}
                <div className="card-surface p-6">
                    <h3 className="font-semibold mb-6 tracking-wide">Correlaciones Automáticas</h3>
                    {metrics.correlationInsights.length > 0 ? (
                        <div className="flex flex-col gap-4">
                            {metrics.correlationInsights.map((insight, i) => (
                                <div key={i} className="border-l-2 border-white/20 pl-4">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-sm font-semibold">{insight.label}</span>
                                        <span className="text-xs text-text-muted font-mono">{insight.value}</span>
                                    </div>
                                    <p className="text-sm text-text-muted">{insight.description}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-text-muted text-sm">Registra más días con métricas para generar insights automáticos.</p>
                    )}
                </div>
            </div>

            {/* ── Existing Charts ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
                {/* Line Chart */}
                <div className="card-surface p-6 min-h-[350px] lg:col-span-2 flex flex-col">
                    <h3 className="font-semibold mb-6 tracking-wide">Progreso Acumulado</h3>
                    <div className="flex-1 w-full h-full min-h-[250px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={metrics.cumulativeProgress}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" vertical={false} />
                                <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: '#ffffff' }} />
                                <Line type="monotone" dataKey="total" stroke="#ffffff" strokeWidth={2} dot={{ fill: '#ffffff', strokeWidth: 2, r: 3 }} activeDot={{ r: 5 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Pie Chart */}
                <div className="card-surface p-6 min-h-[350px] flex flex-col">
                    <h3 className="font-semibold mb-6 tracking-wide">Estado Mensual</h3>
                    <div className="flex-1 w-full h-full min-h-[250px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={metrics.pieData} innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value" nameKey="name" stroke="none">
                                    {metrics.pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.fill} />
                                    ))}
                                </Pie>
                                <Tooltip content={<CustomPieTooltip />} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Bar Chart */}
                <div className="card-surface p-6 min-h-[400px] lg:col-span-3 flex flex-col">
                    <h3 className="font-semibold mb-6 tracking-wide">Cumplimiento por Hábito</h3>
                    <div className="flex-1 w-full h-full min-h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={metrics.complianceByHabit} margin={{ top: 20, right: 30, left: 0, bottom: 40 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" vertical={false} />
                                <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} angle={-45} textAnchor="end" height={80} />
                                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip cursor={{ fill: '#222222', opacity: 0.4 }} contentStyle={tooltipStyle} itemStyle={{ color: '#ffffff' }} />
                                <Bar dataKey="completed" fill="#ffffff" radius={[4, 4, 0, 0]} maxBarSize={60} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(4px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
}
