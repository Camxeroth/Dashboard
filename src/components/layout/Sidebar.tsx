import { memo } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, BarChart2, Settings } from 'lucide-react';
import clsx from 'clsx';

const NAV_ITEMS = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/analytics', label: 'Analytics', icon: BarChart2 },
    { path: '/settings', label: 'Settings', icon: Settings },
];

function SidebarComponent() {
    return (
        <aside className="w-20 lg:w-64 h-full border-r border-border bg-surface/80 backdrop-blur-md flex flex-col justify-between py-8 transition-all duration-300">
            <div className="px-4">
                <h1 className="hidden lg:block text-2xl font-bold text-center tracking-widest text-white/80 mb-10">
                    HABIT TRACKER
                </h1>
                <h1 className="lg:hidden text-2xl font-bold text-center text-white/80 mb-10">
                    HT
                </h1>

                <nav className="flex flex-col gap-4">
                    {NAV_ITEMS.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                clsx(
                                    'flex items-center gap-4 px-3 py-3 rounded-lg transition-colors group',
                                    isActive
                                        ? 'bg-white/10 text-white'
                                        : 'text-text-muted hover:bg-white/5 hover:text-white'
                                )
                            }
                        >
                            <item.icon className="w-5 h-5 shrink-0" />
                            <span className="hidden lg:block font-medium tracking-wide">
                                {item.label}
                            </span>
                        </NavLink>
                    ))}
                </nav>
            </div>

            <div className="px-4 text-center lg:text-left">
                <div className="hidden lg:block text-xs text-text-muted/50 mt-auto tracking-wider">
                    Behavioral Optimization System
                </div>
            </div>
        </aside>
    );
}

const Sidebar = memo(SidebarComponent);
export default Sidebar;
