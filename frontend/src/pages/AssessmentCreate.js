import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../components/Admin/AdminLayout';
import { adminAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, Code, HelpCircle, Cpu } from 'lucide-react';

const DIFFICULTIES = ['EASY', 'MEDIUM', 'HARD'];
const LANGUAGES = ['Java', 'Python', 'C++', 'JavaScript'];

export default function AssessmentCreate() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', durationMinutes: 60,
  });
  const [codingQuestions, setCodingQuestions] = useState([]);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [numQuestions, setNumQuestions] = useState(5);
  const [sections, setSections] = useState(['General']);
  const [newSectionName, setNewSectionName] = useState('');
  const [targetSection, setTargetSection] = useState('General');
  const [generateTarget, setGenerateTarget] = useState('both');

  const addSection = () => {
    if (!newSectionName.trim()) return;
    const trimmed = newSectionName.trim();
    if (sections.includes(trimmed)) return toast.error('Section already exists');
    setSections([...sections, trimmed]);
    setNewSectionName('');
    toast.success('Section added');
  };

  const removeSection = (name) => {
    if (name === 'General') return toast.error('Cannot remove General section');
    setSections(sections.filter(s => s !== name));
    // Re-assign questions from this section to General
    setQuizQuestions(quizQuestions.map(q => q.sectionName === name ? { ...q, sectionName: 'General' } : q));
    if (targetSection === name) setTargetSection('General');
  };

  const handleGenerateFromPdf = async () => {
    if (!selectedFile) return toast.error('Please select a PDF file first');

    const toastId = toast.loading(`AI is generating questions into "${targetSection}"...`);
    setGenerating(true);
    try {
      const { data } = await adminAPI.generateFromPdf(selectedFile, numQuestions);

      if (data.quizQuestions && ['quiz', 'both'].includes(generateTarget)) {
        const mappedQuiz = data.quizQuestions.map(q => ({
          ...q,
          sectionName: targetSection
        }));
        setQuizQuestions(prev => [...prev, ...mappedQuiz]);
      }
      if (data.codingQuestions && ['coding', 'both'].includes(generateTarget)) {
        const mappedCoding = data.codingQuestions.map(q => ({
          ...q,
          timeLimitSeconds: 2,
          memoryLimitMb: 256,
          testCases: [{ input: '', expectedOutput: '', isHidden: false }]
        }));
        setCodingQuestions(prev => [...prev, ...mappedCoding]);
      }

      toast.success('AI generation complete! Review questions below.', { id: toastId });
      setSelectedFile(null);
    } catch (err) {
      console.error('Generation error:', err);
      toast.error(err.response?.data?.message || 'Failed to generate questions. Is the AI service running?', { id: toastId });
    } finally {
      setGenerating(false);
    }
  };

  const addCodingQuestion = () => {
    setCodingQuestions([...codingQuestions, {
      title: '', description: '', difficulty: 'MEDIUM', marks: 10,
      timeLimitSeconds: 2, memoryLimitMb: 256,
      sampleInput: '', sampleOutput: '',
      testCases: [{ input: '', expectedOutput: '', isHidden: false }]
    }]);
  };

  const addQuizQuestion = (sectionName) => {
    setQuizQuestions([...quizQuestions, {
      question: '', optionA: '', optionB: '', optionC: '', optionD: '',
      correctOption: 'A', marks: 1, topic: '',
      sectionName: sectionName || (sections[0] || 'General')
    }]);
  };

  const handleSubmit = async () => {
    const toastId = toast.loading('Creating assessment and questions...');
    setLoading(true);
    try {
      const { data: assessment } = await adminAPI.createAssessment(form);

      // Add coding questions
      for (const q of codingQuestions) {
        await adminAPI.addCodingQuestion(assessment.id, q);
      }

      // Add quiz questions
      for (const q of quizQuestions) {
        await adminAPI.addQuizQuestion(assessment.id, {
          ...q,
          sectionName: q.sectionName || 'General'
        });
      }

      toast.success('Assessment created successfully!', { id: toastId });
      navigate(`/admin/assessments/${assessment.id}`);
    } catch (err) {
      console.error('Creation error:', err);
      toast.error('Failed to create assessment or questions. Please check the console.', { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout title="Create Assessment"
      breadcrumbs={[
        { label: 'Dashboard', path: '/admin' },
        { label: 'Create Assessment' }
      ]}>
      <div className="max-w-4xl space-y-6">
        {/* AI Generation Quick Start */}
        <div className="card shadow-sm border-blue-100 bg-white">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-50 rounded-lg text-blue-900 border border-blue-100">
              <Cpu size={24} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-blue-900">AI Quick Start</h2>
              <p className="text-sm font-medium text-slate-500">Generate questions instantly from a PDF document</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-4 p-4 bg-slate-50 rounded-xl border border-blue-100">
              <div className="flex-1 min-w-[240px]">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                  className="block w-full text-sm text-slate-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-full file:border-0
                    file:text-sm file:font-semibold
                    file:bg-blue-50 file:text-blue-900 file:border file:border-blue-200
                    hover:file:bg-blue-100"
                />
              </div>
              <div className="flex items-center gap-2 px-3 py-1 bg-white rounded-full border border-blue-200">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Target:</label>
                <select
                  value={generateTarget}
                  onChange={(e) => setGenerateTarget(e.target.value)}
                  className="bg-transparent text-sm font-bold text-blue-900 focus:outline-none cursor-pointer"
                >
                  <option value="both">Both Sections</option>
                  <option value="quiz">Quiz Only</option>
                  <option value="coding">Coding Only</option>
                </select>
              </div>
              {['quiz', 'both'].includes(generateTarget) && (
                <div className="flex items-center gap-2 px-3 py-1 bg-white rounded-full border border-blue-200">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">To Section:</label>
                  <select
                    value={targetSection}
                    onChange={(e) => setTargetSection(e.target.value)}
                    className="bg-transparent text-sm font-bold text-blue-900 focus:outline-none cursor-pointer"
                  >
                    {sections.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              )}
              <div className="flex items-center gap-2 px-3 py-1 bg-white rounded-full border border-blue-200">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Count:</label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(parseInt(e.target.value) || 1)}
                  className="w-12 bg-transparent text-sm font-bold text-blue-900 focus:outline-none"
                />
              </div>
              <button
                onClick={handleGenerateFromPdf}
                disabled={generating || !selectedFile}
                className={`px-6 py-2 rounded-lg font-bold transition-all flex items-center gap-2 border ${generating || !selectedFile
                  ? 'bg-blue-50 text-blue-300 border-blue-100 cursor-not-allowed'
                  : 'bg-blue-900 text-white border-blue-900 hover:bg-blue-800'
                  }`}
              >
                {generating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Cpu size={18} />
                    Generate Questions
                  </>
                )}
              </button>
            </div>
          </div>
        </div>


        {/* Basic Info */}
        <div className="card shadow-sm border-blue-100 bg-white">
          <h2 className="text-lg font-bold text-blue-900 mb-4">Assessment Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="label">Title *</label>
              <input className="input-field" placeholder="e.g., Java Developer Assessment 2024"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <label className="label">Description</label>
              <textarea className="input-field" rows={3} placeholder="Assessment description..."
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <div>
              <label className="label">Duration (minutes)</label>
              <input className="input-field" type="number" min={15} max={240}
                value={form.durationMinutes}
                onChange={e => setForm({ ...form, durationMinutes: parseInt(e.target.value) })} />
            </div>
          </div>
        </div>

        {/* Coding Questions */}
        <div className="card shadow-sm border-blue-100 bg-white">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-blue-900 flex items-center gap-2">
              <span className="p-1.5 bg-blue-50 rounded-md border border-blue-100"><Code size={18} className="text-blue-900" /></span> Coding Questions ({codingQuestions.length})
            </h2>
            <button onClick={addCodingQuestion} className="btn-primary flex items-center gap-2 text-sm">
              <Plus size={16} /> Add Question
            </button>
          </div>

          {codingQuestions.map((q, i) => (
            <div key={i} className="border border-blue-100 rounded-lg p-5 mb-4 bg-white hover:border-blue-200 transition-colors">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-blue-800">Question {i + 1}</h3>
                <button onClick={() => setCodingQuestions(codingQuestions.filter((_, j) => j !== i))}
                  className="text-red-500 hover:text-red-700">
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="label">Title</label>
                  <input className="input-field" placeholder="e.g., Reverse a String"
                    value={q.title}
                    onChange={e => { const nq = [...codingQuestions]; nq[i].title = e.target.value; setCodingQuestions(nq); }} />
                </div>
                <div className="col-span-2">
                  <label className="label">Problem Description</label>
                  <textarea className="input-field" rows={4}
                    placeholder="Describe the problem, constraints, examples..."
                    value={q.description}
                    onChange={e => { const nq = [...codingQuestions]; nq[i].description = e.target.value; setCodingQuestions(nq); }} />
                </div>
                <div>
                  <label className="label">Difficulty</label>
                  <select className="input-field" value={q.difficulty}
                    onChange={e => { const nq = [...codingQuestions]; nq[i].difficulty = e.target.value; setCodingQuestions(nq); }}>
                    {DIFFICULTIES.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Marks</label>
                  <input className="input-field" type="number" min={1}
                    value={q.marks}
                    onChange={e => { const nq = [...codingQuestions]; nq[i].marks = parseInt(e.target.value); setCodingQuestions(nq); }} />
                </div>
                <div>
                  <label className="label">Sample Input</label>
                  <textarea className="input-field font-mono text-sm" rows={2}
                    value={q.sampleInput}
                    onChange={e => { const nq = [...codingQuestions]; nq[i].sampleInput = e.target.value; setCodingQuestions(nq); }} />
                </div>
                <div>
                  <label className="label">Sample Output</label>
                  <textarea className="input-field font-mono text-sm" rows={2}
                    value={q.sampleOutput}
                    onChange={e => { const nq = [...codingQuestions]; nq[i].sampleOutput = e.target.value; setCodingQuestions(nq); }} />
                </div>
              </div>

              {/* Test Cases */}
              <div className="mt-3">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">Test Cases</label>
                  <button onClick={() => {
                    const nq = [...codingQuestions];
                    nq[i].testCases.push({ input: '', expectedOutput: '', isHidden: true });
                    setCodingQuestions(nq);
                  }} className="text-xs font-bold text-gray-700 hover:text-black hover:underline flex items-center gap-1">
                    <Plus size={12} /> Add Test Case
                  </button>
                </div>
                {q.testCases.map((tc, j) => (
                  <div key={j} className="bg-gray-50 rounded p-3 mb-2 grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs text-gray-500">Input</label>
                      <textarea className="input-field font-mono text-xs mt-1" rows={2}
                        value={tc.input}
                        onChange={e => { const nq = [...codingQuestions]; nq[i].testCases[j].input = e.target.value; setCodingQuestions(nq); }} />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500">Expected Output</label>
                      <textarea className="input-field font-mono text-xs mt-1" rows={2}
                        value={tc.expectedOutput}
                        onChange={e => { const nq = [...codingQuestions]; nq[i].testCases[j].expectedOutput = e.target.value; setCodingQuestions(nq); }} />
                    </div>
                    <div className="col-span-2 flex items-center gap-2">
                      <input type="checkbox" id={`hidden-${i}-${j}`}
                        checked={tc.isHidden}
                        onChange={e => { const nq = [...codingQuestions]; nq[i].testCases[j].isHidden = e.target.checked; setCodingQuestions(nq); }} />
                      <label htmlFor={`hidden-${i}-${j}`} className="text-xs text-gray-500">Hidden test case</label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {codingQuestions.length === 0 && (
            <div className="text-center py-12 text-slate-400 border-2 border-dashed border-blue-50 rounded-lg bg-slate-50/50">
              <Code size={32} className="mx-auto mb-2 text-blue-200" />
              <p className="text-sm font-medium">No coding questions added yet</p>
            </div>
          )}
        </div>

        {/* Quiz Questions */}
        <div className="card shadow-sm border-blue-100 bg-white">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-blue-900 flex items-center gap-2">
              <span className="p-1.5 bg-blue-50 rounded-md border border-blue-100"><HelpCircle size={18} className="text-blue-900" /></span> Quiz Questions ({quizQuestions.length})
            </h2>
            <div className="flex gap-2">
              <input
                className="input-field text-sm py-1.5 px-3 w-48"
                placeholder="New section name..."
                value={newSectionName}
                onChange={e => setNewSectionName(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && addSection()}
              />
              <button onClick={addSection} className="btn-secondary text-xs px-4 py-1.5">
                Add Section
              </button>
            </div>
          </div>

          {sections.map((section, sIdx) => (
            <div key={sIdx} className="mb-8 border-l-4 border-blue-950 pl-5">
              <div className="flex justify-between items-center mb-5 bg-slate-50 px-5 py-4 rounded-lg border border-blue-100 shadow-sm">
                <div className="flex items-center gap-5">
                  <input
                    className="font-bold text-lg text-blue-900 bg-transparent border-b border-dashed border-blue-300 focus:outline-none"
                    value={section}
                    onChange={(e) => {
                      const newName = e.target.value;
                      const oldName = section;
                      const ns = [...sections];
                      ns[sIdx] = newName;
                      setSections(ns);
                      setQuizQuestions(quizQuestions.map(q => q.sectionName === oldName ? { ...q, sectionName: newName } : q));
                      if (targetSection === oldName) setTargetSection(newName);
                    }}
                  />
                  {section !== 'General' && (
                    <button onClick={() => removeSection(section)} className="text-slate-400 hover:text-red-500 transition-colors">
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
                <button onClick={() => addQuizQuestion(section)} className="btn-primary flex items-center gap-2 text-xs py-1.5 px-3">
                  <Plus size={14} /> Add Question
                </button>
              </div>

              {quizQuestions.map((q, i) => {
                if (q.sectionName !== section) return null;
                return (
                  <div key={i} className="border border-blue-50 rounded-lg p-5 mb-4 bg-white relative hover:border-blue-200 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold text-blue-800">Question</h3>
                      <button onClick={() => setQuizQuestions(quizQuestions.filter((_, j) => j !== i))}
                        className="text-red-500 hover:text-red-700 transition-colors"><Trash2 size={16} /></button>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <label className="label">Question Text</label>
                        <textarea className="input-field" rows={2}
                          placeholder="Enter your question..."
                          value={q.question}
                          onChange={e => { const nq = [...quizQuestions]; nq[i].question = e.target.value; setQuizQuestions(nq); }} />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {['A', 'B', 'C', 'D'].map(opt => (
                          <div key={opt}>
                            <label className="label">Option {opt}</label>
                            <input className="input-field"
                              value={q[`option${opt}`]}
                              onChange={e => { const nq = [...quizQuestions]; nq[i][`option${opt}`] = e.target.value; setQuizQuestions(nq); }} />
                          </div>
                        ))}
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="label">Correct Option</label>
                          <select className="input-field" value={q.correctOption}
                            onChange={e => { const nq = [...quizQuestions]; nq[i].correctOption = e.target.value; setQuizQuestions(nq); }}>
                            {['A', 'B', 'C', 'D'].map(o => <option key={o}>{o}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="label">Marks</label>
                          <input className="input-field" type="number" min={1}
                            value={q.marks}
                            onChange={e => { const nq = [...quizQuestions]; nq[i].marks = parseInt(e.target.value) || 0; setQuizQuestions(nq); }} />
                        </div>
                        <div>
                          <label className="label">Topic (Sub-label)</label>
                          <input className="input-field" placeholder="e.g., Logic, Grammar"
                            value={q.topic}
                            onChange={e => { const nq = [...quizQuestions]; nq[i].topic = e.target.value; setQuizQuestions(nq); }} />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              {quizQuestions.filter(q => q.sectionName === section).length === 0 && (
                <div className="text-center py-8 text-slate-400 border-2 border-dashed border-blue-50 rounded-lg bg-slate-50/50">
                  <p className="text-sm font-medium">No questions in this section yet</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Submit */}
        <div className="flex gap-3">
          <button onClick={handleSubmit} disabled={loading}
            className="btn-primary px-8 disabled:opacity-60">
            {loading ? 'Creating...' : 'Create Assessment'}
          </button>
          <button onClick={() => navigate('/admin')} className="btn-secondary">Cancel</button>
        </div>
      </div>
    </AdminLayout>
  );
}
