// 清除所有学生相关数据的脚本
// 在浏览器控制台中运行此脚本

console.log('开始清除所有学生相关数据...');

// 1. 清除注册的家庭数据
localStorage.removeItem('ai_bridge_registered_families');
console.log('✓ 已清除注册的家庭数据');

// 2. 清除所有学生的自评数据
const allKeys = Object.keys(localStorage);
const studentDataKeys = allKeys.filter(key => 
  key.startsWith('self_ratings_') || 
  key.startsWith('peer_ratings_') || 
  key.startsWith('teacher_ratings_') ||
  key.startsWith('teacher_comments_') ||
  key.startsWith('peer_ratings_from_')
);

studentDataKeys.forEach(key => {
  localStorage.removeItem(key);
  console.log(`✓ 已清除: ${key}`);
});

// 3. 清除教师满意度评分
localStorage.removeItem('ai_bridge_teacher_satisfaction_ratings');
console.log('✓ 已清除教师满意度评分');

// 4. 清除共创记录
localStorage.removeItem('ai_bridge_cocreation_records');
console.log('✓ 已清除共创记录');

// 5. 清除记住的密码
localStorage.removeItem('familyPassword');
localStorage.removeItem('rememberFamilyPassword');
localStorage.removeItem('teacherPassword');
localStorage.removeItem('rememberTeacherPassword');
console.log('✓ 已清除记住的密码');

console.log('所有学生相关数据已清除完成！请刷新页面。');