
import React, { useState, useEffect } from 'react';
import { 
  Users, BarChart2, MessageSquare, 
  TrendingUp, ThumbsUp, ArrowLeft, Star, Send, 
  RefreshCw, PieChart, Sparkles, Filter, Layout, Heart,
  UserPlus, Calendar, Trash2, ChevronRight, Search,
  ExternalLink, UserCheck, ShieldCheck, Image as ImageIcon,
  Type, Link as LinkIcon, CheckCircle2, X, Share2, Clock, 
  ArrowUpRight, Eye, EyeOff, FileText, Target
} from 'lucide-react';
import EvaluationRadar from './EvaluationRadar';
import { STORY_CONTENT } from '../constants';
import { StudentWork, CoCreationRecord } from '../types';
import { getStudentTaskProgress, calculateOverallProgress } from '../utils/taskProgressUtils';

interface RegisteredFamily {
  id: string;
  studentName: string;
  parentName: string;
  password: string;
  timestamp: string;
  taskProgress?: {
    storyCreation: number;
    characterDesign: number;
    sceneDesign: number;
    dialogueCreation: number;
    storyboard: number;
    finalAnimation: number;
    sharing: number;
  };
}

type TeacherView = 'overview' | 'roster';

const DashboardTeacher: React.FC<{ studentName?: string; parentName?: string; initialView?: string }> = ({ studentName, parentName, initialView }) => {
  const [view, setView] = useState<TeacherView>('overview');
  const [selectedRecord, setSelectedRecord] = useState<CoCreationRecord | null>(null);
  const [registeredFamilies, setRegisteredFamilies] = useState<RegisteredFamily[]>([]);
  const [cocreationRecords, setCocreationRecords] = useState<CoCreationRecord[]>([]);
  const [localWorks, setLocalWorks] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // 新学生表单状态
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentPassword, setNewStudentPassword] = useState('');
  
  // 密码显示状态
  const [passwordVisibility, setPasswordVisibility] = useState<{[key: string]: boolean}>({});
  const [newPasswordVisible, setNewPasswordVisible] = useState(false);

  useEffect(() => {
    // 清除可能存在的viewing_other_student，确保教师界面不受影响
    localStorage.removeItem('viewing_other_student');
    
    const loadData = () => {
      let families = JSON.parse(localStorage.getItem('ai_bridge_registered_families') || '[]');
      const records = JSON.parse(localStorage.getItem('ai_bridge_cocreation_records') || '[]');
      
      // 检查是否存在默认学生"张华"，如果没有则创建（仅在默认账户可见时）
  const zhangHuaExists = families.some((family: any) => family.studentName === '张华');
  if (!zhangHuaExists && localStorage.getItem('defaultAccountsVisible') !== 'false') {
        const defaultStudent: RegisteredFamily = {
          id: 'default-zhanghua',
          studentName: '张华',
          parentName: '张华家长',
          password: '12345678',
          timestamp: new Date().toLocaleString('zh-CN', { hour12: false })
        };
        families = [defaultStudent, ...families];
        localStorage.setItem('ai_bridge_registered_families', JSON.stringify(families));
      }
      
      // 检查是否存在默认学生"李明"，如果没有则创建（仅在默认账户可见时）
  const liMingExists = families.some((family: any) => family.studentName === '李明');
  if (!liMingExists && localStorage.getItem('defaultAccountsVisible') !== 'false') {
        const defaultStudent2: RegisteredFamily = {
          id: 'default-liming',
          studentName: '李明',
          parentName: '李明家长',
          password: '12345678',
          timestamp: new Date().toLocaleString('zh-CN', { hour12: false })
        };
        families = [defaultStudent2, ...families];
        localStorage.setItem('ai_bridge_registered_families', JSON.stringify(families));
      }
      
      setRegisteredFamilies(families);
      setCocreationRecords(records);
    };
    loadData();
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, []);

  const classAverageStats = {
    understanding: 78,
    creation: 65,
    collaboration: 82,
    expression: 55,
    aiUsage: 90
  };

  const getStudentScore = (sName: string) => {
    const pr = JSON.parse(localStorage.getItem(`peer_ratings_${sName}`) || '{"understanding":3,"creation":3,"collaboration":3,"expression":3,"aiUsage":3}');
    const sr = JSON.parse(localStorage.getItem(`self_ratings_${sName}`) || '{"understanding":0,"creation":0,"collaboration":0,"expression":0,"aiUsage":0}');
    const tr = JSON.parse(localStorage.getItem(`teacher_ratings_${sName}`) || '{"understanding":3,"creation":3,"collaboration":3,"expression":3,"aiUsage":3}');
    
    const calcAvg = (key: string) => Math.round((sr[key] + pr[key] + tr[key]) / 3 * 20);
    return Math.round((calcAvg('understanding') + calcAvg('creation') + calcAvg('collaboration') + calcAvg('expression') + calcAvg('aiUsage')) / 5);
  };

  const getTeacherAvgRating = (sName: string) => {
    const tr = JSON.parse(localStorage.getItem(`teacher_ratings_${sName}`) || '{"understanding":3,"creation":3,"collaboration":3,"expression":3,"aiUsage":3}');
    const values = Object.values(tr) as number[];
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    return Math.round(avg * 10) / 10;
  };

  // 任务进度组件
  const TaskProgressDisplay = ({ studentName }: { studentName: string }) => {
    const taskProgress = getStudentTaskProgress(studentName);
    const overallProgress = calculateOverallProgress(taskProgress);
    
    const taskLabels = {
      storyCreation: '故事创作',
      characterDesign: '角色设计',
      sceneDesign: '场景设计',
      dialogueCreation: '对话创作',
      storyboard: '故事板',
      finalAnimation: '动画制作',
      sharing: '分享展示'
    };
    
    const taskColors = {
      storyCreation: 'bg-blue-500',
      characterDesign: 'bg-green-500',
      sceneDesign: 'bg-yellow-500',
      dialogueCreation: 'bg-purple-500',
      storyboard: 'bg-pink-500',
      finalAnimation: 'bg-indigo-500',
      sharing: 'bg-red-500'
    };
    
    return (
      <div className="w-full max-w-xs">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-gray-700">总体进度</span>
          <span className="text-xs font-bold text-gray-900">{overallProgress}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
          <div 
            className="bg-gradient-to-r from-blue-400 to-purple-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${overallProgress}%` }}
          ></div>
        </div>
        
        <div className="grid grid-cols-2 gap-1 text-xs">
          {Object.entries(taskProgress).map(([key, value]) => (
            <div key={key} className="flex items-center gap-1">
              <div className={`w-2 h-2 rounded-full ${taskColors[key as keyof typeof taskColors]}`}></div>
              <span className="text-gray-600 truncate">{taskLabels[key as keyof typeof taskLabels]}:</span>
              <span className="font-bold text-gray-800">{value}%</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const deleteRecord = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!window.confirm('确定要彻底删除该学生成果吗？此操作不可撤销。')) return;
    
    const allRecords = JSON.parse(localStorage.getItem('ai_bridge_cocreation_records') || '[]');
    const updatedRecords = allRecords.filter((r: CoCreationRecord) => r.id !== id);
    localStorage.setItem('ai_bridge_cocreation_records', JSON.stringify(updatedRecords));
    setCocreationRecords([...updatedRecords]);
    
    if (selectedRecord?.id === id) {
      setSelectedRecord(null);
    }
  };

  const deleteMockWork = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('确定要从墙上移除这项展示作品吗？')) return;
    setLocalWorks(prev => prev.filter(w => w.id !== id));
  };

  // 添加新学生
  const addNewStudent = () => {
    if (!newStudentName.trim() || !newStudentPassword.trim()) {
      alert('请填写完整的学生信息');
      return;
    }
    
    const newFamily: RegisteredFamily = {
      id: Date.now().toString(),
      studentName: newStudentName.trim(),
      parentName: '家长', // 默认值，不再需要输入
      password: newStudentPassword.trim(),
      timestamp: new Date().toLocaleString('zh-CN', { hour12: false })
    };
    
    const updatedFamilies = [...registeredFamilies, newFamily];
    setRegisteredFamilies(updatedFamilies);
    localStorage.setItem('ai_bridge_registered_families', JSON.stringify(updatedFamilies));
    
    // 清空表单
    setNewStudentName('');
    setNewStudentPassword('');
    
    alert(`学生 ${newStudentName} 添加成功！`);
  };

  // 更新学生密码
  const updateStudentPassword = (id: string, newPassword: string) => {
    const updatedFamilies = registeredFamilies.map(family => 
      family.id === id ? { ...family, password: newPassword } : family
    );
    setRegisteredFamilies(updatedFamilies);
    localStorage.setItem('ai_bridge_registered_families', JSON.stringify(updatedFamilies));
  };

  // 切换密码可见性
  const togglePasswordVisibility = (id: string) => {
    setPasswordVisibility(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // 删除学生
  const deleteStudent = (id: string) => {
    // 检查是否是默认学生"张华"或"李明"
    const familyToDelete = registeredFamilies.find(f => f.id === id);
    if (familyToDelete && (familyToDelete.studentName === '张华' || familyToDelete.studentName === '李明')) {
      alert(`默认学生"${familyToDelete.studentName}"不能被删除！`);
      return;
    }
    
    if (!window.confirm('确定要删除该学生吗？此操作不可撤销。')) return;
    
    const families = [...registeredFamilies];
    const familyIndex = families.findIndex(f => f.id === id);
    
    if (familyIndex !== -1) {
      const studentName = families[familyIndex].studentName;
      
      // 删除学生记录
      families.splice(familyIndex, 1);
      setRegisteredFamilies(families);
      localStorage.setItem('ai_bridge_registered_families', JSON.stringify(families));
      
      // 删除相关的评分和记录
      localStorage.removeItem(`self_ratings_${studentName}`);
      localStorage.removeItem(`peer_ratings_${studentName}`);
      localStorage.removeItem(`teacher_ratings_${studentName}`);
      localStorage.removeItem(`teacher_comments_${studentName}`);
      
      // 删除满意度评分
      const teacherSatisfactionRatings = JSON.parse(localStorage.getItem('ai_bridge_teacher_satisfaction_ratings') || '{}');
      if (teacherSatisfactionRatings[studentName]) {
        delete teacherSatisfactionRatings[studentName];
        localStorage.setItem('ai_bridge_teacher_satisfaction_ratings', JSON.stringify(teacherSatisfactionRatings));
      }
      
      // 删除相关的作品记录
      const allRecords = JSON.parse(localStorage.getItem('ai_bridge_cocreation_records') || '[]');
      const updatedRecords = allRecords.filter((r: CoCreationRecord) => r.studentName !== studentName);
      localStorage.setItem('ai_bridge_cocreation_records', JSON.stringify(updatedRecords));
      setCocreationRecords([...updatedRecords]);
      
      // 删除所有与该学生相关的互评数据
      const allKeys = Object.keys(localStorage);
      allKeys.forEach(key => {
        // 删除该学生对其他学生的评分
        if (key.startsWith(`peer_ratings_from_${studentName}_to_`)) {
          localStorage.removeItem(key);
        }
        // 删除其他学生对该学生的评分
        if (key.includes(`_to_${studentName}`)) {
          localStorage.removeItem(key);
        }
      });
    }
  };

  // --- 成果点评反馈子页面 ---
  if (selectedRecord) {
    // 获取该学生的所有作品记录
    const studentRecords = cocreationRecords.filter(r => r.studentName === selectedRecord.studentName);
    // 获取该学生的教师评分
    const [teacherRatings, setTeacherRatings] = useState(() => {
      const savedTeacherRatings = localStorage.getItem(`teacher_ratings_${selectedRecord.studentName}`);
      return savedTeacherRatings ? JSON.parse(savedTeacherRatings) : {
        understanding: 0,
        creation: 0,
        collaboration: 0,
        expression: 0,
        aiUsage: 0
      };
    });
    // 获取该学生的教师评语
    const [teacherComment, setTeacherComment] = useState(() => {
      const savedTeacherComment = localStorage.getItem(`teacher_comment_${selectedRecord.studentName}`);
      return savedTeacherComment || '';
    });
    
    // 评分组件
    const StarRating = ({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) => (
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-bold text-gray-700 w-32">{label}</span>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => onChange(star)}
              className="transition-colors"
            >
              <Star
                size={20}
                className={star <= value ? "text-yellow-500 fill-yellow-500" : "text-gray-300"}
              />
            </button>
          ))}
        </div>
      </div>
    );
    
    // 更新评分的函数
    const updateRating = (dimension: string, value: number) => {
      const newRatings = { ...teacherRatings, [dimension]: value };
      setTeacherRatings(newRatings);
      localStorage.setItem(`teacher_ratings_${selectedRecord.studentName}`, JSON.stringify(newRatings));
    };
    
    // 更新评语的函数
    const updateComment = (comment: string) => {
      setTeacherComment(comment);
      localStorage.setItem(`teacher_comment_${selectedRecord.studentName}`, comment);
    };
    
    return (
      <div className="min-h-screen bg-[#fcfaf7] pb-24">
        <div className="fixed top-0 inset-x-0 h-20 bg-white/90 backdrop-blur-xl border-b flex items-center px-8 z-50">
          <button onClick={() => setSelectedRecord(null)} className="p-3 bg-gray-50 rounded-2xl hover:bg-gray-100 mr-4 transition-all">
            <ArrowLeft size={24} />
          </button>
          <div className="flex-1">
            <h2 className="text-xl font-black">学生作品与评价：{selectedRecord.studentName}</h2>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">共 {studentRecords.length} 件作品</p>
          </div>
        </div>

        <div className="pt-28 px-6 max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-6">
          {/* 第一板块：学生所有作品 */}
          <div className="bg-white p-10 rounded-[4rem] shadow-xl border border-gray-100">
            <h3 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-2">
              <FileText className="text-indigo-600" size={24} />
              学生作品列表
            </h3>
            
            {studentRecords.length > 0 ? (
              <div className="space-y-4">
                {studentRecords.map((record, index) => (
                  <div key={record.id} className="bg-gray-50 p-6 rounded-2xl border border-gray-200 hover:border-indigo-300 transition-all">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="text-lg font-bold text-gray-900 mb-2">{record.title}</h4>
                        <p className="text-sm text-gray-500 mb-3">提交时间：{record.timestamp}</p>
                        <div className="bg-white p-4 rounded-xl border border-gray-100">
                          <p className="text-xs text-gray-400 font-mono break-all">{record.content}</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => window.open(record.content, '_blank')} 
                        className="ml-4 p-3 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-600 hover:text-white transition-all"
                      >
                        <ExternalLink size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <FileText size={48} className="mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500 font-bold">该学生暂无提交的作品</p>
              </div>
            )}
          </div>
          
          {/* 第二板块：教师点评 */}
          <div className="bg-white p-10 rounded-[4rem] shadow-xl border border-gray-100">
            <h3 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-2">
              <MessageSquare className="text-orange-500" size={24} />
              教师点评与评分
            </h3>
            
            {/* 五维评分 */}
            <div className="mb-8">
              <h4 className="text-lg font-bold text-gray-900 mb-4">五维成长评分</h4>
              <div className="bg-gray-50 p-6 rounded-2xl">
                <StarRating 
                  label="理解能力" 
                  value={teacherRatings.understanding} 
                  onChange={(value) => updateRating('understanding', value)} 
                />
                <StarRating 
                  label="创造能力" 
                  value={teacherRatings.creation} 
                  onChange={(value) => updateRating('creation', value)} 
                />
                <StarRating 
                  label="协作能力" 
                  value={teacherRatings.collaboration} 
                  onChange={(value) => updateRating('collaboration', value)} 
                />
                <StarRating 
                  label="表达能力" 
                  value={teacherRatings.expression} 
                  onChange={(value) => updateRating('expression', value)} 
                />
                <StarRating 
                  label="AI应用" 
                  value={teacherRatings.aiUsage} 
                  onChange={(value) => updateRating('aiUsage', value)} 
                />
              </div>
            </div>
            
            {/* 教师评语 */}
            <div className="mb-8">
              <h4 className="text-lg font-bold text-gray-900 mb-4">教师评语</h4>
              <textarea 
                value={teacherComment}
                onChange={(e) => updateComment(e.target.value)}
                placeholder="在这里输入您的评价与指导..." 
                className="w-full bg-gray-50 border-none rounded-3xl p-6 h-32 outline-none font-bold text-gray-700"
              />
            </div>
            
            {/* 保存按钮 */}
            <button 
              onClick={() => {
                alert('评价已保存！学生可以在自己的评价页面中查看您的评分和评语。');
                setSelectedRecord(null);
              }} 
              className="w-full py-6 bg-indigo-900 text-white rounded-[2rem] font-black shadow-2xl active:scale-95 transition-all"
            >
              保存评价并发送给学生
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- 子页面：参与学生花名册 ---
  if (view === 'roster') {
    const filteredFamilies = registeredFamilies.filter(f => 
      f.studentName.includes(searchTerm) || f.parentName.includes(searchTerm)
    );

    return (
      <div className="min-h-screen bg-[#fcfaf7]">
        <div className="fixed top-0 inset-x-0 h-24 bg-white/90 backdrop-blur-xl border-b border-gray-100 flex items-center px-8 z-50">
          <button onClick={() => setView('overview')} className="mr-6 p-4 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-all"><ArrowLeft size={24} /></button>
          <div className="flex-1">
            <h2 className="text-2xl font-black text-gray-900">参与学生花名册</h2>
            <p className="text-xs text-gray-400 font-bold tracking-widest uppercase">Registered Students & Families</p>
          </div>
        </div>

        <div className="pt-32 pb-32 px-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
           <div className="bg-white p-4 rounded-[2.5rem] shadow-xl border border-gray-100 flex items-center gap-4">
             <div className="p-4 bg-gray-50 rounded-full ml-2"><Search className="text-gray-400" size={24} /></div>
             <input type="text" placeholder="按姓名搜索学生或家长..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="flex-1 bg-transparent py-4 outline-none font-bold text-gray-800 text-lg placeholder:text-gray-200" />
           </div>

           {/* 添加学生表单 */}
           <div className="bg-white p-6 rounded-[2.5rem] shadow-xl border border-gray-100">
             <h3 className="text-lg font-black text-gray-900 mb-4">添加新学生</h3>
             <div className="flex gap-4 items-end">
               <div className="flex-1">
                 <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">学生姓名</label>
                 <input 
                   type="text" 
                   value={newStudentName} 
                   onChange={(e) => setNewStudentName(e.target.value)} 
                   className="w-full px-4 py-3 border border-gray-300 rounded-xl font-bold text-gray-800"
                   placeholder="输入学生姓名"
                 />
               </div>
               <div className="flex-1">
                 <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">密码</label>
                 <div className="relative">
                   <input 
                     type={newPasswordVisible ? "text" : "password"} 
                     value={newStudentPassword} 
                     onChange={(e) => setNewStudentPassword(e.target.value)} 
                     className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-xl font-bold text-gray-800"
                     placeholder="输入密码"
                   />
                   <button
                     type="button"
                     onClick={() => setNewPasswordVisible(!newPasswordVisible)}
                     className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                   >
                     {newPasswordVisible ? <EyeOff size={16} /> : <Eye size={16} />}
                   </button>
                 </div>
               </div>
               <button 
                 onClick={addNewStudent} 
                 className="px-8 py-3 bg-slate-900 text-white rounded-xl font-black shadow-lg hover:scale-105 active:scale-95 transition-all"
               >
                 添加学生
               </button>
             </div>
           </div>

           <div className="bg-white rounded-[3.5rem] shadow-xl border border-gray-100 overflow-hidden">
             <table className="w-full text-left">
               <thead>
                 <tr className="bg-slate-900 text-white">
                   <th className="px-10 py-7 text-[11px] font-black uppercase tracking-widest">学生姓名</th>
                   <th className="px-10 py-7 text-[11px] font-black uppercase tracking-widest">密码</th>
                   <th className="px-10 py-7 text-[11px] font-black uppercase tracking-widest">入驻时间</th>
                   <th className="px-10 py-7 text-[11px] font-black uppercase tracking-widest text-right">操作</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-gray-100">
                 {filteredFamilies.map((family) => (
                   <tr key={family.id} className={`hover:bg-indigo-50/30 transition-all ${family.studentName === '张华' || family.studentName === '李明' ? 'bg-blue-50' : ''}`}>
                      <td className="px-10 py-8 font-black text-slate-800 text-lg whitespace-nowrap">
                         {family.studentName}
                         {(family.studentName === '张华' || family.studentName === '李明') && <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-600 text-xs rounded-full inline-block">默认账户</span>}
                       </td>
                     <td className="px-10 py-8 font-bold text-slate-500">
                       <div className="flex items-center gap-2">
                         <input 
                           type={passwordVisibility[family.id] ? "text" : "password"} 
                           value={family.password || '12345678'} 
                           onChange={(e) => updateStudentPassword(family.id, e.target.value)}
                           className="flex-1 px-3 py-1 border border-gray-300 rounded-lg text-center"
                           placeholder="密码"
                         />
                         <button
                           type="button"
                           onClick={() => togglePasswordVisibility(family.id)}
                           className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                         >
                           {passwordVisibility[family.id] ? <EyeOff size={16} /> : <Eye size={16} />}
                         </button>
                       </div>
                     </td>
                     <td className="px-10 py-8 text-xs font-bold text-gray-400">{family.timestamp}</td>
                     <td className="px-10 py-8 text-right">
                       <div className="flex gap-2 justify-end">
                         {family.studentName !== '张华' && family.studentName !== '李明' && (
                           <button 
                             onClick={() => deleteStudent(family.id)} 
                             className="px-6 py-2 bg-red-600 text-white rounded-xl text-xs font-black shadow-lg hover:scale-105 active:scale-95 transition-all"
                           >
                             删除学生
                           </button>
                         )}
                       </div>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fcfaf7] pb-32">
      <div className="bg-[#1a365d] text-white p-12 rounded-b-[5rem] shadow-2xl relative overflow-hidden mb-16">
        <div className="absolute top-0 right-0 opacity-5 pointer-events-none -translate-y-20 translate-x-20">
           <Layout size={600} strokeWidth={0.5} />
        </div>

        <div className="flex items-center justify-between relative z-10 mb-16">
           <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                <p className="text-orange-400 text-xs font-black tracking-widest uppercase">Center for Teaching Excellence</p>
              </div>
              <h1 className="text-5xl font-black tracking-tighter">教学指挥中台</h1>
           </div>
           <div className="flex gap-4">
             <button onClick={() => window.location.reload()} className="p-5 bg-white/10 rounded-3xl border border-white/10 hover:bg-white/20 transition-all"><RefreshCw size={28} /></button>
           </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 relative z-10">
          <button onClick={() => { setView('roster'); setSearchTerm(''); }} className="bg-white/10 backdrop-blur-xl border-2 border-white/5 p-8 rounded-[2.5rem] text-left hover:bg-white/20 transition-all group">
            <Users size={24} className="text-white mb-4" />
            <p className="text-white/50 text-[10px] font-black tracking-widest mb-1 uppercase">参与学生</p>
            <h3 className="text-4xl font-black tracking-tight">{registeredFamilies.length}</h3>
          </button>
          


          <div className="bg-white/10 backdrop-blur-xl border-2 border-white/5 p-8 rounded-[2.5rem]">
            <TrendingUp size={24} className="text-white mb-4" />
            <p className="text-white/50 text-[10px] font-black tracking-widest mb-1 uppercase">任务进度</p>
            <h3 className="text-4xl font-black tracking-tight">82%</h3>
          </div>

          <div className="bg-white/10 backdrop-blur-xl border-2 border-white/5 p-8 rounded-[2.5rem]">
            <Heart size={24} className="text-white mb-4" />
            <p className="text-white/50 text-[10px] font-black tracking-widest mb-1 uppercase">满意度</p>
            <h3 className="text-4xl font-black tracking-tight">98%</h3>
          </div>
        </div>
      </div>

      <div className="px-10 max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-1 space-y-10">
          <EvaluationRadar data={classAverageStats} title="班级五维成长平均值" />
          <div className="bg-white p-10 rounded-[4rem] shadow-xl border border-gray-100">
            <h3 className="text-xl font-black text-gray-900 mb-8 flex items-center gap-3"><Sparkles size={24} className="text-orange-500" /> AI 实时学情简报</h3>
            <div className="space-y-6">
              <div className="p-6 bg-indigo-50/50 rounded-3xl border border-indigo-100">
                <p className="text-indigo-900 text-sm font-bold leading-relaxed italic">"今日已有 {registeredFamilies.length} 位学生完成初步登录，共收集了 {cocreationRecords.length} 项学习成果记录。"</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-12">
          <div className="flex items-center justify-between">
            <h3 className="text-3xl font-black text-gray-900 tracking-tight">学生互动广场</h3>
            <button onClick={() => {
              // 跳转到家庭空间的学生广场
              const url = new URL(window.location.href);
              url.searchParams.set('role', 'family');
              url.searchParams.set('view', 'student_square');
              window.location.href = url.toString();
            }} className="bg-indigo-900 text-white px-8 py-4 rounded-2xl font-black text-sm shadow-xl active:scale-95 transition-transform">进入学生广场</button>
          </div>

          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-[4rem] p-12 text-center border border-indigo-100">
            <div className="max-w-2xl mx-auto space-y-8">
              <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center mx-auto">
                <Users size={40} className="text-indigo-600" />
              </div>
              <div>
                <h4 className="text-2xl font-black text-gray-900 mb-4">查看学生互动广场</h4>
                <p className="text-gray-600 leading-relaxed">
                  在学生互动广场中，您可以查看所有学生的学习成果、评分情况和共创记录，
                  并对学生作品进行点评和互动。这是一个展示学生学习进展和创意成果的综合平台。
                </p>
              </div>
              <div className="grid grid-cols-3 gap-6 text-center">
                <div className="bg-white rounded-2xl p-6 shadow-sm">
                  <div className="text-3xl font-black text-indigo-600 mb-2">{registeredFamilies.length}</div>
                  <div className="text-sm text-gray-500 font-medium">注册学生</div>
                </div>
                <div className="bg-white rounded-2xl p-6 shadow-sm">
                  <div className="text-3xl font-black text-purple-600 mb-2">{cocreationRecords.length}</div>
                  <div className="text-sm text-gray-500 font-medium">共创作品</div>
                </div>
                <div className="bg-white rounded-2xl p-6 shadow-sm">
                  <div className="text-3xl font-black text-pink-600 mb-2">∞</div>
                  <div className="text-sm text-gray-500 font-medium">互动可能</div>
                </div>
              </div>
              <button 
                onClick={() => {
                  // 跳转到家庭空间的学生广场
                  const url = new URL(window.location.href);
                  url.searchParams.set('role', 'family');
                  url.searchParams.set('view', 'student_square');
                  window.location.href = url.toString();
                }}
                className="inline-flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-[2rem] font-black shadow-xl hover:shadow-2xl active:scale-95 transition-all"
              >
                <Users size={24} />
                进入学生互动广场
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          {/* 任务进度栏目 */}
          <div className="mt-12">
            <h3 className="text-3xl font-black text-gray-900 tracking-tight mb-8">学生任务进度</h3>
            <div className="bg-white rounded-[4rem] shadow-xl border border-gray-100 p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {registeredFamilies.map((family) => (
                  <div key={family.id} className="bg-gray-50 rounded-3xl p-6 border border-gray-200">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600 font-black text-lg">
                        {family.studentName[0]}
                      </div>
                      <div>
                        <h4 className="text-lg font-black text-gray-900">{family.studentName}</h4>
                        <p className="text-xs text-gray-500 font-bold">学习进度跟踪</p>
                      </div>
                    </div>
                    <TaskProgressDisplay studentName={family.studentName} />
                  </div>
                ))}
              </div>
              {registeredFamilies.length === 0 && (
                <div className="text-center py-20">
                  <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Users size={40} className="text-gray-400" />
                  </div>
                  <p className="text-gray-500 font-bold text-lg">暂无学生数据</p>
                  <p className="text-gray-400 text-sm mt-2">请先添加学生以查看任务进度</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardTeacher;
