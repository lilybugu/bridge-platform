// 测试依赖是否已安装
const fs = require('fs');
const path = require('path');

const dropdownMenuPath = path.join(__dirname, 'node_modules', '@radix-ui', 'react-dropdown-menu');

if (fs.existsSync(dropdownMenuPath)) {
  console.log('✅ @radix-ui/react-dropdown-menu 已安装');
  console.log('路径:', dropdownMenuPath);
} else {
  console.log('❌ @radix-ui/react-dropdown-menu 未安装');
  console.log('需要运行: yarn install');
}

