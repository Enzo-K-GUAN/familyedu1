
import React, { useState, useEffect } from 'react';
import { UserRole } from './types';
import RoleSelector from './components/RoleSelector';
import DashboardTeacher from './components/DashboardTeacher';
import DashboardFamily from './components/DashboardFamily';
import { LogOut } from 'lucide-react';

const App: React.FC = () => {
  const [role, setRole] = useState<UserRole>(UserRole.NONE);
  const [studentName, setStudentName] = useState<string>('');
  const [parentName, setParentName] = useState<string>('');
  const [initialView, setInitialView] = useState<string>('');

  // 处理URL参数，特别是从教师点评跳转过来的情况
  useEffect(() => {
    const handleUrlParams = () => {
      const urlParams = new URLSearchParams(window.location.search);
      const student = urlParams.get('student');
      const parent = urlParams.get('parent');
      const view = urlParams.get('view');
      const role = urlParams.get('role');
      
      // 处理教师角色
      if (role === 'teacher') {
        setRole(UserRole.TEACHER);
        // 如果有view参数，需要传递给DashboardFamily组件
        if (view) {
          setInitialView(view);
        }
        // 如果有学生参数，设置学生名称和查看权限
        if (student) {
          setStudentName(student);
          // 设置viewing_other_student，确保教师只能查看不能编辑
          localStorage.setItem('viewing_other_student', student);
        }
        // 如果有家长参数，也保存
        if (parent) {
          setParentName(parent);
        }
        return;
      }
      
      // 处理家庭角色
      if (role === 'family') {
        setRole(UserRole.FAMILY);
        // 如果有view参数，需要传递给DashboardFamily组件
        if (view) {
          setInitialView(view);
        }
        // 如果有学生参数，设置学生名称
        if (student) {
          setStudentName(student);
        }
        // 如果有家长参数，也保存
        if (parent) {
          setParentName(parent);
        }
        // 如果没有学生和家长参数，使用默认值
        if (!student && !parent) {
          setStudentName('教师');
          setParentName('教师');
        }
        return;
      }
      
      // 处理学生和家长参数（兼容旧版本）
      if (student && parent) {
        setStudentName(student);
        setParentName(parent);
        setRole(UserRole.FAMILY);
        if (view) {
          setInitialView(view);
        }
      }
    };
    
    // 初始处理
    handleUrlParams();
    
    // 监听popstate事件，处理浏览器前进后退
    window.addEventListener('popstate', handleUrlParams);
    
    return () => {
      window.removeEventListener('popstate', handleUrlParams);
    };
  }, []);

  const handleLogout = () => {
    // 添加退出确认对话框
    if (window.confirm('确定要退出登录吗？')) {
      setRole(UserRole.NONE);
    }
  };

  const registerFamily = (sName: string, pName: string) => {
    try {
      const existingData = JSON.parse(localStorage.getItem('ai_bridge_registered_families') || '[]');
      // 检查是否已存在（简单去重）
      const alreadyExists = existingData.some((f: any) => f.studentName === sName && f.parentName === pName);
      
      if (!alreadyExists) {
        const newData = [
          ...existingData,
          { 
            studentName: sName, 
            parentName: pName, 
            timestamp: new Date().toLocaleString('zh-CN', { hour12: false }),
            id: Date.now().toString()
          }
        ];
        localStorage.setItem('ai_bridge_registered_families', JSON.stringify(newData));
      }
    } catch (e) {
      console.error("Failed to register family:", e);
    }
  };

  if (role === UserRole.NONE) {
    return (
      <RoleSelector 
        onSelect={(selectedRole, sName, pName) => {
          setRole(selectedRole);
          if (selectedRole === UserRole.FAMILY && sName && pName) {
            setStudentName(sName);
            setParentName(pName);
            // 不再自动注册家庭，因为教师已经通过教师面板添加了学生
            // registerFamily(sName, pName);
          }
        }} 
      />
    );
  }

  return (
    <div className="min-h-screen relative">
      <button 
        onClick={handleLogout}
        className="fixed top-4 right-4 z-[60] bg-white/20 backdrop-blur-md p-2 rounded-full text-white/70 hover:text-white transition-colors border border-white/20 sm:top-6 sm:right-6"
        title="返回角色选择"
      >
        <LogOut size={20} />
      </button>

      {role === UserRole.TEACHER ? (
        <DashboardTeacher 
          studentName={studentName || '同学'} 
          parentName={parentName || '家长'} 
          initialView={initialView}
        />
      ) : (
        <DashboardFamily 
          studentName={studentName || '同学'} 
          parentName={parentName || '家长'} 
          initialView={initialView}
        />
      )}
    </div>
  );
};

export default App;
