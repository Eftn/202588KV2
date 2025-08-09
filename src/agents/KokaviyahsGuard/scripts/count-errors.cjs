const { execSync } = require('child_process');

try {
    const output = execSync('npx tsc --noEmit', { encoding: 'utf8', stdio: 'pipe' });
    console.log('No errors!');
} catch (error) {
    const errorOutput = error.stdout || error.message;
    const errorCount = (errorOutput.match(/error TS/g) || []).length;
    console.log(`Total TypeScript errors: ${errorCount}`);
    
    // Count errors by type
    const errorTypes = {};
    const matches = errorOutput.matchAll(/error (TS\d+):/g);
    for (const match of matches) {
        const errorCode = match[1];
        errorTypes[errorCode] = (errorTypes[errorCode] || 0) + 1;
    }
    
    console.log('\nError breakdown:');
    const sortedErrors = Object.entries(errorTypes).sort((a, b) => b[1] - a[1]);
    for (const [code, count] of sortedErrors.slice(0, 10)) {
        console.log(`  ${code}: ${count} errors`);
    }
}