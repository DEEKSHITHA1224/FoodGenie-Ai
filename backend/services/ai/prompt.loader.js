import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class PromptLoader {
  loadPrompt(filename, variables = {}) {
    try {
      const filePath = path.join(__dirname, '..', '..', 'prompts', filename);
      let content = fs.readFileSync(filePath, 'utf-8');

      // Replace placeholders like {{variableName}}
      Object.keys(variables).forEach(key => {
        const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
        content = content.replace(regex, variables[key]);
      });

      return content;
    } catch (error) {
      console.error(`Error loading prompt ${filename}:`, error);
      throw new Error(`Failed to load prompt template: ${filename}`);
    }
  }
}

export default new PromptLoader();
