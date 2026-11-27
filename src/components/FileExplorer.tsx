import { useState } from 'react';
import { Check, Copy, FileCode2, FolderGit2 } from 'lucide-react';
import type { ProjectFile } from '../data/orbitProject';

interface FileExplorerProps {
  files: ProjectFile[];
}

export function FileExplorer({ files }: FileExplorerProps) {
  const [selectedPath, setSelectedPath] = useState(files[0]?.path || '');
  const [copied, setCopied] = useState(false);

  const selected = files.find((f) => f.path === selectedPath) || files[0];
  const lines = selected.content.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(selected.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard write may be restricted in some environments
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/70">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
            <FolderGit2 className="w-4 h-4 text-slate-600" />
            <span>Repository Structure</span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500">{files.length} files</span>
        </div>
        <div className="max-h-[460px] overflow-y-auto divide-y divide-slate-100">
          {files.map((file) => {
            const active = file.path === selected.path;
            return (
              <button
                key={file.path}
                type="button"
                onClick={() => setSelectedPath(file.path)}
                className={`w-full text-left px-4 py-2.5 transition-colors flex items-start justify-between gap-2 ${
                  active ? 'bg-slate-900 text-white' : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-mono text-xs truncate">{file.path}</div>
                  {file.originalAttachment && (
                    <div className={`text-[11px] truncate mt-0.5 ${active ? 'text-slate-300' : 'text-slate-400'}`}>
                      from {file.originalAttachment}
                    </div>
                  )}
                </div>
                <span
                  className={`text-[11px] font-medium shrink-0 ${
                    active
                      ? 'text-slate-200'
                      : file.status === 'added'
                        ? 'text-amber-700'
                        : file.status === 'fixed'
                          ? 'text-emerald-700'
                          : 'text-slate-500'
                  }`}
                >
                  {file.status === 'added' ? 'Added' : file.status === 'fixed' ? 'Fixed' : 'Checked'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-8 flex flex-col">
        <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-white">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <FileCode2 className="w-4 h-4 text-slate-500 shrink-0" />
              <span className="font-mono text-xs font-semibold text-slate-900 truncate">{selected.path}</span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{selected.note}</p>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>
        </div>

        <div className="bg-slate-950 text-slate-100 p-4 overflow-auto max-h-[420px] text-xs font-mono leading-relaxed">
          <table className="w-full border-collapse">
            <tbody>
              {lines.map((line, idx) => (
                <tr key={idx}>
                  <td className="select-none pr-4 text-right text-slate-500 tabular-nums align-top w-8">
                    {idx + 1}
                  </td>
                  <td className="whitespace-pre text-slate-100">{line || ' '}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
