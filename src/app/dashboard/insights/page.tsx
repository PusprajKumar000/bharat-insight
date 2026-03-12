'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { useGemini } from '@/hooks/useGemini';
import { useDataset } from '@/hooks/useDataset';
import { useTenantStore } from '@/stores/tenantStore';
import { Button } from '@/components/ui/Button';
import { AIContext } from '@/types';
import { Sparkles, Send, Trash2 } from 'lucide-react';

const QUICK_PROMPTS = [
  'Summarize this data',
  'Find anomalies',
  'Top performing states',
  'Year-over-year trends',
  'Compare departments',
  'Budget utilization analysis',
  'Which districts need attention?',
  'Status distribution breakdown',
];

export default function InsightsPage() {
  const { data: dataset } = useDataset();
  const { currentTenant } = useTenantStore();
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

  const handleSend = (text?: string) => {
    const msg = text || input.trim();
    if (!msg || isLoading) return;
    sendMessage(msg, context);
    setInput('');
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles size={20} style={{ color: currentTenant.accentHex }} />
            AI Insights
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Analyzing {filteredData.length.toLocaleString()} records from {currentTenant.shortName}
          </p>
        </div>
        {messages.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearMessages}>
            <Trash2 size={14} /> Clear Chat
          </Button>
        )}
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
        {/* Messages area */}
        <div className="h-[calc(100vh-340px)] overflow-y-auto p-6 space-y-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full space-y-6">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-zinc-800 flex items-center justify-center">
                  <Sparkles size={28} style={{ color: currentTenant.accentHex }} />
                </div>
                <h2 className="text-lg font-semibold text-white mb-2">
                  Ask anything about {currentTenant.shortName} data
                </h2>
                <p className="text-sm text-zinc-500 max-w-md">
                  I can analyze trends, find anomalies, compare states, and provide actionable insights
                  from {filteredData.length.toLocaleString()} records.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 justify-center max-w-lg">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => handleSend(prompt)}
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
                className={`max-w-[80%] rounded-2xl px-5 py-3 text-sm ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-zinc-800 text-zinc-200'
                }`}
              >
                <div className="whitespace-pre-wrap wrap-break-word leading-relaxed">
                  {msg.content || (
                    <span className="inline-flex gap-1">
                      <span className="w-2 h-2 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <div className="border-t border-zinc-800 p-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask about the data..."
              disabled={isLoading}
              className="flex-1 bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 disabled:opacity-50"
            />
            <Button
              variant="gradient"
              size="lg"
              onClick={() => handleSend()}
              disabled={isLoading || !input.trim()}
            >
              <Send size={18} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
