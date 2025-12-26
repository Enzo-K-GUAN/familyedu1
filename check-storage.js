// 检查 localStorage 中的注册家庭数据
function checkStorage() {
  console.log('=== 检查智绘鹊桥存储数据 ===');
  
  // 检查注册家庭数据
  const families = JSON.parse(localStorage.getItem('ai_bridge_registered_families') || '[]');
  console.log('注册家庭数量:', families.length);
  console.log('注册家庭详情:', families);
  
  // 检查共创记录
  const records = JSON.parse(localStorage.getItem('ai_bridge_cocreation_records') || '[]');
  console.log('共创记录数量:', records.length);
  console.log('共创记录详情:', records);
  
  // 检查评分数据
  console.log('\n=== 评分数据 ===');
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && (key.includes('ratings_') || key.includes('_ratings'))) {
      const value = localStorage.getItem(key);
      console.log(`${key}:`, JSON.parse(value));
    }
  }
  
  // 检查满意度评分
  const satisfactionRatings = JSON.parse(localStorage.getItem('ai_bridge_teacher_satisfaction_ratings') || '{}');
  console.log('\n满意度评分:', satisfactionRatings);
  
  return { families, records, satisfactionRatings };
}

// 运行检查
checkStorage();