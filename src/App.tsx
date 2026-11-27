import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, ShieldCheck, Wrench } from 'lucide-react';
import { FileExplorer } from './components/FileExplorer';
import { GitHubPublisher } from './components/GitHubPublisher';
import { KeyboardPreview } from './components/KeyboardPreview';
import { AUDIT_ITEMS, PROJECT_FILES } from './data/orbitProject';
import { downloadProjectZip } from './utils/zipExporter';

export default function App() {
  const [downloading, setDownloading] = useState(false);

  const handleHeaderDownload = async () => {
    setDownloading(true);
    try {
      await downloadProjectZip(PROJECT_FILES);
    } finally {
      setDownloading(false);
    }
  };

  const criticalCount = AUDIT_ITEMS.filter((i) => i.severity === 'critical').length;
  const fixCount = AUDIT_ITEMS.filter((i) => i.severity === 'improvement').length;
  const passedCount = AUDIT_ITEMS.filter((i) => i.severity === 'passed').length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Orbit Keyboard
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#audit" className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0">
              Audit Report
            </a>
            <a href="#publish" className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0">
              Publish to GitHub
            </a>
            <a href="#files" className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0">
              Repository Files
            </a>
            <a href="#preview" className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0">
              Keyboard Preview
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleHeaderDownload}
              disabled={downloading}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{downloading ? 'Building ZIP...' : 'Download Project ZIP'}</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="max-w-[1200px] mx-auto px-6 py-10 space-y-14">
        <section className="space-y-6">
          <div className="max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>com.orbit.keyboard</span>
              <span aria-hidden="true">·</span>
              <span>AGP 8.5.2</span>
              <span aria-hidden="true">·</span>
              <span>Gradle 8.7</span>
              <span aria-hidden="true">·</span>
              <span>GitHub Actions APK Ready</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 text-balance">
              Orbit বাংলা কিবোর্ড — প্রজেক্ট চেক, ফিক্স ও GitHub আপলোডার
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              আপনার আপলোড করা সব ফাইল যাচাই করা হয়েছে। একটি মিসিং IME রিসোর্স ফাইল (
              <span className="font-mono text-slate-900">app/src/main/res/xml/method.xml</span>) যোগ করা হয়েছে এবং{' '}
              <span className="font-mono text-slate-900">OrbitIME.kt</span> ও{' '}
              <span className="font-mono text-slate-900">KeyboardView.kt</span>-এর null-safety ঠিক করে সম্পূর্ণ{' '}
              <span className="font-mono text-slate-900">.github/workflows/build.yml</span> সহ GitHub-এ পুশ করার জন্য প্রস্তুত করা হয়েছে।
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-xs text-slate-500">Total Repository Files</div>
              <div className="mt-1 text-2xl font-semibold font-mono tabular-nums text-slate-950">
                {PROJECT_FILES.length}
              </div>
              <div className="mt-1 text-xs text-slate-500">Includes .github workflow</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-xs text-slate-500">Critical Build Blockers Fixed</div>
              <div className="mt-1 text-2xl font-semibold font-mono tabular-nums text-amber-700">
                {criticalCount}
              </div>
              <div className="mt-1 text-xs text-slate-500">Added missing @xml/method</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-xs text-slate-500">Code & Resource Fixes</div>
              <div className="mt-1 text-2xl font-semibold font-mono tabular-nums text-emerald-700">
                {fixCount}
              </div>
              <div className="mt-1 text-xs text-slate-500">Null guards & deduplication</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-xs text-slate-500">Build Checks Passed</div>
              <div className="mt-1 text-2xl font-semibold font-mono tabular-nums text-slate-950">
                {passedCount}
              </div>
              <div className="mt-1 text-xs text-slate-500">JDK 17 · compileSdk 34</div>
            </div>
          </div>
        </section>

        <section id="publish" className="space-y-4 scroll-mt-20">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-950">
              01. Publish to GitHub for APK Build
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              সঠিক ফোল্ডার স্ট্রাকচার ও <span className="font-mono text-slate-700">.github/workflows/build.yml</span> সহ সরাসরি আপনার GitHub রিপোজিটরিতে আপলোড করুন।
            </p>
          </div>
          <GitHubPublisher />
        </section>

        <section id="audit" className="space-y-4 scroll-mt-20">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-950">
              02. File & Build Audit Report
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              APK কম্পাইল করার আগে আপনার পাঠানো ১৪টি ফাইলে যেসব সমস্যা পাওয়া গেছে এবং যা ঠিক করা হয়েছে।
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4 w-36">Status</th>
                    <th className="py-3 px-4">Target File</th>
                    <th className="py-3 px-4">Finding</th>
                    <th className="py-3 px-4">Resolution</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {AUDIT_ITEMS.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        {item.severity === 'critical' ? (
                          <span className="inline-flex items-center gap-1.5 font-medium text-amber-700">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>Blocker Fixed</span>
                          </span>
                        ) : item.severity === 'improvement' ? (
                          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                            <Wrench className="w-3.5 h-3.5" />
                            <span>Improved</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Verified</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 align-top font-mono text-slate-900">{item.target}</td>
                      <td className="py-3.5 px-4 align-top text-slate-600 leading-relaxed">{item.summary}</td>
                      <td className="py-3.5 px-4 align-top text-slate-700 leading-relaxed">
                        <span className="inline-flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{item.resolution}</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section id="files" className="space-y-4 scroll-mt-20">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-950">
              03. Verified Android Repository Structure
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Gradle এবং GitHub Actions-এর জন্য সাজানো ১৬টি ফাইল। যেকোনো ফাইলে ক্লিক করে কোড দেখে বা কপি করে নিতে পারেন।
            </p>
          </div>
          <FileExplorer files={PROJECT_FILES} />
        </section>

        <section id="preview" className="space-y-4 scroll-mt-20">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-950">
              04. Interactive Orbit বাংলা Keyboard Preview
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              APK বিল্ড করার আগেই আপনার Kotlin লেআউট ও থিমগুলোর লাইভ টেস্ট করে দেখুন।
            </p>
          </div>
          <KeyboardPreview />
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white mt-16">
        <div className="max-w-[1200px] mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>Orbit বাংলা কিবোর্ড · com.orbit.keyboard</span>
          <span>Ready for GitHub Actions Gradle 8.7 APK Builds</span>
        </div>
      </footer>
    </div>
  );
}
