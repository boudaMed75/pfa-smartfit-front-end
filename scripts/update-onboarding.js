const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '../app/onboarding');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

let updatedFiles = 0;

for (const file of files) {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf-8');
  let originalContent = content;

  // 1. Add Colors import if missing
  if (!content.includes('Colors') && content.includes("import { Fonts } from '@/constants/theme';")) {
    content = content.replace("import { Fonts } from '@/constants/theme';", "import { Fonts, Colors } from '@/constants/theme';");
  } else if (!content.includes('Colors') && content.includes("import { Fonts, Colors } from '@/constants/theme';") === false) {
    content = content.replace(/(import .* from 'react-native';)/, "$1\nimport { Colors } from '@/constants/theme';");
  }

  // 2. Add Reanimated import if missing
  if (!content.includes('react-native-reanimated')) {
    content = content.replace(/(import .* from 'react-native';)/, "$1\nimport Animated, { FadeInDown } from 'react-native-reanimated';");
  }

  // 3. Update Colors in styles
  content = content.replace(/(progressBarFill:\s*\{[^}]*?backgroundColor:\s*)['"]#FFFFFF['"]/g, '$1Colors.dark.primary');
  content = content.replace(/(continueButton:\s*\{[^}]*?backgroundColor:\s*)['"]#FFFFFF['"]/g, '$1Colors.dark.primary');

  // 4. Update View to Animated.View using indentation matching
  const contentRegex = /^(\s*)<View style=\{styles\.content\}>/m;
  const match = content.match(contentRegex);
  
  if (match && !content.includes('<Animated.View entering={FadeInDown')) {
    const indent = match[1];
    // Replace opening tag
    content = content.replace(contentRegex, `${indent}<Animated.View entering={FadeInDown.delay(200).springify().damping(12)} style={styles.content}>`);
    
    // Split and find the exact matching closing tag by indentation
    const searchString = `${indent}<Animated.View entering={FadeInDown.delay(200).springify().damping(12)} style={styles.content}>`;
    const parts = content.split(searchString);
    
    if (parts.length === 2) {
      const closingTagRegex = new RegExp(`^${indent}<\\/View>`, 'm');
      parts[1] = parts[1].replace(closingTagRegex, `${indent}</Animated.View>`);
      content = parts.join(searchString);
    }
  }

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf-8');
    updatedFiles++;
    console.log(`Updated ${file}`);
  }
}

console.log(`\nSuccessfully updated ${updatedFiles} files.`);
