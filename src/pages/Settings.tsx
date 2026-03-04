import { useCallback } from 'react';
import { useAppStore, useSettings, useMonthRecords, useAuthUser } from '../store/useAppStore';

const SYSTEM_VERSION = 'v2.0.0';

export default function Settings() {
    const user = useAuthUser();
    const settings = useSettings();
    const monthRecords = useMonthRecords();
    const setNebulaIntensity = useAppStore((state) => state.setNebulaIntensity);
    const setReduceAnimations = useAppStore((state) => state.setReduceAnimations);

    const handleExportJSON = useCallback(() => {
        const data = {
            exportDate: new Date().toISOString(),
            version: SYSTEM_VERSION,
            records: monthRecords,
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `habit-tracker-export-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }, [monthRecords]);

    const handleReset = useCallback(() => {
        if (window.confirm('¿Estás seguro? Esto eliminará todos los datos locales. Los datos en Firestore no se verán afectados.')) {
            localStorage.clear();
            window.location.reload();
        }
    }, []);

    return (
        <div className="h-full flex flex-col gap-6 animate-in fade-in duration-500">
            <header className="pb-4 border-b border-border/50">
                <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
                <p className="text-text-muted mt-1">Configuración y cuenta</p>
            </header>

            <div className="max-w-2xl mt-4 flex flex-col gap-6">
                {/* Account Info */}
                <div className="card-surface p-8">
                    <h2 className="text-xl font-semibold mb-6">Información de Cuenta</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-text-muted mb-1">Email</label>
                            <div className="p-3 bg-background border border-border rounded-md text-text-main/80">
                                {user?.email || 'usuario@ejemplo.com'}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Nebula Intensity */}
                <div className="card-surface p-8">
                    <h2 className="text-xl font-semibold mb-6">Nebula</h2>
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-text-muted mb-3">Intensidad de partículas</label>
                            <div className="flex gap-3">
                                {(['low', 'medium', 'high'] as const).map((level) => (
                                    <button
                                        key={level}
                                        onClick={() => setNebulaIntensity(level)}
                                        className={`px-5 py-2 rounded-lg border text-sm font-medium transition-colors duration-200 ${settings.nebulaIntensity === level
                                                ? 'bg-white text-black border-white'
                                                : 'bg-transparent text-text-muted border-border hover:border-white/40'
                                            }`}
                                    >
                                        {level === 'low' ? 'Baja' : level === 'medium' ? 'Media' : 'Alta'}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium">Reducir animaciones</p>
                                <p className="text-xs text-text-muted mt-0.5">Pausa la nebula y reduce movimiento</p>
                            </div>
                            <button
                                onClick={() => setReduceAnimations(!settings.reduceAnimations)}
                                className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${settings.reduceAnimations ? 'bg-white' : 'bg-border'
                                    }`}
                            >
                                <div
                                    className={`absolute top-0.5 w-5 h-5 rounded-full transition-all duration-200 ${settings.reduceAnimations
                                            ? 'left-6.5 bg-black'
                                            : 'left-0.5 bg-text-muted'
                                        }`}
                                />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Data Management */}
                <div className="card-surface p-8">
                    <h2 className="text-xl font-semibold mb-6">Datos</h2>
                    <div className="flex flex-col gap-4">
                        <button
                            onClick={handleExportJSON}
                            className="w-full py-3 px-4 rounded-lg border border-border bg-transparent text-text-main text-sm font-medium hover:bg-white/5 transition-colors duration-200 text-left"
                        >
                            Exportar datos como JSON
                        </button>
                        <button
                            onClick={handleReset}
                            className="w-full py-3 px-4 rounded-lg border border-border bg-transparent text-text-muted text-sm font-medium hover:bg-white/5 hover:text-white transition-colors duration-200 text-left"
                        >
                            Reset de datos locales
                        </button>
                    </div>
                </div>

                {/* System Info */}
                <div className="text-center py-4">
                    <p className="text-xs text-text-muted/50 tracking-widest uppercase">
                        Behavioral Optimization System — {SYSTEM_VERSION}
                    </p>
                </div>
            </div>
        </div>
    );
}
