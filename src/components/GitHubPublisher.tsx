import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  GitBranch,
  Loader2,
  Lock,
  UploadCloud,
} from 'lucide-react';
import { PROJECT_FILES } from '../data/orbitProject';
import { publishProjectToGitHub, type PublishResult } from '../utils/githubPublisher';
import { downloadProjectZip } from '../utils/zipExporter';

export function GitHubPublisher() {
  const [token, setToken] = useState('');
  const [repoName, setRepoName] = useState('OrbitKeyboard');
  const [isPrivate, setIsPrivate] = useState(false);
  const [commitMessage, setCommitMessage] = useState(
    'Add Orbit Bangla Keyboard Android project with APK build workflow'
  );
  const [statusText, setStatusText] = useState('');
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PublishResult | null>(null);
  const [zipBusy, setZipBusy] = useState(false);

  const handlePublish = async (e: FormEvent) => {
    e.preventDefault();
    if (!token.trim()) {
      setError('Please paste your GitHub Personal Access Token (with repo and workflow permissions).');
      return;
    }

    setError(null);
    setResult(null);
    setIsPublishing(true);
    setProgress({ current: 0, total: PROJECT_FILES.length + 4 });

    try {
      const res = await publishProjectToGitHub({
        token,
        repoName,
        isPrivate,
        commitMessage,
        files: PROJECT_FILES,
        onProgress: (step, current, total) => {
          setStatusText(step);
          setProgress({ current, total });
        },
      });
      setResult(res);
      setStatusText('All files pushed to GitHub.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload project to GitHub.');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleDownloadZip = async () => {
    setZipBusy(true);
    try {
      await downloadProjectZip(PROJECT_FILES);
    } finally {
      setZipBusy(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handlePublish}
        className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Direct Upload to GitHub</h3>
            <p className="text-xs text-slate-500 mt-1">
              Uploads all 16 files including <span className="font-mono text-slate-700">.github/workflows/build.yml</span> directly from your browser to GitHub.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500">Git Trees API</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="repo-name" className="block text-xs font-medium text-slate-700 mb-1.5">
              Repository Name
            </label>
            <input
              id="repo-name"
              type="text"
              value={repoName}
              onChange={(e) => setRepoName(e.target.value)}
              placeholder="OrbitKeyboard"
              required
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">Repository Visibility</span>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setIsPrivate(false)}
                className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  !isPrivate ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Public
              </button>
              <button
                type="button"
                onClick={() => setIsPrivate(true)}
                className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  isPrivate ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Private
              </button>
            </div>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <label htmlFor="gh-token" className="text-xs font-medium text-slate-700">
              GitHub Personal Access Token
            </label>
            <a
              href="https://github.com/settings/tokens/new?scopes=repo,workflow&description=OrbitKeyboard-APK-Upload"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-slate-950 underline underline-offset-2"
            >
              <span>Create token with repo + workflow scope</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="gh-token"
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
              autoComplete="off"
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
          <p className="text-[11px] text-slate-500 mt-1.5">
            Required scopes: <span className="font-mono text-slate-700">repo</span> and{' '}
            <span className="font-mono text-slate-700">workflow</span> (so GitHub accepts{' '}
            <span className="font-mono text-slate-700">.github/workflows/build.yml</span>). Your token stays in memory and is sent only to <span className="font-mono">api.github.com</span>.
          </p>
        </div>

        <div>
          <label htmlFor="commit-msg" className="block text-xs font-medium text-slate-700 mb-1.5">
            Commit Message
          </label>
          <input
            id="commit-msg"
            type="text"
            value={commitMessage}
            onChange={(e) => setCommitMessage(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>

        {isPublishing && progress && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-700">
              <span className="inline-flex items-center gap-2 font-medium">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-700" />
                <span>{statusText}</span>
              </span>
              <span className="font-mono tabular-nums text-slate-500">
                {progress.current}/{progress.total}
              </span>
            </div>
            <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-slate-900 transition-all duration-150"
                style={{ width: `${Math.round((progress.current / progress.total) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 flex items-start gap-2.5 text-xs text-red-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 space-y-3">
            <div className="flex items-start gap-2.5 text-emerald-900">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <div className="text-xs space-y-1">
                <div className="font-semibold">
                  Uploaded {result.filesUploaded} files successfully (commit{' '}
                  <span className="font-mono">{result.commitSha.slice(0, 7)}</span>)
                </div>
                <p className="text-emerald-800">
                  GitHub Actions is now ready to build <span className="font-mono">app-debug.apk</span>. Open the Actions tab to download <span className="font-semibold">OrbitKeyboard-APK</span> once the workflow completes.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={result.actionsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap"
              >
                <span>Open GitHub Actions (Build APK)</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={result.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-emerald-900 bg-white border border-emerald-300 hover:bg-emerald-100 rounded-lg transition-colors whitespace-nowrap"
              >
                <GitBranch className="w-3.5 h-3.5" />
                <span>View Repository</span>
              </a>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={isPublishing}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            {isPublishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
            <span>{isPublishing ? 'Uploading to GitHub...' : 'Upload All Files to GitHub'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={zipBusy}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{zipBusy ? 'Preparing ZIP...' : 'Download Fixed ZIP'}</span>
          </button>
        </div>
      </form>

      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <h3 className="text-base font-semibold text-slate-900">APK তৈরির নির্দেশনা (ফোন থেকেই)</h3>
          <p className="text-xs text-slate-500 mt-1">
            কম্পিউটার ছাড়াই GitHub Actions ব্যবহার করে APK বানানোর ধাপসমূহ।
          </p>
        </div>

        <ol className="space-y-4 text-xs text-slate-700 leading-relaxed">
          <li className="pb-3 border-b border-slate-100">
            <div className="font-semibold text-slate-900 mb-1">01. GitHub Token তৈরি করুন</div>
            <p>
              উপরের <span className="font-medium text-slate-900">Create token with repo + workflow scope</span> লিংকে ক্লিক করে একটি Classic Token বানান (অবশ্যই <span className="font-mono text-slate-900">repo</span> এবং <span className="font-mono text-slate-900">workflow</span> টিক চিহ্ন দিন)।
            </p>
          </li>
          <li className="pb-3 border-b border-slate-100">
            <div className="font-semibold text-slate-900 mb-1">02. এক ক্লিকে Upload করুন</div>
            <p>
              Token পেস্ট করে <span className="font-medium text-slate-900">Upload All Files to GitHub</span> চাপুন। এতে লুকানো <span className="font-mono text-slate-900">.github/workflows/build.yml</span> এবং মিসিং <span className="font-mono text-slate-900">method.xml</span> সহ ১৬টি ফাইল সঠিক ফোল্ডারে আপলোড হবে।
            </p>
          </li>
          <li>
            <div className="font-semibold text-slate-900 mb-1">03. Actions থেকে APK ডাউনলোড করুন</div>
            <p>
              আপলোড শেষ হলে <span className="font-medium text-slate-900">Open GitHub Actions</span> বাটনে যান। ২–৩ মিনিটে <span className="font-mono text-slate-900">Build APK</span> সবুজ (Success) হলে নিচে Artifacts থেকে <span className="font-mono text-slate-900">OrbitKeyboard-APK</span> ডাউনলোড করে ফোনে ইন্সটল করুন।
            </p>
          </li>
        </ol>

        <div className="pt-2 border-t border-slate-100 text-xs text-slate-500">
          বিকল্প: <span className="font-medium text-slate-700">Download Fixed ZIP</span> নামিয়ে Termux বা PC থেকে{' '}
          <span className="font-mono text-slate-700">git push</span> করলেও একই workflow রান হবে।
        </div>
      </div>
    </div>
  );
}
