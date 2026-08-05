"use client";

import { useState } from "react";
import styles from "./search.module.css";
import Link from "next/link";
import { Search } from "lucide-react";

type SearchResult = {
  id: string;
  date: string;
  status: string;
  patientName?: string;
  doctorName?: string;
  medications: Array<{ id: string; name: string }>;
};

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    setError("");

    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      if (!res.ok) throw new Error("Search failed");
      const data = await res.json();
      setResults(data.prescriptions || []);
    } catch (err) {
      setError("An error occurred while searching.");
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className={`${styles.container} animate-fade-in`}>
      <div className={styles.header}>
        <h1 className={styles.title}>Search Records</h1>
        <p className={styles.subtitle}>Find prescriptions by medication name, doctor, or patient.</p>
      </div>

      <form onSubmit={handleSearch} className={styles.searchBox}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g., Amoxicillin, Dr. Smith..."
          className={styles.searchInput}
        />
        <button type="submit" className={styles.searchBtn} disabled={isSearching}>
          {isSearching ? 'Searching...' : 'Search'}
        </button>
      </form>

      {error && <div className={styles.emptyState}>{error}</div>}

      {results !== null && (
        <div className={styles.resultsArea}>
          <div className={styles.resultCount}>
            Found {results.length} result{results.length === 1 ? '' : 's'} for "{query}"
          </div>

          {results.length === 0 ? (
            <div className={`${styles.emptyState} glass-panel`}>
              No records match your search criteria.
            </div>
          ) : (
            <div className={styles.prescriptionList}>
              {results.map((rx, idx) => (
                <div 
                  key={rx.id} 
                  className={`${styles.rxCard} glass-panel animate-slide-up`}
                  style={{ animationDelay: `${idx * 0.1}s` }}
                >
                  <div className={styles.rxInfo}>
                    <div className={styles.rxMain}>
                      {rx.patientName ? rx.patientName : `Dr. ${rx.doctorName}`}
                    </div>
                    <div className={styles.rxSub}>
                      {new Date(rx.date).toLocaleDateString()}
                    </div>
                    
                    <div className={styles.medsList}>
                      {rx.medications.map(med => {
                        const isMatch = med.name.toLowerCase().includes(query.toLowerCase());
                        return (
                          <span key={med.id} className={`${styles.medBadge} ${isMatch ? styles.highlight : ''}`}>
                            {med.name}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                  
                  <div className={styles.rxAction}>
                    <Link href={`/dashboard/clinical/review/${rx.id}`} className={styles.viewLink}>
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
