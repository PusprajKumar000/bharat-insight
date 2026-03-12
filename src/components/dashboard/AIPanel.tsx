'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { useUIStore } from '@/stores/uiStore';
import { useTenantStore } from '@/stores/tenantStore';
import { useGemini } from '@/hooks/useGemini';
import { useDataset } from '@/hooks/useDataset';
import { Button } from '@/components/ui/Button';
import { X, Sparkles, Send, Trash2 } from 'lucide-react';
import { AIContext } from '@/types';

const QUICK_PROMPTS = [
  'Summarize this data',
  'Find anomalies',
  'Top performing states',
  'Year-over-year trends',
  'Compare departments',
];

export function AIPanel() {
  const { aiPanelOpen, setAIPanelOpen } = useUIStore();
  const { currentTenant } = useTenantStore();
  const { data: dataset } = useDataset();
  const { messages, isLoading, sendMessage, clearMessages } = useGemini();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const filteredData = useMemo(() => {
    if (!dataset) return [];
    return dataset.filter((d) => d.department === currentTenant.department);
  }, [dataset, currentTenant.department]);

  const context: AIContext = useMemo(() => {
    const topStates = Object.entries(
      filteredData.reduce((acc, d) => {
        acc[d.state] = (acc[d.state] || 0) + d.value;
        return acc;
      }, {} as Record<string, number>)
    )
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([state, value]) => ({ state, value }));

    const totalValue = filteredData.reduce((s, d) => s + d.value, 0);

    return {
      department: currentTenant.name,
      totalRecords: filteredData.length,
      activeFilters: `Department: ${currentTenant.department}`,
      columns: 'id, state, district, department, category, year, value, status, budget_allocated, beneficiaries',
      topStates,
      yearRange: '2015-2024',
      totalValue,
      avgValue: filteredData.length > 0 ? Math.round(totalValue / filteredData.length) : 0,
      sampleData: filteredData.slice(0, 30),
    };
  }, [filteredData, currentTenant]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim() || isLoading) return;
    sendMessage(input.trim(), context);
    setInput('');
  };

  if (!aiPanelOpen) return null;

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
        onClick={() => setAIPanelOpen(false)}
      />
      <div className="fixed right-0 top-0 h-screen w-full md:w-105 md:max-w-full bg-zinc-900 border-l border-zinc-800 z-50 flex flex-col shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-zinc-800 shrink-0">
        <div className="flex items-center gap-2">
          <Sparkles size={18} style={{ color: currentTenant.accentHex }} />
          <span className="font-semibold text-white">AI Insights</span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={clearMessages} className="p-1.5 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-lg cursor-pointer">
            <Trash2 size={16} />
          </button>
          <button onClick={() => setAIPanelOpen(false)} className="p-1.5 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-lg cursor-pointer">
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Context bar */}
      <div className="px-4 py-2 bg-zinc-950/50 text-xs text-zinc-500 border-b border-zinc-800 shrink-0">
        Analyzing {filteredData.length.toLocaleString()} records from {currentTenant.shortName}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="space-y-3 mt-4">
            <p className="text-sm text-zinc-500 text-center mb-4">Ask anything about the data</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt, context)}
                  className="px-3 py-1.5 text-xs bg-zinc-800 border border-zinc-700 rounded-full text-zinc-300 hover:bg-zinc-700 hover:text-white transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-800 text-zinc-200'
              }`}
            >
              <div className="whitespace-pre-wrap wrap-break-word">{msg.content || '...'}</div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-zinc-800 shrink-0">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about the data..."
            disabled={isLoading}
            className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 disabled:opacity-50"
          />
          <Button
            variant="gradient"
            size="md"
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
          >
            <Send size={16} />
          </Button>
        </div>
      </div>
    </div>
    </>
  );
}
