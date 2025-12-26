// 临时清除脚本 - 在浏览器控制台中运行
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

console.log(`✓ 总共清除了 ${studentDataKeys.length + 1} 项数据`);
console.log('✓ 所有学生相关数据已清除完成！');