import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  Edit3,
  ExternalLink,
  Plus,
  Trash2,
} from 'lucide-react';
import { useVault } from '../store/vaultStore';
import { Card, DifficultyBadge, ProblemStatusBadge, TopicStatusBadge } from '../components/StatusBadges';
import { JavaCodeEditor } from '../components/JavaCodeEditor';
import type { NavSection, TopicItem, TopicStatus } from '../types/dsa';

interface RoadmapPageProps {
  selectedTopicId: string | null;
  onSelectTopic: (topicId: string | null) => void;
  onOpenProblem: (problemId: string, mode?: 'learning' | 'recall') => void;
  onNavigate: (section: NavSection) => void;
}

export const RoadmapPage: React.FC<RoadmapPageProps> = ({
  selectedTopicId,
  onSelectTopic,
  onOpenProblem,
  onNavigate,
}) => {
  const {
    topics,
    problems,
    topicNotes,
    getProblemProgress,
    addTopic,
    updateTopic,
    setTopicStatus,
    reorderTopic,
    deleteTopic,
  } = useVault();

  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newStatus, setNewStatus] = useState<TopicStatus>('upcoming');

  const [editingTopic, setEditingTopic] = useState<TopicItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editConcept, setEditConcept] = useState('');
  const [expandedConceptTopics, setExpandedConceptTopics] = useState<Record<string, boolean>>({});

  const activeTopic = selectedTopicId ? topics.find((t) => t.id === selectedTopicId) : null;

  const handleAddTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addTopic({
      title: newTitle.trim(),
      shortDesc: newDesc.trim() || 'Custom DSA roadmap topic.',
      status: newStatus,
      statusNote:
        newStatus === 'completed'
          ? 'Completed'
          : newStatus === 'in_progress'
            ? 'In progress'
            : newStatus === 'studying'
              ? 'Currently being studied'
              : 'Upcoming',
      conceptExplanation: newDesc.trim() || 'Add concept explanation for this topic.',
      whenToUse: ['Identify recurring structural invariants'],
      identificationKeywords: ['pattern', 'complexity'],
      bruteForceApproach: 'Analyze naive baseline first.',
      optimizedApproach: 'Apply optimal data structure or traversal invariant.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      javaCode: `// Add reference Java template for ${newTitle.trim()}\nclass Solution {\n    \n}`,
      commonMistakes: ['Verify edge cases and empty inputs'],
    });
    setNewTitle('');
    setNewDesc('');
    setNewStatus('upcoming');
    setShowAddForm(false);
  };

  if (activeTopic) {
    const relatedProblems = problems.filter((p) => p.topicId === activeTopic.id);
    const note = topicNotes[activeTopic.id];
    const isConceptOpen = Boolean(expandedConceptTopics[activeTopic.id]);
    const toggleConcept = () =>
      setExpandedConceptTopics((prev) => ({
        ...prev,
        [activeTopic.id]: !prev[activeTopic.id],
      }));

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-[#232836]">
          <div className="flex items-center gap-3">
            <button
              onClick={() => onSelectTopic(null)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border border-slate-200 dark:border-[#252b3b] bg-white dark:bg-[#12151c] hover:bg-slate-50 dark:hover:bg-[#181c26]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All Topics
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-slate-400">Phase {activeTopic.order}</span>
                <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                  {activeTopic.title}
                </h1>
                <TopicStatusBadge status={activeTopic.status} note={activeTopic.statusNote} />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {activeTopic.shortDesc}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={activeTopic.status}
              onChange={(e) => setTopicStatus(activeTopic.id, e.target.value as TopicStatus)}
              aria-label="Topic status"
              className="px-2.5 py-1.5 rounded-md text-xs font-medium border border-slate-200 dark:border-[#252b3b] bg-white dark:bg-[#12151c]"
            >
              <option value="upcoming">Upcoming</option>
              <option value="studying">Currently being studied</option>
              <option value="in_progress">In progress</option>
              <option value="completed">Completed</option>
            </select>
            {activeTopic.id === 'two-pointers' && (
              <button
                onClick={() => onNavigate('patterns')}
                className="px-3 py-1.5 rounded-md text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white"
              >
                Explore 7 Patterns
              </button>
            )}
            {activeTopic.id === 'cyclic-sort' && (
              <button
                onClick={() => onNavigate('cyclic-sort')}
                className="px-3 py-1.5 rounded-md text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white"
              >
                Open Cyclic Sort Module
              </button>
            )}
          </div>
        </div>

        {/* Collapsible Concept, Approaches & Reference Java Template */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={toggleConcept}
            aria-expanded={isConceptOpen}
            className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg border border-zinc-200 dark:border-[#202634] bg-white dark:bg-[#131720] hover:bg-zinc-50 dark:hover:bg-[#171c28] text-left transition-colors"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {isConceptOpen ? (
                <ChevronDown className="w-4 h-4 text-blue-500 shrink-0" />
              ) : (
                <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
              )}
              <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Concept, Approaches & Reference Java Template
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="hidden sm:inline font-mono">
                {activeTopic.timeComplexity} • {activeTopic.spaceComplexity}
              </span>
              <span className="text-blue-600 dark:text-blue-400 font-medium">
                {isConceptOpen ? 'Hide' : 'Show'}
              </span>
            </div>
          </button>

          {isConceptOpen && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <Card className="lg:col-span-7 p-5 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
                Concept Explanation
              </h2>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeTopic.conceptExplanation}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  When to Use
                </h3>
                <ul className="list-disc list-inside space-y-1 text-xs text-slate-700 dark:text-slate-300">
                  {activeTopic.whenToUse.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Identification Keywords
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {activeTopic.identificationKeywords.map((kw) => (
                    <span
                      key={kw}
                      className="px-2 py-0.5 rounded text-xs bg-slate-100 dark:bg-[#181c26] border border-slate-200 dark:border-[#252b3b]"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-md bg-slate-50 dark:bg-[#0f1218] border border-slate-200 dark:border-[#232836]">
                <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Brute-Force Approach
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  {activeTopic.bruteForceApproach}
                </p>
              </div>
              <div className="p-3 rounded-md bg-emerald-50/50 dark:bg-emerald-950/15 border border-emerald-200/70 dark:border-emerald-900/40">
                <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                  Optimized Approach
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  {activeTopic.optimizedApproach}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs pt-1">
              <span>
                <strong className="text-slate-700 dark:text-slate-300">Time:</strong>{' '}
                <code className="font-mono">{activeTopic.timeComplexity}</code>
              </span>
              <span>
                <strong className="text-slate-700 dark:text-slate-300">Space:</strong>{' '}
                <code className="font-mono">{activeTopic.spaceComplexity}</code>
              </span>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400 mb-1.5 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                Common Mistakes
              </h3>
              <ul className="list-disc list-inside space-y-1 text-xs text-slate-700 dark:text-slate-300">
                {activeTopic.commonMistakes.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
          </Card>

          <Card className="lg:col-span-5 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Reference Java Template
              </h2>
              {activeTopic.id === 'two-pointers' && (
                <button
                  onClick={() => onNavigate('playground')}
                  className="text-xs text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
                >
                  Open Playground <ExternalLink className="w-3 h-3" />
                </button>
              )}
            </div>
            <JavaCodeEditor code={activeTopic.javaCode} readOnly height="240px" />

            <div className="pt-2 border-t border-slate-200 dark:border-[#232836]">
              <div className="flex items-center justify-between mb-1.5">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Revision Notes Snapshot
                </h3>
                <button
                  onClick={() => onNavigate('notes')}
                  className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Edit in Notes →
                </button>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 whitespace-pre-line">
                {note?.generalNotes || 'No personal notes saved for this topic yet.'}
              </p>
            </div>
          </Card>
        </div>
          )}
        </div>

        {/* Related LeetCode Questions */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Related LeetCode Questions ({relatedProblems.length})
            </h2>
            <button
              onClick={() => onNavigate('problems')}
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
            >
              Manage in Problems Library →
            </button>
          </div>
          {relatedProblems.length === 0 ? (
            <p className="text-xs text-slate-500">
              No problems added to this topic yet. Use Problems Library to add questions for {activeTopic.title}.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {relatedProblems.map((p) => {
                const prog = getProblemProgress(p.id);
                return (
                  <div
                    key={p.id}
                    onClick={() => onOpenProblem(p.id, 'learning')}
                    className="p-3 rounded-md border border-slate-200 dark:border-[#232836] hover:border-blue-500/50 cursor-pointer transition-colors bg-slate-50/50 dark:bg-[#0f1218]"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-mono text-slate-500">LC {p.lcNumber}</span>
                      <DifficultyBadge difficulty={p.difficulty} />
                    </div>
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {p.title}
                    </div>
                    <div className="mt-2">
                      <ProblemStatusBadge status={prog.status} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            DSA Learning Roadmap
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Track your structured progression, reorder phases, edit notes, or add new topics.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm((s) => !s)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Topic
        </button>
      </div>

      {showAddForm && (
        <Card className="p-4">
          <form onSubmit={handleAddTopic} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-4">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Topic Title
              </label>
              <input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Bit Manipulation"
                className="w-full px-3 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-sm"
                required
              />
            </div>
            <div className="md:col-span-5">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Short Description
              </label>
              <input
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Key concepts and invariants..."
                className="w-full px-3 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Status
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as TopicStatus)}
                className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-sm"
              >
                <option value="upcoming">Upcoming</option>
                <option value="studying">Currently Studying</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div className="md:col-span-1 flex gap-1.5">
              <button
                type="submit"
                className="w-full py-1.5 px-3 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium"
              >
                Save
              </button>
            </div>
          </form>
        </Card>
      )}

      {editingTopic && (
        <Card className="p-4 border-blue-500/40">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold">Edit Topic: {editingTopic.title}</h2>
            <button
              onClick={() => setEditingTopic(null)}
              className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              Cancel
            </button>
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-500 mb-1">Title</label>
                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Short Description</label>
                <input
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full px-3 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Concept Explanation</label>
              <textarea
                rows={2}
                value={editConcept}
                onChange={(e) => setEditConcept(e.target.value)}
                className="w-full px-3 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-sm"
              />
            </div>
            <button
              onClick={() => {
                updateTopic(editingTopic.id, {
                  title: editTitle.trim() || editingTopic.title,
                  shortDesc: editDesc,
                  conceptExplanation: editConcept,
                });
                setEditingTopic(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium"
            >
              <Check className="w-3.5 h-3.5" /> Save Changes
            </button>
          </div>
        </Card>
      )}

      <div className="space-y-2">
        {topics.map((topic, idx) => {
          const topicProblems = problems.filter((p) => p.topicId === topic.id);
          return (
            <Card
              key={topic.id}
              className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-300 dark:hover:border-[#32394c] transition-colors"
            >
              <div
                onClick={() => onSelectTopic(topic.id)}
                className="flex items-start gap-3 cursor-pointer flex-1 min-w-0"
              >
                <div className="w-7 h-7 rounded-md bg-slate-100 dark:bg-[#181c26] border border-slate-200 dark:border-[#252b3b] flex items-center justify-center text-xs font-mono font-semibold text-slate-600 dark:text-slate-300 shrink-0 mt-0.5">
                  {idx + 1}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400">
                      {topic.title}
                    </h3>
                    <TopicStatusBadge status={topic.status} note={topic.statusNote} />
                    {topicProblems.length > 0 && (
                      <span className="text-[11px] font-mono text-slate-500">
                        {topicProblems.length} problems
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {topic.shortDesc}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <select
                  value={topic.status}
                  onChange={(e) => setTopicStatus(topic.id, e.target.value as TopicStatus)}
                  aria-label={`Status for ${topic.title}`}
                  className="px-2 py-1 rounded text-xs border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117]"
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="studying">Studying</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>

                <button
                  onClick={() => reorderTopic(topic.id, 'up')}
                  disabled={idx === 0}
                  title="Move up"
                  className="p-1.5 rounded border border-slate-200 dark:border-[#252b3b] hover:bg-slate-100 dark:hover:bg-[#181c26] disabled:opacity-35"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => reorderTopic(topic.id, 'down')}
                  disabled={idx === topics.length - 1}
                  title="Move down"
                  className="p-1.5 rounded border border-slate-200 dark:border-[#252b3b] hover:bg-slate-100 dark:hover:bg-[#181c26] disabled:opacity-35"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    setEditingTopic(topic);
                    setEditTitle(topic.title);
                    setEditDesc(topic.shortDesc);
                    setEditConcept(topic.conceptExplanation);
                  }}
                  title="Edit topic"
                  className="p-1.5 rounded border border-slate-200 dark:border-[#252b3b] hover:bg-slate-100 dark:hover:bg-[#181c26]"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                {topic.isCustom && (
                  <button
                    onClick={() => deleteTopic(topic.id)}
                    title="Delete custom topic"
                    className="p-1.5 rounded border border-rose-200 dark:border-rose-900/40 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
