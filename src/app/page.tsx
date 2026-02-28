"use client";

import { useState, useEffect } from "react";
import { getEntries, createEntry, deleteEntry } from "./actions";

interface FormEntry {
  id: string; // Changed to string to match Prisma UUID
  name: string;
  subject: string;
  message: string;
  createdAt: Date;
}

export default function Home() {
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [entries, setEntries] = useState<FormEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Step 7: Fetching from Database on mount
  useEffect(() => {
    const fetchEntries = async () => {
      const data = await getEntries();
      // @ts-ignore - mapping Prisma Date to local state
      setEntries(data);
      setIsLoading(false);
    };
    fetchEntries();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !subject || !message) return;

    // Step 7: Saving to Supabase via Server Action
    const result = await createEntry(name, subject, message);

    if (result.success) {
      // Refresh local list
      const updatedData = await getEntries();
      // @ts-ignore
      setEntries(updatedData);

      // Reset form
      setName("");
      setSubject("");
      setMessage("");
    }
  };

  const handleDelete = async (id: string) => {
    const result = await deleteEntry(id);
    if (result.success) {
      const updatedData = await getEntries();
      // @ts-ignore
      setEntries(updatedData);
    }
  };

  return (
    <main className="min-h-screen p-8 max-w-2xl mx-auto font-sans bg-[#fafafa] dark:bg-[#0a0a0a] text-[#171717] dark:text-[#ededed]">
      <div className="space-y-12 py-12">
        <header className="text-center space-y-4">
          <div className="inline-block px-3 py-1 rounded-full bg-green-500/10 text-green-600 dark:text-green-400 text-xs font-semibold tracking-wider uppercase mb-2">
            Database Active
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-neutral-900 to-neutral-500 dark:from-white dark:to-neutral-500">
            Persistent Entries
          </h1>
          <p className="text-neutral-500 dark:text-neutral-400 max-w-md mx-auto leading-relaxed">
            Your data is now being stored permanently in Supabase using Prisma.
          </p>
        </header>

        <section className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-8 shadow-2xl shadow-neutral-200/40 dark:shadow-none transition-all">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-neutral-600 dark:text-neutral-400 ml-1">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  required
                  className="w-full px-4 py-3 bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all font-medium"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-neutral-600 dark:text-neutral-400 ml-1">Subject</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Inquiry"
                  required
                  className="w-full px-4 py-3 bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all font-medium"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-neutral-600 dark:text-neutral-400 ml-1">Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write something that lives forever in the database..."
                required
                rows={3}
                className="w-full px-4 py-3 bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all resize-none font-medium"
              />
            </div>

            <button
              type="submit"
              className="w-full py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-lg shadow-green-500/30 transition-all hover:-translate-y-0.5 active:translate-y-0"
            >
              Save to Database
            </button>
          </form>

          <div className="mt-10 pt-8 border-t border-neutral-100 dark:border-neutral-800">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-sm font-bold text-neutral-400 uppercase tracking-widest">Live Preview</h2>
              {message && (
                <span className="text-[10px] bg-green-500/10 text-green-600 dark:text-green-400 px-2 py-0.5 rounded-full font-bold">
                  Active Sync
                </span>
              )}
            </div>

            <div className="p-6 rounded-2xl bg-neutral-50 dark:bg-neutral-800/30 border border-neutral-100 dark:border-neutral-800 min-h-[100px] flex flex-col justify-center">
              {message ? (
                <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <p className="text-neutral-400 text-xs mb-1 font-medium">{name || "Anonymous"} • {subject || "No Subject"}</p>
                  <p className="text-xl font-medium text-neutral-800 dark:text-neutral-200 leading-relaxed italic">"{message}"</p>
                </div>
              ) : (
                <p className="text-neutral-400 dark:text-neutral-600 text-center italic">Start typing to see your live preview...</p>
              )}
            </div>
          </div>
        </section>

        <section className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-2xl font-bold">Stored Entries</h2>
            <span className="text-xs bg-neutral-100 dark:bg-neutral-800 px-2 py-1 rounded-full text-neutral-500 font-bold">
              {entries.length} Total
            </span>
          </div>

          <div className="grid gap-4">
            {isLoading ? (
              <div className="p-12 text-center text-neutral-400 animate-pulse">
                Fetching data from Supabase...
              </div>
            ) : entries.length === 0 ? (
              <div className="p-12 text-center border-2 border-dashed border-neutral-100 dark:border-neutral-800 rounded-3xl text-neutral-400 italic">
                No entries stored in the database yet.
              </div>
            ) : (
              entries.map((entry) => (
                <div key={entry.id} className="group p-6 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-sm hover:shadow-md transition-all relative">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-bold text-neutral-900 dark:text-white">{entry.name}</h3>
                      <p className="text-xs font-semibold text-green-500 uppercase tracking-tighter">{entry.subject}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-neutral-400 bg-neutral-100 dark:bg-neutral-800 px-2 py-1 rounded-md">
                        {new Date(entry.createdAt).toLocaleDateString()}
                      </span>
                      <button
                        onClick={() => handleDelete(entry.id)}
                        className="p-1.5 text-neutral-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                        title="Delete from database"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                      </button>
                    </div>
                  </div>
                  <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed font-medium">{entry.message}</p>
                </div>
              ))
            )}
          </div>
        </section>

        <footer className="text-center text-xs text-neutral-400 dark:text-neutral-600 mt-12 pb-12">
          Connected to Supabase PostgreSQL Cluster
        </footer>
      </div>
    </main>
  );
}
