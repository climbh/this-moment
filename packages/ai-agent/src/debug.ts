
import { generateDailyTheme } from './index.js';
import 'dotenv/config';

async function main() {
  console.log('Starting debug session...');
  try {
    const theme = await generateDailyTheme({
      themeTitles: [],
    });
    console.log('Generated Theme:', JSON.stringify(theme, null, 2));
  } catch (error) {
    console.error('Error generating theme:', error);
  }
}

main();
