// 清除智绘鹊桥的所有本地存储数据
function clearStorage() {
  console.log('=== 清除智绘鹊桥存储数据 ===');
  
  // 获取所有相关的键
  const keysToRemove = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.includes('ai_bridge_')) {
      keysToRemove.push(key);
    }
  }
  
  console.log('将要清除的键:', keysToRemove);
  
  // 清除所有相关数据
  keysToRemove.forEach(key => {
    localStorage.removeItem(key);
    console.log(`已清除: ${key}`);
  });
  
  console.log('清理完成');
}

// 运行清理
clearStorage();