const fs = require('fs');
const path = require('path');

// Files that need fixing based on TypeScript errors
const filesToFix = [
    'agents/intelligence/DecisionSupportAgent.ts',
    'agents/perception/ContextMapperAgent.ts',
    'agents/perception/ScoutAgent.ts',
    'agents/perception/UIObserverAgent.ts',
    'agents/perception/VisualAnalyzerAgent.ts'
];

function fixOrphanedCode(filePath) {
    console.log(`\nFixing orphaned code in: ${filePath}`);
    
    try {
        let content = fs.readFileSync(filePath, 'utf8');
        const lines = content.split('\n');
        let fixed = false;
        let inClass = false;
        let braceCount = 0;
        let lastValidMethodEnd = -1;
        let orphanedCodeStart = -1;
        
        // First pass: identify class boundaries and orphaned code
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const trimmed = line.trim();
            
            // Track if we're inside a class
            if (trimmed.includes('export class') || trimmed.includes('class ')) {
                inClass = true;
                braceCount = 0;
            }
            
            // Count braces
            braceCount += (line.match(/{/g) || []).length;
            braceCount -= (line.match(/}/g) || []).length;
            
            // If we're in a class and at the top level (braceCount = 1)
            if (inClass && braceCount === 1) {
                // Check for orphaned code patterns
                if (orphanedCodeStart === -1) {
                    // Look for code that's not a valid method/property declaration
                    if (trimmed && 
                        !trimmed.startsWith('//') &&
                        !trimmed.startsWith('/*') &&
                        !trimmed.startsWith('*') &&
                        !trimmed.startsWith('protected') &&
                        !trimmed.startsWith('private') &&
                        !trimmed.startsWith('public') &&
                        !trimmed.startsWith('static') &&
                        !trimmed.startsWith('async') &&
                        !trimmed.startsWith('constructor') &&
                        !trimmed.startsWith('get ') &&
                        !trimmed.startsWith('set ') &&
                        !trimmed.match(/^\w+\s*[:=]/) && // property declaration
                        !trimmed.startsWith('}')) {
                        
                        // This looks like orphaned code
                        console.log(`  - Found potential orphaned code at line ${i + 1}: ${trimmed.substring(0, 50)}...`);
                        orphanedCodeStart = i;
                    }
                }
            }
            
            // If we found orphaned code, look for the end
            if (orphanedCodeStart !== -1 && braceCount === 1) {
                // Check if we've reached a valid method declaration or class end
                if (trimmed.startsWith('protected') || 
                    trimmed.startsWith('private') || 
                    trimmed.startsWith('public') ||
                    trimmed.startsWith('static') ||
                    trimmed.startsWith('constructor') ||
                    (trimmed === '}' && i === lines.length - 1)) {
                    
                    // Remove the orphaned code
                    console.log(`  - Removing orphaned code from line ${orphanedCodeStart + 1} to ${i}`);
                    for (let j = orphanedCodeStart; j < i; j++) {
                        lines[j] = '';
                    }
                    fixed = true;
                    orphanedCodeStart = -1;
                }
            }
            
            // Reset if we exit the class
            if (inClass && braceCount === 0) {
                inClass = false;
                if (orphanedCodeStart !== -1) {
                    // Remove remaining orphaned code
                    for (let j = orphanedCodeStart; j < i; j++) {
                        lines[j] = '';
                    }
                    fixed = true;
                    orphanedCodeStart = -1;
                }
            }
        }
        
        // Second pass: clean up empty comment blocks
        for (let i = 0; i < lines.length - 2; i++) {
            if (lines[i].trim() === '/**' && 
                lines[i + 1].trim().startsWith('*') && 
                lines[i + 2].trim() === '*/' &&
                (i + 3 >= lines.length || lines[i + 3].trim() === '')) {
                
                // Check if there's no method following this comment
                let hasMethod = false;
                for (let j = i + 3; j < Math.min(i + 10, lines.length); j++) {
                    const nextLine = lines[j].trim();
                    if (nextLine && !nextLine.startsWith('//')) {
                        if (nextLine.startsWith('protected') || 
                            nextLine.startsWith('private') || 
                            nextLine.startsWith('public') ||
                            nextLine.startsWith('static') ||
                            nextLine.startsWith('async') ||
                            nextLine.startsWith('constructor')) {
                            hasMethod = true;
                            break;
                        }
                        break;
                    }
                }
                
                if (!hasMethod) {
                    console.log(`  - Removing orphaned comment block at line ${i + 1}`);
                    lines[i] = '';
                    lines[i + 1] = '';
                    lines[i + 2] = '';
                    fixed = true;
                }
            }
        }
        
        if (fixed) {
            // Clean up multiple empty lines
            content = lines.join('\n');
            content = content.replace(/\n\n\n+/g, '\n\n');
            
            // Write the fixed content
            fs.writeFileSync(filePath, content);
            console.log(`  ✓ Fixed ${filePath}`);
            return true;
        } else {
            console.log(`  - No orphaned code found in ${filePath}`);
        }
        
    } catch (error) {
        console.error(`  ✗ Error fixing ${filePath}:`, error.message);
    }
    
    return false;
}

// Main execution
console.log('Fixing orphaned code in agent files...\n');

const baseDir = path.join(__dirname, '..');
let fixedCount = 0;

for (const file of filesToFix) {
    const fullPath = path.join(baseDir, file);
    if (fs.existsSync(fullPath)) {
        if (fixOrphanedCode(fullPath)) {
            fixedCount++;
        }
    } else {
        console.log(`File not found: ${fullPath}`);
    }
}

console.log(`\nFixed ${fixedCount} files.`);
console.log('\nOrphaned code fix completed!');