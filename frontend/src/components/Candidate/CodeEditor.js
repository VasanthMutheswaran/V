import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import { examAPI } from '../../services/api';
import { Play, Send, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';

const LANGUAGES = [
  { value: 'java', label: 'Java', defaultCode: `import java.util.*;\n\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Your code here\n    }\n}` },
  { value: 'python', label: 'Python', defaultCode: `import sys\ninput = sys.stdin.readline\n\n# Your code here\n` },
  { value: 'javascript', label: 'JavaScript', defaultCode: `const readline = require('readline');\nconst rl = readline.createInterface({ input: process.stdin });\n\n// Your code here\n` },
];

export default function CodeEditor({ question, sessionId }) {
  const [language, setLanguage] = useState('java');
  const [code, setCode] = useState(LANGUAGES[0].defaultCode);
  const [output, setOutput] = useState('');
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [verdict, setVerdict] = useState(null);

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    const l = LANGUAGES.find(x => x.value === lang);
    setCode(l?.defaultCode || '');
    setVerdict(null);
    setOutput('');
  };

  const handleRun = async () => {
    setRunning(true);
    setOutput('Running...');
    try {
      const { data } = await examAPI.submitCode({
        sessionId, questionId: question.id,
        language, sourceCode: code
      });
      setOutput(data.output || data.error || 'No output');
      setVerdict(data.verdict);
    } catch {
      setOutput('Failed to run code. Check your connection.');
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!code.trim()) return toast.error('Please write some code first');
    setSubmitting(true);
    try {
      const { data } = await examAPI.submitCode({
        sessionId, questionId: question.id,
        language, sourceCode: code
      });
      setVerdict(data.verdict);
      setOutput(data.output || '');
      if (data.verdict === 'ACCEPTED') {
        toast.success(`✅ Accepted! ${data.passedTestCases}/${data.totalTestCases} test cases passed`);
      } else {
        toast.error(`❌ ${data.verdict}: ${data.passedTestCases}/${data.totalTestCases} test cases passed`);
      }
    } catch {
      toast.error('Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const verdictColor = {
    ACCEPTED: 'text-green-500',
    WRONG_ANSWER: 'text-red-500',
    TIME_LIMIT_EXCEEDED: 'text-yellow-500',
    RUNTIME_ERROR: 'text-red-400',
    COMPILATION_ERROR: 'text-orange-500',
  };

  return (
    <div className="flex-1 flex flex-col h-full w-full">
      {/* Toolbar */}
      <div className="flex items-center gap-4 px-4 py-3 bg-blue-900 border-b border-blue-800 shadow-lg z-10">
        <div className="relative">
          <select
            value={language}
            onChange={e => handleLanguageChange(e.target.value)}
            className="appearance-none bg-blue-950 text-blue-100 text-xs font-black uppercase tracking-widest px-4 py-2 pr-10 rounded-xl border border-blue-800 focus:outline-none focus:border-blue-400 transition-all cursor-pointer">
            {LANGUAGES.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
          </select>
          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-500 pointer-events-none" />
        </div>

        <div className="flex-1" />

        {verdict && (
          <span className={`text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full border ${verdict === 'ACCEPTED' ? 'text-green-400 border-green-900 bg-green-950/30' : 'text-red-400 border-red-900 bg-red-950/30'}`}>
            {verdict}
          </span>
        )}

        <button onClick={handleRun} disabled={running}
          className="flex items-center gap-2 bg-blue-800 hover:bg-blue-700 text-white text-xs font-black uppercase tracking-widest px-5 py-2 rounded-xl transition-all disabled:opacity-50 active:scale-95 shadow-lg border border-blue-700">
          <Play size={14} className="text-green-400 fill-green-400/20" />
          {running ? 'Running...' : 'Run Code'}
        </button>

        <button onClick={handleSubmit} disabled={submitting}
          className="flex items-center gap-2 bg-white hover:bg-blue-50 text-blue-950 text-xs font-black uppercase tracking-widest px-5 py-2 rounded-xl transition-all disabled:opacity-50 active:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.25)]">
          <Send size={14} />
          {submitting ? 'Submitting...' : 'Submit Code'}
        </button>
      </div>

      {/* Editor */}
      <div className="flex-1 min-h-0">
        <Editor
          height="100%"
          language={language === 'cpp' ? 'cpp' : language}
          value={code}
          onChange={v => setCode(v || '')}
          theme="vs-dark"
          options={{
            fontSize: 14,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            wordWrap: 'on',
          }}
        />
      </div>

      {/* Output */}
      <div className="h-44 bg-blue-950 border-t border-blue-800 overflow-auto shadow-[inset_0_10px_20px_rgba(0,0,0,0.3)]">
        <div className="flex items-center px-4 py-2 bg-blue-900 border-b border-blue-800 sticky top-0 z-10">
          <span className="text-blue-400 text-[10px] font-black uppercase tracking-widest">Execution Console</span>
        </div>
        <pre className="p-5 text-sm font-mono text-blue-100 whitespace-pre-wrap leading-relaxed">
          {output || <span className="text-blue-800 font-bold italic">Waiting for execution...</span>}
        </pre>
      </div>
    </div>
  );
}
