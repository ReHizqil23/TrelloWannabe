import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Sidebar() {
  const location = useLocation();
  const currentPath = location.pathname;
  
  
  const [isDocsOpen, setIsDocsOpen] = useState(currentPath.startsWith('/docs'));

  const navItems = [
    { id: 1, label: 'Home', to: '/' },
    { id: 2, label: 'Tasks', to: '/tasks' },
    { id: 3, label: 'Dashboards', to: '/dashboards' },
    { id: 5, label: 'Chat', to: '/chat' },
    { id: 6, label: 'Goals', to: '/goals' },
    { id: 7, label: 'Whiteboards', to: '/whiteboards' },
    { id: 8, label: 'Team', to: '/team' },
  ];

  return (
    <aside className="flex h-full w-[240px] shrink-0 flex-col rounded-l-3xl bg-white pt-6 border-r border-gray-100 overflow-y-auto">
      <Link to="/" className="mb-5 flex items-center gap-2 px-6">
        <svg className="h-7 w-7 text-[#7b68ee]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14h-2V7h2v10zm5 0h-2V7h2v10z"/>
        </svg>
        <span className="text-lg font-extrabold tracking-tight text-[#2a2e34]">Trello Wannabe</span>
      </Link>

      <nav className="flex flex-col gap-1 px-4 pb-4 text-[15px] text-[#3d424a]">
        {navItems.slice(0, 3).map((item) => (
          <Link key={item.id} to={item.to} className={`flex items-center gap-3 px-2 py-2 rounded-lg transition-colors hover:text-[#7b68ee] ${currentPath === item.to ? 'font-bold text-[#7b68ee] bg-[#ece9ff]' : ''}`}>
            {item.label}
          </Link>
        ))}

        {/* dropdown for docs*/}
        <div>
          {/* Pembungkus Teks & Panah */}
          <div className={`flex items-center justify-between px-2 py-2 rounded-lg transition-colors hover:text-[#7b68ee] ${currentPath === '/docs' ? 'font-bold text-[#7b68ee]' : ''}`}>
            <Link to="/docs" className="flex-1 font-medium">Docs</Link>
            <button 
              onClick={() => setIsDocsOpen(!isDocsOpen)}
              className="p-1 text-xs text-gray-400 hover:text-gray-700 outline-none"
            >
              {isDocsOpen ? '▼' : '▶'}
            </button>
          </div>
          
          {/* main dropdown */}
          {isDocsOpen && (
            <div className="pl-4 pr-2 py-2 space-y-4 text-sm mt-1">
              {/* Spaces */}
              <div>
                <p className="text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">Spaces</p>
                <ul className="space-y-1 text-gray-600">
                  <li><Link to="/docs" className="hover:text-[#7b68ee] flex items-center gap-2"><span className="text-gray-400">•</span> Everything</Link></li>
                  <li><Link to="/docs/development" className="hover:text-[#7b68ee] flex items-center gap-2"><span className="w-4 h-4 bg-purple-500 text-white rounded text-[9px] flex items-center justify-center font-bold">D</span> Development</Link></li>
                  <li><Link to="/docs/marketing" className="hover:text-[#7b68ee] flex items-center gap-2"><span className="w-4 h-4 bg-yellow-500 text-white rounded text-[9px] flex items-center justify-center font-bold">M</span> Marketing</Link></li>
                </ul>
              </div>
              {/* Folders */}
              <div>
                <p className="text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">Folders</p>
                <ul className="space-y-1 text-gray-600">
                  <li><Link to="/docs/releases" className="hover:text-[#7b68ee] flex items-center gap-2">📁 Releases</Link></li>
                  <li><Link to="/docs/sprints" className="hover:text-[#7b68ee] flex items-center gap-2">📁 Sprints</Link></li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {navItems.slice(3).map((item) => (
          <Link key={item.id} to={item.to} className={`flex items-center gap-3 px-2 py-2 rounded-lg transition-colors hover:text-[#7b68ee] ${currentPath === item.to ? 'font-bold text-[#7b68ee] bg-[#ece9ff]' : ''}`}>
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}