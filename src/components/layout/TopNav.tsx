import { Bell, Search, User } from 'lucide-react';
import styles from './TopNav.module.css';

interface TopNavProps {
  userName?: string;
  userRole?: string;
}

export function TopNav({ userName = 'You', userRole = 'Member' }: TopNavProps) {
  return (
    <header className={styles.header}>
      <div className={styles.searchContainer}>
        <Search size={18} className={styles.searchIcon} />
        <input type="text" placeholder="Search polls or decisions..." className={styles.searchInput} />
      </div>
      
      <div className={styles.actions}>
        <button className={styles.iconBtn}>
          <Bell size={20} />
        </button>
        
        <div className={styles.profile}>
          <div className={styles.avatar}>
            <User size={18} />
          </div>
          <div className={styles.details}>
            <span className={styles.name}>{userName}</span>
            <span className={styles.role}>{userRole}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
