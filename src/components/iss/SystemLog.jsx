import React, { useState, useEffect } from 'react';
import { Terminal, Cpu, Database, Wifi } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SystemLog = () => {
  const [logs, setLogs] = useState([
    { id: 1, text: 'Quantum uplink established.', type: 'info', time: '17:49:00' },
    { id: 2, text: 'Telemetry sync: OK', type: 'success', time: '17:49:05' },
  ]);

  useEffect(() => {
    const logPool = [
      'Receiving telemetry packet from NORAD 25544...',
      'Ground station handoff successful: KSC -> ESA',
      'Orbital trajectory recalibrated (+0.002°)',
      'Scanning for intelligence updates...',
      'Deep space network signal: 98% strength',
      'Atmospheric drag correction applied.',
      'Cryptographic handshake complete.',
      'Payload temperature: 298.5K (NOMINAL)',
    ];

    const interval = setInterval(() => {
      const newLog = {
        id: Date.now(),
        text: logPool[Math.floor(Math.random() * logPool.length)],
        type: Math.random() > 0.8 ? 'warning' : 'info',
        time: new Date().toLocaleTimeString([], { hour12: false }),
      };
      setLogs(prev => [newLog, ...prev.slice(0, 5)]);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="glass card border-t-4 border-t-accent-primary overflow-hidden h-[350px] flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-accent-primary/10 rounded-xl">
            <Terminal className="text-accent-primary w-5 h-5" />
          </div>
          <h2 className="text-lg font-black uppercase tracking-tight">System Log</h2>
        </div>
        <div className="flex gap-2">
           <Cpu className="w-3 h-3 text-text-tertiary animate-pulse" />
           <Database className="w-3 h-3 text-text-tertiary" />
           <Wifi className="w-3 h-3 text-accent-success" />
        </div>
      </div>
      <div className="flex-1 space-y-3 overflow-hidden custom-scrollbar pr-1">
        <AnimatePresence initial={false}>
          {logs.map((log) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex items-start gap-3 p-3 rounded-xl bg-bg-tertiary/20 border border-glass-border font-mono text-[10px]"
            >
              <span className="text-accent-primary shrink-0">[{log.time}]</span>
              <span className={cn(
                "flex-1",
                log.type === 'warning' ? 'text-accent-warning' : 
                log.type === 'success' ? 'text-accent-success' : 'text-text-secondary'
              )}>
                {log.text}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div className="mt-4 pt-3 border-t border-glass-border flex items-center justify-between text-[8px] font-bold text-text-tertiary uppercase tracking-[0.2em]">
         <span>Node: ORBIT-OS_V4</span>
         <span className="animate-pulse">Awaiting input...</span>
      </div>
    </section>
  );
};

function cn(...inputs) {
  return inputs.filter(Boolean).join(' ');
}

export default SystemLog;
