'use client'
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, BarChart2, CheckSquare, Settings, Layers } from 'lucide-react';
import styles from './Sidebar.module.css';

const navItems = [
  { href: '/dashboard', label: 'Home', icon: Home },
  { href: '/polls', label: 'All Polls', icon: CheckSquare },
  { href: '/analytics', label: 'Analytics', icon: BarChart2 },
];

export function Sidebar() {
  const pathname = usePathname();
  const currentPath = pathname || '/dashboard';

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <Layers className={styles.logoIcon} />
        <span>PulseGrid</span>
      </div>

      <nav className={styles.nav}>
        {navItems.map((item) => {
          const isActive = currentPath === item.href || currentPath.startsWith(item.href + '/');
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className={`${styles.navItem} ${isActive ? styles.active : ''}`}>
              <Icon size={20} className={styles.icon} />
              <span>{item.label}</span>
              {isActive && <div className={styles.activeIndicator} />}
            </Link>
          );
        })}
      </nav>

      <div className={styles.bottom}>
        <Link href="/settings" className={styles.navItem}>
          <Settings size={20} className={styles.icon} />
          <span>Workspace Settings</span>
        </Link>
      </div>
    </aside>
  );
}
