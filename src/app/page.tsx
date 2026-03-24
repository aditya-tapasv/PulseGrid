'use client'
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import styles from "./page.module.css";
import { Button } from "@/components/ui/Button";

export default function Home() {
  return (
    <main className={styles.main}>
      <div className={styles.hero}>
        <div className={styles.badge}>Decision Intelligence Layer</div>
        <h1 className={styles.title}>
          Stop guessing. <br />
          <span className="text-gradient">Start deciding.</span>
        </h1>
        <p className={styles.subtitle}>
          PulseGrid helps PMs, Designers, and Developers compare AI outputs,
          vote with role-aware weighting, and align faster.
        </p>
        
        <div className={styles.actions}>
          <Link href="/login" passHref>
            <Button size="lg" className={styles.cta}>
              Enter Workspace <ArrowRight size={18} />
            </Button>
          </Link>
        </div>
      </div>

      <div className={styles.floatingCards}>
        {/* Decorative elements representing AI Outputs and Votes */}
        <div className={`${styles.decoCard} ${styles.card1}`}>
          <div className={styles.mockHeader}>
            <div className={styles.mockAvatar} />
            <div className={styles.mockText} />
          </div>
          <div className={styles.mockBar} style={{ width: '80%' }} />
          <div className={styles.mockBar} style={{ width: '60%', opacity: 0.5 }} />
        </div>

        <div className={`${styles.decoCard} ${styles.card2}`}>
          <div className={styles.mockTimer}>4h 12m remaining</div>
          <div className={styles.mockProgress} />
        </div>
      </div>
    </main>
  );
}
