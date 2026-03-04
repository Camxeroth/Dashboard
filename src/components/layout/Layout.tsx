import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

export default function Layout() {
    return (
        <div className="flex h-screen w-full overflow-hidden bg-background text-text-main">
            <Sidebar />
            <main className="flex-1 overflow-y-auto w-full relative">
                <div className="absolute inset-0 max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
