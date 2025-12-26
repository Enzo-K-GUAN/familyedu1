import React from 'react';
import { getStudentTaskProgress, calculateOverallProgress } from './utils/taskProgressUtils';

// 简单的测试组件
const TestTaskProgress = () => {
  const studentName = '测试学生';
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
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-4">任务进度测试</h1>
      <div className="bg-white p-6 rounded-lg shadow-md max-w-md">
        <h2 className="text-lg font-semibold mb-4">{studentName} 的任务进度</h2>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-bold text-gray-700">总体进度</span>
          <span className="text-sm font-bold text-gray-900">{overallProgress}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
          <div 
            className="bg-gradient-to-r from-blue-400 to-purple-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${overallProgress}%` }}
          ></div>
        </div>
        
        <div className="space-y-2">
          {Object.entries(taskProgress).map(([key, value]) => (
            <div key={key} className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${taskColors[key as keyof typeof taskColors]}`}></div>
              <span className="text-sm text-gray-600">{taskLabels[key as keyof typeof taskLabels]}:</span>
              <span className="text-sm font-bold text-gray-800">{value}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TestTaskProgress;