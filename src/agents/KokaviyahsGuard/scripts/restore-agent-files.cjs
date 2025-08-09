const fs = require('fs');
const path = require('path');

// Files that need to be restored
const filesToRestore = [
    {
        file: 'agents/intelligence/DecisionSupportAgent.ts',
        className: 'DecisionSupportAgent',
        classDeclaration: 'export class DecisionSupportAgent extends BaseAgent {'
    },
    {
        file: 'agents/perception/ContextMapperAgent.ts',
        className: 'ContextMapperAgent',
        classDeclaration: 'export class ContextMapperAgent extends BaseAgent {'
    },
    {
        file: 'agents/perception/ScoutAgent.ts',
        className: 'ScoutAgent',
        classDeclaration: 'export class ScoutAgent extends BaseAgent {'
    },
    {
        file: 'agents/perception/UIObserverAgent.ts',
        className: 'UIObserverAgent',
        classDeclaration: 'export class UIObserverAgent extends BaseAgent {'
    },
    {
        file: 'agents/perception/VisualAnalyzerAgent.ts',
        className: 'VisualAnalyzerAgent',
        classDeclaration: 'export class VisualAnalyzerAgent extends BaseAgent {'
    }
];

// For DecisionMatrix class
const decisionMatrixDeclaration = 'class DecisionMatrix {';

function restoreFile(fileInfo) {
    const filePath = path.join(__dirname, '..', fileInfo.file);
    console.log(`\nRestoring: ${filePath}`);
    
    try {
        let content = fs.readFileSync(filePath, 'utf8');
        const lines = content.split('\n');
        let fixed = false;
        
        // Special handling for DecisionSupportAgent which has DecisionMatrix class
        if (fileInfo.className === 'DecisionSupportAgent') {
            // Find where DecisionMatrix should be
            for (let i = 0; i < lines.length; i++) {
                if (lines[i].includes('Decision matrix for multi-criteria decision analysis')) {
                    // Insert DecisionMatrix class declaration
                    if (i + 2 < lines.length && !lines[i + 2].includes('class DecisionMatrix')) {
                        lines.splice(i + 2, 0, decisionMatrixDeclaration);
                        fixed = true;
                        console.log(`  - Added DecisionMatrix class declaration at line ${i + 3}`);
                    }
                    break;
                }
            }
        }
        
        // Find where the main class should be declared
        let classInserted = false;
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            
            // Look for the class comment
            if (line.includes(`${fileInfo.className} implementation`) || 
                line.includes(`${fileInfo.className} - `)) {
                // Check if class declaration is missing
                let hasClassDeclaration = false;
                for (let j = i + 1; j < Math.min(i + 5, lines.length); j++) {
                    if (lines[j].includes(fileInfo.classDeclaration)) {
                        hasClassDeclaration = true;
                        break;
                    }
                }
                
                if (!hasClassDeclaration) {
                    // Insert class declaration after the comment block
                    let insertIndex = i + 2; // After the comment closing */
                    if (lines[i + 1].trim() === '*/') {
                        insertIndex = i + 2;
                    }
                    
                    lines.splice(insertIndex, 0, fileInfo.classDeclaration);
                    fixed = true;
                    classInserted = true;
                    console.log(`  - Added class declaration at line ${insertIndex + 1}`);
                }
                break;
            }
        }
        
        // If we couldn't find the comment, look for constructor or properties
        if (!classInserted) {
            for (let i = 0; i < lines.length; i++) {
                const line = lines[i].trim();
                
                // Look for class properties or constructor
                if ((line.startsWith('private ') || line.startsWith('protected ') || 
                     line.startsWith('public ') || line.includes('constructor()')) &&
                    !lines[i - 1].includes('class ')) {
                    
                    // Insert class declaration before the first property/constructor
                    lines.splice(i, 0, fileInfo.classDeclaration);
                    fixed = true;
                    console.log(`  - Added class declaration at line ${i + 1}`);
                    break;
                }
            }
        }
        
        if (fixed) {
            content = lines.join('\n');
            fs.writeFileSync(filePath, content);
            console.log(`  ✓ Restored ${filePath}`);
            return true;
        } else {
            console.log(`  - No restoration needed for ${filePath}`);
        }
        
    } catch (error) {
        console.error(`  ✗ Error restoring ${filePath}:`, error.message);
    }
    
    return false;
}

// Main execution
console.log('Restoring agent class declarations...\n');

let restoredCount = 0;

for (const fileInfo of filesToRestore) {
    if (restoreFile(fileInfo)) {
        restoredCount++;
    }
}

console.log(`\nRestored ${restoredCount} files.`);
console.log('\nRestore script completed!');