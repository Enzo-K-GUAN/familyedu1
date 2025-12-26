// 获取或初始化学生任务进度
export const getStudentTaskProgress = (studentName: string) => {
  const savedProgress = localStorage.getItem(`task_progress_${studentName}`);
  if (savedProgress) {
    return JSON.parse(savedProgress);
  }
  
  // 如果没有保存的进度，返回默认进度
  const defaultProgress = {
    storyCreation: Math.floor(Math.random() * 101),
    characterDesign: Math.floor(Math.random() * 101),
    sceneDesign: Math.floor(Math.random() * 101),
    dialogueCreation: Math.floor(Math.random() * 101),
    storyboard: Math.floor(Math.random() * 101),
    finalAnimation: Math.floor(Math.random() * 101),
    sharing: Math.floor(Math.random() * 101)
  };
  
  // 保存默认进度
  localStorage.setItem(`task_progress_${studentName}`, JSON.stringify(defaultProgress));
  return defaultProgress;
};

// 计算总体进度百分比
export const calculateOverallProgress = (progress: any) => {
  const tasks = [
    progress.storyCreation,
    progress.characterDesign,
    progress.sceneDesign,
    progress.dialogueCreation,
    progress.storyboard,
    progress.finalAnimation,
    progress.sharing
  ];
  return Math.round(tasks.reduce((sum: number, val: number) => sum + val, 0) / tasks.length);
};