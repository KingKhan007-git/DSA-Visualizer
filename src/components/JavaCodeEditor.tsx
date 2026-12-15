import React, { useEffect, useRef } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import type * as monacoType from 'monaco-editor';
import { ensureMonacoSetup } from '../utils/monacoSetup';
import { useVault } from '../store/vaultStore';

ensureMonacoSetup();

interface JavaCodeEditorProps {
  code: string;
  activeLine?: number | null;
  readOnly?: boolean;
  onChange?: (val: string) => void;
  height?: string;
  borderless?: boolean;
}

export const JavaCodeEditor: React.FC<JavaCodeEditorProps> = ({
  code,
  activeLine = null,
  readOnly = true,
  onChange,
  height = '420px',
  borderless = false,
}) => {
  const { settings } = useVault();
  const editorRef = useRef<monacoType.editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<typeof monacoType | null>(null);
  const decorationsRef = useRef<monacoType.editor.IEditorDecorationsCollection | null>(null);

  const handleMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    decorationsRef.current = editor.createDecorationsCollection([]);
    applyHighlight(activeLine);
  };

  const applyHighlight = (line: number | null) => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    const coll = decorationsRef.current;
    if (!editor || !monaco || !coll) return;

    const model = editor.getModel();
    if (!model || !line || line < 1 || line > model.getLineCount()) {
      coll.set([]);
      return;
    }

    coll.set([
      {
        range: new monaco.Range(line, 1, line, 1),
        options: {
          isWholeLine: true,
          className: 'monaco-active-line-highlight',
          glyphMarginClassName: 'monaco-active-glyph',
        },
      },
    ]);
    editor.revealLineInCenterIfOutsideViewport(line);
  };

  useEffect(() => {
    applyHighlight(activeLine ?? null);
  }, [activeLine, code]);

  const fullHeightClass = height === '100%' ? 'h-full' : '';

  return (
    <div
      className={
        borderless
          ? `overflow-hidden bg-white dark:bg-[#1e1e1e] ${fullHeightClass}`
          : `border border-zinc-200 dark:border-[#222733] rounded-md overflow-hidden bg-white dark:bg-[#1e1e1e] ${fullHeightClass}`
      }
    >
      <Editor
        height={height}
        defaultLanguage="java"
        value={code}
        theme={settings.theme === 'dark' ? 'vs-dark' : 'vs'}
        onMount={handleMount}
        onChange={(v) => onChange?.(v ?? '')}
        options={{
          readOnly,
          minimap: { enabled: false },
          fontSize: 13.5,
          lineHeight: 22,
          fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
          scrollBeyondLastLine: false,
          glyphMargin: true,
          folding: false,
          lineNumbersMinChars: 3,
          renderLineHighlight: readOnly ? 'none' : 'line',
          automaticLayout: true,
          overviewRulerBorder: false,
          hideCursorInOverviewRuler: true,
          padding: { top: 12, bottom: 12 },
          tabSize: 4,
        }}
      />
    </div>
  );
};
