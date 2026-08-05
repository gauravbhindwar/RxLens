"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import styles from "./dashboard.module.css";
import { LogOut, Home, Search, Upload } from "lucide-react";
import { usePathname } from "next/navigation";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session } = useSession();
  const pathname = usePathname();

  const isClinical = (session?.user as any)?.accountType === "CLINICAL";

  return (
    <div className={styles.container}>
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          <span className="glow-text">RxLens</span>
        </div>
        
        <nav className={styles.nav}>
          {isClinical ? (
            <>
              <Link 
                href="/dashboard/clinical" 
                className={`${styles.navLink} ${pathname === "/dashboard/clinical" ? styles.active : ""}`}
              >
                <Home size={18} />
                Dashboard
              </Link>
              <Link 
                href="/dashboard/clinical/prescriptions/new" 
                className={`${styles.navLink} ${pathname.includes("/new") ? styles.active : ""}`}
              >
                <Upload size={18} />
                Upload Prescription
              </Link>
              <Link 
                href="/dashboard/search" 
                className={`${styles.navLink} ${pathname.includes("/search") ? styles.active : ""}`}
              >
                <Search size={18} />
                Search Records
              </Link>
            </>
          ) : (
            <>
              <Link 
                href="/dashboard/personal" 
                className={`${styles.navLink} ${pathname === "/dashboard/personal" ? styles.active : ""}`}
              >
                <Home size={18} />
                My Records
              </Link>
              <Link 
                href="/dashboard/search" 
                className={`${styles.navLink} ${pathname.includes("/search") ? styles.active : ""}`}
              >
                <Search size={18} />
                Search
              </Link>
            </>
          )}
        </nav>

        <div className={styles.userProfile}>
          <div className={styles.userInfo}>
            <span className={styles.userName}>{session?.user?.name}</span>
            <span className={styles.userRole}>
              {(session?.user as any)?.role?.toLowerCase() || 'User'}
            </span>
          </div>
          <button onClick={() => signOut({ callbackUrl: '/' })} className={styles.logoutBtn}>
            <LogOut size={16} style={{ display: 'inline', marginRight: '8px' }} />
            Sign Out
          </button>
        </div>
      </aside>

      <main className={styles.main}>
        {children}
      </main>
    </div>
  );
}
