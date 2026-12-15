import React, { useEffect, useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { useVault } from '../store/vaultStore';
import { Card, TopicStatusBadge } from '../components/StatusBadges';
import { JavaCodeEditor } from '../components/JavaCodeEditor';
import type { CodeSnippetNote } from '../types/dsa';

export const NotesPage: React.FC = () => {
  const { topics, topicNotes, saveTopicNote } = useVault();
  const [selectedTopicId, setSelectedTopicId] = useState<string>('two-pointers');

  const existing = topicNotes[selectedTopicId];

  const [generalNotes, setGeneralNotes] = useState(existing?.generalNotes ?? '');
  const [patternTricks, setPatternTricks] = useState(existing?.patternTricks ?? '');
  const [keywordsText, setKeywordsText] = useState(
    existing?.importantKeywords.join(', ') ?? ''
  );
  const [mistakesText, setMistakesText] = useState(
    existing?.repeatedMistakes.join('\n') ?? ''
  );
  const [interviewExplanation, setInterviewExplanation] = useState(
    existing?.interviewExplanation ?? ''
  );
  const [snippets, setSnippets] = useState<CodeSnippetNote[]>(existing?.codeSnippets ?? []);
  const [newSnippetTitle, setNewSnippetTitle] = useState('');
  const [newSnippetCode, setNewSnippetCode] = useState('');
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    const note = topicNotes[selectedTopicId];
    setGeneralNotes(note?.generalNotes ?? '');
    setPatternTricks(note?.patternTricks ?? '');
    setKeywordsText(note?.importantKeywords.join(', ') ?? '');
    setMistakesText(note?.repeatedMistakes.join('\n') ?? '');
    setInterviewExplanation(note?.interviewExplanation ?? '');
    setSnippets(note?.codeSnippets ?? []);
    setSavedFlag(false);
  }, [selectedTopicId, topicNotes]);

  const handleSave = () => {
    saveTopicNote(selectedTopicId, {
      generalNotes,
      patternTricks,
      importantKeywords: keywordsText
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      repeatedMistakes: mistakesText
        .split('\n')
        .map((m) => m.trim())
        .filter(Boolean),
      interviewExplanation,
      codeSnippets: snippets,
    });
    setSavedFlag(true);
    window.setTimeout(() => setSavedFlag(false), 2000);
  };

  const handleAddSnippet = () => {
    if (!newSnippetTitle.trim() || !newSnippetCode.trim()) return;
    const next: CodeSnippetNote[] = [
      ...snippets,
      {
        id: `snip-${Date.now().toString(36)}`,
        title: newSnippetTitle.trim(),
        code: newSnippetCode,
      },
    ];
    setSnippets(next);
    setNewSnippetTitle('');
    setNewSnippetCode('');
    saveTopicNote(selectedTopicId, {
      generalNotes,
      patternTricks,
      importantKeywords: keywordsText
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      repeatedMistakes: mistakesText
        .split('\n')
        .map((m) => m.trim())
        .filter(Boolean),
      interviewExplanation,
      codeSnippets: next,
    });
  };

  const selectedTopic = topics.find((t) => t.id === selectedTopicId);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            Personal DSA Notes
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Structured revision sheets per topic: tricks, keywords, repeated mistakes, interview scripts, and Java templates.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Check className="w-4 h-4" />
          {savedFlag ? 'Saved to Vault!' : 'Save Topic Notes'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Topic Selector */}
        <Card className="lg:col-span-3 p-2 max-h-[680px] overflow-y-auto space-y-1">
          {topics.map((t) => {
            const hasNotes = Boolean(topicNotes[t.id]?.generalNotes);
            return (
              <button
                key={t.id}
                onClick={() => setSelectedTopicId(t.id)}
                className={`w-full text-left px-3 py-2 rounded-md text-xs transition-colors flex items-center justify-between gap-2 ${
                  selectedTopicId === t.id
                    ? 'bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 font-semibold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#181c26]'
                }`}
              >
                <span className="truncate">
                  {t.order}. {t.title}
                </span>
                {hasNotes && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                )}
              </button>
            );
          })}
        </Card>

        {/* Note Editor */}
        <div className="lg:col-span-9 space-y-4">
          <Card className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-[#232836]">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {selectedTopic?.title}
                </h2>
                {selectedTopic && (
                  <TopicStatusBadge status={selectedTopic.status} note={selectedTopic.statusNote} />
                )}
              </div>
              {existing?.updatedAt && (
                <span className="text-[11px] font-mono text-slate-400">
                  Last saved: {new Date(existing.updatedAt).toLocaleDateString()}
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Core Concept & Study Notes
              </label>
              <textarea
                rows={5}
                value={generalNotes}
                onChange={(e) => setGeneralNotes(e.target.value)}
                placeholder="Write core invariants, mental models, and observations..."
                className="w-full p-3 rounded-md border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Pattern Identification Tricks
                </label>
                <textarea
                  rows={4}
                  value={patternTricks}
                  onChange={(e) => setPatternTricks(e.target.value)}
                  placeholder="How do you immediately spot this pattern in an interview?"
                  className="w-full p-3 rounded-md border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-rose-700 dark:text-rose-400 mb-1">
                  Mistakes I Repeatedly Make (one per line)
                </label>
                <textarea
                  rows={4}
                  value={mistakesText}
                  onChange={(e) => setMistakesText(e.target.value)}
                  placeholder="e.g., Off-by-one in while(left <= right)..."
                  className="w-full p-3 rounded-md border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs leading-relaxed"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Important Keywords (comma-separated)
                </label>
                <input
                  value={keywordsText}
                  onChange={(e) => setKeywordsText(e.target.value)}
                  placeholder="sorted array, in-place, O(1) space"
                  className="w-full px-3 py-2 rounded-md border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  How to Explain in an Interview
                </label>
                <input
                  value={interviewExplanation}
                  onChange={(e) => setInterviewExplanation(e.target.value)}
                  placeholder="30-second verbal explanation script..."
                  className="w-full px-3 py-2 rounded-md border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs"
                />
              </div>
            </div>
          </Card>

          {/* Code Snippets Section */}
          <Card className="p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Saved Java Snippets ({snippets.length})
            </h3>

            {snippets.map((snip) => (
              <div
                key={snip.id}
                className="p-3 rounded-md border border-slate-200 dark:border-[#232836] bg-slate-50/50 dark:bg-[#0f1218] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {snip.title}
                  </span>
                  <button
                    onClick={() => setSnippets((prev) => prev.filter((s) => s.id !== snip.id))}
                    className="p-1 text-rose-500 hover:text-rose-600"
                    title="Delete snippet"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <JavaCodeEditor code={snip.code} readOnly height="120px" />
              </div>
            ))}

            <div className="pt-2 border-t border-slate-200 dark:border-[#232836] space-y-2">
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Add Java Snippet
              </div>
              <input
                value={newSnippetTitle}
                onChange={(e) => setNewSnippetTitle(e.target.value)}
                placeholder="Snippet title (e.g., Cyclic Sort Swap Loop)"
                className="w-full px-3 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs"
              />
              <textarea
                rows={4}
                value={newSnippetCode}
                onChange={(e) => setNewSnippetCode(e.target.value)}
                placeholder="Paste Java code snippet..."
                className="w-full p-2.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs font-mono"
              />
              <button
                onClick={handleAddSnippet}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900"
              >
                <Plus className="w-3.5 h-3.5" /> Add Snippet
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
