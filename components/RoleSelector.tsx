
import React, { useState, useEffect } from 'react';
import { UserRole } from '../types';
import { School, Home, Sparkles, BookOpen, User, Heart, ArrowRight, ArrowLeft, Info, Eye, EyeOff, Lock, Check } from 'lucide-react';
import { STORY_CONTENT } from '../constants';

interface RoleSelectorProps {
  onSelect: (role: UserRole, sName?: string, pName?: string) => void;
}

const RoleSelector: React.FC<RoleSelectorProps> = ({ onSelect }) => {
  const [step, setStep] = useState<'role' | 'family-login' | 'teacher-login'>('role');
  const [sName, setSName] = useState('');
  const [familyPassword, setFamilyPassword] = useState('');
  const [pName, setPName] = useState('');
  const [teacherName, setTeacherName] = useState('缪老师');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [showFamilyPassword, setShowFamilyPassword] = useState(false);
  const [showTeacherPassword, setShowTeacherPassword] = useState(false);
  const [rememberFamilyPassword, setRememberFamilyPassword] = useState(false);
  const [rememberPassword, setRememberPassword] = useState(false);
  const [showError, setShowError] = useState(false);
  const [teacherLoginError, setTeacherLoginError] = useState(false);
  const [defaultAccountsVisible, setDefaultAccountsVisible] = useState(true);

  // 从localStorage读取记住的密码
  useEffect(() => {
    // 老师密码
    const savedTeacherPassword = localStorage.getItem('teacherPassword');
    const shouldRememberTeacher = localStorage.getItem('rememberTeacherPassword') === 'true';
    
    if (savedTeacherPassword && shouldRememberTeacher) {
      setTeacherPassword(savedTeacherPassword);
      setRememberPassword(true);
    } else {
      setTeacherPassword('12345678');
      setRememberPassword(true); // 默认勾选记住密码
    }
    
    // 家庭密码（学生和家长共用）
    const savedFamilyPassword = localStorage.getItem('familyPassword');
    const shouldRememberFamily = localStorage.getItem('rememberFamilyPassword') === 'true';
    
    if (savedFamilyPassword && shouldRememberFamily) {
      setFamilyPassword(savedFamilyPassword);
      setRememberFamilyPassword(true);
    } else {
      setFamilyPassword('12345678');
      setRememberFamilyPassword(true); // 默认勾选记住密码
    }
  }, []);

  // 自动填充默认账户信息（仅在默认账户可见时）
  useEffect(() => {
    const defaultAccountsVisible = localStorage.getItem('defaultAccountsVisible') !== 'false';
    if (defaultAccountsVisible) {
      // 获取教师创建的学生账户列表
      const registeredFamilies = JSON.parse(localStorage.getItem('ai_bridge_registered_families') || '[]');
      // 查找默认学生账户（优先查找张华，其次是李明）
      const defaultStudent = registeredFamilies.find((family: any) => 
        family.id === 'default-zhanghua' || family.studentName === '张华'
      ) || registeredFamilies.find((family: any) => 
        family.id === 'default-liming' || family.studentName === '李明'
      );
      
      // 如果找到默认账户，则填充表单
      if (defaultStudent) {
        setSName(defaultStudent.studentName);
        setPName(defaultStudent.parentName);
        setFamilyPassword(defaultStudent.password);
      } else {
        // 如果没有找到教师创建的默认账户，则使用硬编码的默认值
        // 随机选择张华或李明作为默认填充
        const useZhangHua = Math.random() < 0.5;
        setSName(useZhangHua ? '张华' : '李明');
        setPName(useZhangHua ? '张华家长' : '李明家长');
        // 保留已设置的密码（可能是记住的密码或默认密码）
      }
    }
  }, []);

  const handleFamilySubmit = () => {
    if (!sName.trim() || !pName.trim() || !familyPassword.trim()) {
      setShowError(true);
      return;
    }
    
    // 获取教师创建的学生账户列表
    const registeredFamilies = JSON.parse(localStorage.getItem('ai_bridge_registered_families') || '[]');
    const studentRecord = registeredFamilies.find((family: any) => family.studentName === sName);
    
    // 检查是否是硬编码的默认账户
    const isHardcodedDefaultAccount = 
      (sName === '张华' && pName === '张华家长') || 
      (sName === '李明' && pName === '李明家长');
    
    // 如果不是注册学生且不是硬编码默认账户，则显示错误
    if (!studentRecord && !isHardcodedDefaultAccount) {
      setShowError(true);
      return;
    }
    
    // 验证密码是否匹配
    const expectedPassword = studentRecord ? studentRecord.password : '12345678';
    if (expectedPassword !== familyPassword) {
      setShowError(true);
      return;
    }
    
    // 如果是硬编码默认账户且登录成功，则将其添加到注册列表中
    if (isHardcodedDefaultAccount && !studentRecord) {
      const newDefaultAccount = {
        id: sName === '张华' ? 'default-zhanghua' : 'default-liming',
        studentName: sName,
        parentName: pName,
        password: familyPassword,
        timestamp: new Date().toLocaleString('zh-CN', { hour12: false })
      };
      const updatedFamilies = [newDefaultAccount, ...registeredFamilies];
      localStorage.setItem('ai_bridge_registered_families', JSON.stringify(updatedFamilies));
    }
    
    // 处理记住密码功能
    if (rememberFamilyPassword) {
      localStorage.setItem('familyPassword', familyPassword);
      localStorage.setItem('rememberFamilyPassword', 'true');
    } else {
      localStorage.removeItem('familyPassword');
      localStorage.removeItem('rememberFamilyPassword');
    }
    
    onSelect(UserRole.FAMILY, sName, pName);
  };

  const handleTeacherSubmit = () => {
    if (teacherName !== '缪老师' || teacherPassword !== '12345678') {
      setTeacherLoginError(true);
      return;
    }
    
    // 处理记住密码功能
    if (rememberPassword) {
      localStorage.setItem('teacherPassword', teacherPassword);
      localStorage.setItem('rememberTeacherPassword', 'true');
    } else {
      localStorage.removeItem('teacherPassword');
      localStorage.removeItem('rememberTeacherPassword');
    }
    
    onSelect(UserRole.TEACHER, teacherName);
  };

  const handleTeacherLoginClick = () => {
    setStep('teacher-login');
    setTeacherLoginError(false);
    // 重置教师密码为默认值或记住的密码
    const savedTeacherPassword = localStorage.getItem('teacherPassword');
    const shouldRememberTeacher = localStorage.getItem('rememberTeacherPassword') === 'true';
    
    if (savedTeacherPassword && shouldRememberTeacher) {
      setTeacherPassword(savedTeacherPassword);
    } else {
      setTeacherPassword('12345678');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#fcfaf7] overflow-hidden">
      {/* 装饰性背景 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-200 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-200 rounded-full blur-[100px]"></div>
      </div>

      <div className="text-center mb-16 relative z-10">
        <div className="inline-flex items-center justify-center w-24 h-24 mb-8 relative">
          <div className="absolute inset-0 border-2 border-indigo-900/20 rounded-full animate-spin-slow"></div>
          <div className="bg-white p-5 rounded-full shadow-2xl text-indigo-900">
            <BookOpen size={40} />
          </div>
        </div>
        <h1 className="text-5xl font-black text-[#1a365d] mb-4 tracking-tighter">
          智绘鹊桥
        </h1>
        <p className="text-orange-500 font-bold tracking-[0.3em] text-xs uppercase">AI-Bridge Education Platform</p>
      </div>

      <div className="w-full max-w-4xl relative z-10 transition-all duration-500">
        {step === 'role' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-10 duration-700">
            <button
                  onClick={handleTeacherLoginClick}
                  className="group bg-white/80 backdrop-blur-xl p-12 rounded-[4rem] shadow-2xl hover:shadow-indigo-100 hover:border-indigo-600 border-2 border-transparent transition-all text-left"
                >
              <div className="p-6 bg-indigo-50 rounded-[2rem] text-indigo-900 mb-10 inline-block group-hover:scale-110 transition-transform">
                <School size={48} />
              </div>
              <h2 className="text-3xl font-black text-gray-900 mb-4">我是老师</h2>
              <p className="text-gray-400 font-medium leading-relaxed">
                进入教学指挥中台，发布任务并查看全班多元评价数据。
              </p>
            </button>

            <button
              onClick={() => {
                setStep('family-login');
                setShowError(false);
                // 重置家庭密码为默认值或记住的密码
                const savedFamilyPassword = localStorage.getItem('familyPassword');
                const shouldRememberFamily = localStorage.getItem('rememberFamilyPassword') === 'true';
                
                if (savedFamilyPassword && shouldRememberFamily) {
                  setFamilyPassword(savedFamilyPassword);
                } else {
                  setFamilyPassword('12345678');
                }
              }}
              className="group bg-white/80 backdrop-blur-xl p-12 rounded-[4rem] shadow-2xl hover:shadow-orange-100 hover:border-orange-500 border-2 border-transparent transition-all text-left"
            >
              <div className="p-6 bg-orange-50 rounded-[2rem] text-orange-600 mb-10 inline-block group-hover:scale-110 transition-transform">
                <Home size={48} />
              </div>
              <h2 className="text-3xl font-black text-gray-900 mb-4">家长与学生</h2>
              <p className="text-gray-400 font-medium leading-relaxed">
                开启亲子共创空间，让AI成为连接家庭与学校的“鹊桥”。
              </p>
            </button>
          </div>
        ) : step === 'teacher-login' ? (
                  <div className="bg-white/80 backdrop-blur-xl p-10 rounded-[3rem] shadow-2xl max-w-md mx-auto animate-in fade-in slide-in-from-bottom-10 duration-700">
                    <div className="text-center mb-8">
                      <div className="inline-flex items-center justify-center w-20 h-20 bg-indigo-50 rounded-full mb-4">
                        <User className="text-indigo-900" size={36} />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-800 mb-2">教师登录</h2>
                      <p className="text-gray-600">请输入您的教师账号信息</p>
                    </div>
                    
                    <div className="space-y-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          用户名
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            value={teacherName}
                            onChange={(e) => setTeacherName(e.target.value)}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none transition-colors"
                            placeholder="请输入用户名"
                          />
                          <User className="absolute right-3 top-3.5 text-gray-400" size={20} />
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          密码
                        </label>
                        <div className="relative">
                          <input
                            type={showTeacherPassword ? "text" : "password"}
                            value={teacherPassword}
                            onChange={(e) => setTeacherPassword(e.target.value)}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none transition-colors pr-12"
                            placeholder="请输入密码"
                          />
                          <button
                            type="button"
                            onClick={() => setShowTeacherPassword(!showTeacherPassword)}
                            className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600 transition-colors"
                          >
                            {showTeacherPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                          </button>
                        </div>
                      </div>
                      
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="remember"
                          checked={rememberPassword}
                          onChange={(e) => setRememberPassword(e.target.checked)}
                          className="w-4 h-4 text-indigo-600 border-2 border-gray-300 rounded focus:ring-indigo-500 focus:ring-2"
                        />
                        <label htmlFor="remember" className="ml-2 text-sm text-gray-700">
                          记住密码
                        </label>
                      </div>
                      
                      {teacherLoginError && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                          用户名或密码错误，请重试
                        </div>
                      )}
                      
                      <div className="flex gap-4 pt-4">
                        <button
                          onClick={() => setStep('role')}
                          className="flex-1 px-6 py-3 border-2 border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                        >
                          返回
                        </button>
                        <button
                          onClick={handleTeacherSubmit}
                          className="flex-1 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all font-medium shadow-lg"
                        >
                          登录
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
          <div className="max-w-xl mx-auto animate-in zoom-in-95 duration-500">
            <div className="bg-white/90 backdrop-blur-2xl rounded-[4rem] p-12 shadow-2xl border border-white">
              <button 
                onClick={() => setStep('role')}
                className="flex items-center gap-2 text-gray-400 hover:text-gray-600 mb-10 font-bold transition-colors"
              >
                <ArrowLeft size={18} /> 返回选择
              </button>
              
              <div className="text-center mb-10">
                <div className="flex items-center justify-center gap-4 text-orange-500 mb-4">
                  <User size={24} />
                  <div className="w-12 h-[2px] bg-orange-100"></div>
                  <Heart size={24} fill="currentColor" />
                  <div className="w-12 h-[2px] bg-orange-100"></div>
                  <User size={24} />
                </div>
                <h3 className="text-2xl font-black text-gray-900">登记家庭信息</h3>
                <p className="text-sm text-gray-400 mt-2">家长与学生深度绑定，共同开启探索</p>
              </div>

              <div className="space-y-6">
                <div className="group">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-6 mb-2 block">学生姓名</label>
                  <div className="bg-gray-50 rounded-[2rem] p-5 border-2 border-transparent focus-within:border-orange-200 transition-all shadow-inner">
                    <input 
                      type="text"
                      value={sName}
                      onChange={(e) => setSName(e.target.value)}
                      placeholder="输入孩子姓名..."
                      className="w-full bg-transparent outline-none font-bold text-gray-800 placeholder:text-gray-300"
                    />
                  </div>
                </div>

                <div className="group">
                  <div className="flex items-center justify-between ml-6 mb-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block">家长姓名</label>
                  </div>
                  <div className="bg-gray-50 rounded-[2rem] p-5 border-2 border-transparent focus-within:border-orange-200 transition-all shadow-inner">
                    <input 
                      type="text"
                      value={pName}
                      onChange={(e) => setPName(e.target.value)}
                      placeholder="输入家长姓名..."
                      className="w-full bg-transparent outline-none font-bold text-gray-800 placeholder:text-gray-300"
                    />
                  </div>
                  <div className="mt-2 ml-6 flex items-start gap-1.5 text-orange-400/70">
                    <Info size={12} className="mt-0.5 shrink-0" />
                    <p className="text-[10px] font-bold leading-tight">
                      多位家长，可用；隔开，如张爸爸；张妈妈
                    </p>
                  </div>
                </div>

                <div className="group">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-6 mb-2 block">登录密码</label>
                  <div className="relative">
                    <div className="bg-gray-50 rounded-[2rem] p-5 border-2 border-transparent focus-within:border-orange-200 transition-all shadow-inner">
                      <input 
                        type={showFamilyPassword ? "text" : "password"}
                        value={familyPassword}
                        onChange={(e) => setFamilyPassword(e.target.value)}
                        placeholder="输入登录密码..."
                        className="w-full bg-transparent outline-none font-bold text-gray-800 placeholder:text-gray-300 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowFamilyPassword(!showFamilyPassword)}
                        className="absolute right-5 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        {showFamilyPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="rememberFamily"
                    checked={rememberFamilyPassword}
                    onChange={(e) => setRememberFamilyPassword(e.target.checked)}
                    className="w-4 h-4 text-orange-600 border-2 border-gray-300 rounded focus:ring-orange-500 focus:ring-2"
                  />
                  <label htmlFor="rememberFamily" className="ml-2 text-sm text-gray-700">
                    记住密码
                  </label>
                </div>

                {showError && (
                  <p className="text-red-400 text-xs font-bold text-center animate-pulse">※ 登录失败：请确认学生姓名和密码正确，或联系老师添加学生信息</p>
                )}

                <div className="flex gap-4 pt-4">
                  <button
                    onClick={() => setStep('role')}
                    className="flex-1 px-6 py-3 border-2 border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                  >
                    返回
                  </button>
                  <button 
                    onClick={handleFamilySubmit}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-xl hover:from-orange-600 hover:to-amber-600 transition-all font-medium shadow-lg"
                  >
                    登录
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      
      <p className="mt-20 text-[10px] text-gray-300 font-bold tracking-[0.5em] uppercase">Multi-Evaluation & AIGC Platform</p>
    </div>
  );
};

export default RoleSelector;
