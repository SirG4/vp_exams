'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

function useServerTime() {
  const offsetRef = useRef(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const startedAt = Date.now();

    fetch('/api/server-time')
      .then((response) => response.json())
      .then(({ now }) => {
        const receivedAt = Date.now();
        const roundTrip = receivedAt - startedAt;
        offsetRef.current = now + roundTrip / 2 - receivedAt;
        setReady(true);
      })
      .catch(() => setReady(true));
  }, []);

  const getServerNow = useCallback(() => Date.now() + offsetRef.current, []);
  return { ready, getServerNow };
}

export default function InstructionsPage() {
  const { ready, getServerNow } = useServerTime();
  const [clock, setClock] = useState({
    hours: '--',
    minutes: '--',
    seconds: '--',
    ampm: '',
    date: '',
  });

  useEffect(() => {
    const updateClock = () => {
      if (!ready) return;

      const now = new Date(getServerNow());
      const istDate = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
      let hour = istDate.getHours();
      const ampm = hour >= 12 ? 'PM' : 'AM';
      hour = hour % 12 || 12;

      setClock({
        hours: String(hour).padStart(2, '0'),
        minutes: String(istDate.getMinutes()).padStart(2, '0'),
        seconds: String(istDate.getSeconds()).padStart(2, '0'),
        ampm,
        date: istDate.toLocaleDateString('en-IN', {
          timeZone: 'Asia/Kolkata',
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
      });
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, [ready, getServerNow]);

  return (
    <main className="h-screen overflow-hidden bg-white">
      <div className="grid h-full grid-cols-1 md:grid-cols-2">
        <section className="flex min-h-0 items-center justify-center border-b border-gray-200 bg-white px-6 py-8 md:border-b-0 md:border-r">
          {ready ? (
            <div className="flex w-full flex-col items-center text-center">
              <p className="mb-8 text-xs font-bold uppercase tracking-[0.28em] text-gray-400">IST</p>

              <div className="flex items-end justify-center gap-2 tabular-nums leading-none select-none">
                <div className="flex flex-col items-center">
                  <span className="text-[clamp(3.25rem,8vw,7rem)] font-black leading-none tracking-tight text-black">{clock.hours}</span>
                  <span className="mt-2 text-[9px] font-bold uppercase tracking-[0.18em] text-gray-400">HRS</span>
                </div>

                <span className="mb-5 text-[clamp(2.75rem,6vw,5rem)] font-black leading-none text-gray-200">:</span>

                <div className="flex flex-col items-center">
                  <span className="text-[clamp(3.25rem,8vw,7rem)] font-black leading-none tracking-tight text-black">{clock.minutes}</span>
                  <span className="mt-2 text-[9px] font-bold uppercase tracking-[0.18em] text-gray-400">MIN</span>
                </div>

                <span className="mb-5 text-[clamp(2.75rem,6vw,5rem)] font-black leading-none text-gray-200">:</span>

                <div className="flex flex-col items-center">
                  <span className="text-[clamp(3.25rem,8vw,7rem)] font-black leading-none tracking-tight text-gray-500">{clock.seconds}</span>
                  <span className="mt-2 text-[9px] font-bold uppercase tracking-[0.18em] text-gray-400">SEC</span>
                </div>

                <div className="mb-5 ml-1 pb-1">
                  <span className="text-xl font-black uppercase text-black">{clock.ampm}</span>
                </div>
              </div>

              <div className="mb-6 mt-8 h-px w-20 bg-gray-200" />
              <p className="text-sm font-semibold text-gray-600">{clock.date}</p>
            </div>
          ) : (
            <div className="flex flex-col items-center text-gray-400">
              <div className="mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-100 border-t-black" />
              <p className="text-sm font-medium">Syncing with server...</p>
            </div>
          )}
        </section>

        <section className="flex min-h-0 items-center justify-center bg-gray-50 p-4 md:p-6">
          <img
            src="/instructions.png"
            alt="Exam Instructions"
            className="max-h-full max-w-full object-contain rounded-2xl border border-gray-200 bg-white shadow-sm"
          />
        </section>
      </div>
    </main>
  );
}
