import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import { examAPI } from '../../services/api';
import { Play, Send, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';

const LANGUAGES = [
  { value: 'java', label: 'Java', defaultCode: `import java.util.*;\n\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Your code here\n    }\n}` },
  { value: 'python', label: 'Python', defaultCode: `import sys\ninput = sys.stdin.readline\n\n# Your code here\n` },
  { value: 'cpp', label: 'C++', defaultCode: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    // Your code here\n    return 0;\n}` },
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
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-4 py-2 bg-gray-800 border-b border-gray-700">
        <div className="relative">
          <select
            value={language}
            onChange={e => handleLanguageChange(e.target.value)}
            className="appearance-none bg-gray-700 text-white text-sm px-3 py-1.5 pr-7 rounded border border-gray-600 focus:outline-none focus:border-indigo-500">
            {LANGUAGES.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
          </select>
          <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>

        <div className="flex-1" />

        {verdict && (
          <span className={`text-sm font-bold ${verdictColor[verdict] || 'text-gray-400'}`}>
            {verdict}
          </span>
        )}

        <button onClick={handleRun} disabled={running}
          className="flex items-center gap-1.5 bg-gray-700 hover:bg-gray-600 text-white text-sm px-3 py-1.5 rounded transition-colors disabled:opacity-50">
          <Play size={14} className="text-green-400" />
          {running ? 'Running...' : 'Run'}
        </button>

        <button onClick={handleSubmit} disabled={submitting}
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-3 py-1.5 rounded transition-colors disabled:opacity-50">
          <Send size={14} />
          {submitting ? 'Submitting...' : 'Submit'}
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
      <div className="h-36 bg-gray-900 border-t border-gray-700 overflow-auto">
        <div className="flex items-center px-4 py-1.5 bg-gray-800 border-b border-gray-700">
          <span className="text-gray-400 text-xs font-medium">OUTPUT</span>
        </div>
        <pre className="p-3 text-sm font-mono text-gray-300 whitespace-pre-wrap">
          {output || <span className="text-gray-600">Run your code to see output...</span>}
        </pre>
      </div>
    </div>
  );
}
