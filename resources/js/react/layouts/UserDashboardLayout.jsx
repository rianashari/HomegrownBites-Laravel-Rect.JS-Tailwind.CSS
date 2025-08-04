import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import MainLayout from './MainLayout';

const UserDashboardLayout = () => {
  const location = useLocation();

  const navigation = [
    { name: 'Personal Data', to: '/user/profile', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
    { name: 'Transaction History', to: '/user/orders', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01' },
    { name: 'Address List', to: '/user/addresses', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  ];

  return (
    <MainLayout showUserSidebar={true}>
      <div className="flex">
        <aside className="w-1/4 pr-8">
          <nav className="space-y-1">
            {navigation.map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <Link
                  key={item.name}
                  to={item.to}
                  className={`
                    ${isActive
                      ? 'bg-green-100 border-green-600 text-green-700'
                      : 'border-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900'}
                    group border-l-4 px-3 py-2 flex items-center text-sm font-medium
                  `}
                >
                  <svg
                    className={`
                      ${isActive
                        ? 'text-green-500'
                        : 'text-gray-400 group-hover:text-gray-500'}
                      -ml-1 mr-3 flex-shrink-0 h-6 w-6
                    `}
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={item.icon} />
                  </svg>
                  <span className="truncate">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </aside>
        <main className="w-3/4">
          <Outlet />
        </main>
      </div>
    </MainLayout>
  );
};

export default UserDashboardLayout;