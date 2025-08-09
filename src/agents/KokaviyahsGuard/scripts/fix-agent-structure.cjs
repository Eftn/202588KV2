const fs = require('fs');
const path = require('path');

// Files that need complete restructuring
const filesToFix = [
    'agents/intelligence/DecisionSupportAgent.ts',
    'agents/perception/ContextMapperAgent.ts', 
    'agents/perception/ScoutAgent.ts',
    'agents/perception/UIObserverAgent.ts',
    'agents/perception/VisualAnalyzerAgent.ts'
];

function fixAgentStructure(filePath) {
    console.log(`\nFixing structure of: ${filePath}`);
    
    try {
        let content = fs.readFileSync(filePath, 'utf8');
        const lines = content.split('\n');
        
        // Extract the parts we need to preserve
        const imports = [];
        const classContent = [];
        let inImports = true;
        let foundClass = false;
        let braceCount = 0;
        let classStartLine = -1;
        
        // First pass: collect imports and identify class boundaries
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const trimmed = line.trim();
            
            // Collect imports
            if (inImports) {
                if (trimmed.startsWith('import ') || trimmed.startsWith('export ') || 
                    trimmed.startsWith('from ') || trimmed === '' || 
                    trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
                    imports.push(line);
                } else {
                    inImports = false;
                }
            }
            
            // Find class declaration
            if (!foundClass && (line.includes('export class') || line.includes('class '))) {
                foundClass = true;
                classStartLine = i;
                braceCount = 0;
            }
            
            // Track braces to find class end
            if (foundClass) {
                braceCount += (line.match(/{/g) || []).length;
                braceCount -= (line.match(/}/g) || []).length;
                
                classContent.push(line);
                
                // If we've closed all braces, we've found the end of the class
                if (braceCount === 0 && line.includes('}')) {
                    break;
                }
            }
        }
        
        // For DecisionSupportAgent, we need to handle DecisionMatrix class too
        if (filePath.includes('DecisionSupportAgent')) {
            const decisionMatrixContent = [];
            let inDecisionMatrix = false;
            let dmBraceCount = 0;
            
            for (let i = 0; i < lines.length; i++) {
                const line = lines[i];
                
                if (line.includes('class DecisionMatrix')) {
                    inDecisionMatrix = true;
                    dmBraceCount = 0;
                }
                
                if (inDecisionMatrix) {
                    dmBraceCount += (line.match(/{/g) || []).length;
                    dmBraceCount -= (line.match(/}/g) || []).length;
                    
                    decisionMatrixContent.push(line);
                    
                    if (dmBraceCount === 0 && line.includes('}')) {
                        inDecisionMatrix = false;
                    }
                }
            }
            
            // Reconstruct the file with both classes
            const reconstructed = [
                ...imports.filter(line => line.trim() !== ''),
                '',
                '/**',
                ' * Decision matrix for multi-criteria decision analysis',
                ' */',
                ...decisionMatrixContent,
                '',
                '/**',
                ' * Decision Support Agent implementation',
                ' */',
                ...classContent
            ];
            
            content = reconstructed.join('\n');
        } else {
            // For other files, just reconstruct with imports and class
            const className = path.basename(filePath, '.ts');
            const reconstructed = [
                ...imports.filter(line => line.trim() !== ''),
                '',
                '/**',
                ` * ${className} implementation`,
                ' */',
                ...classContent
            ];
            
            content = reconstructed.join('\n');
        }
        
        // Ensure the file ends with a newline
        if (!content.endsWith('\n')) {
            content += '\n';
        }
        
        fs.writeFileSync(filePath, content);
        console.log(`  ✓ Fixed structure of ${filePath}`);
        return true;
        
    } catch (error) {
        console.error(`  ✗ Error fixing ${filePath}:`, error.message);
        return false;
    }
}

// Main execution
console.log('Fixing agent file structures...\n');

const baseDir = path.join(__dirname, '..');
let fixedCount = 0;

for (const file of filesToFix) {
    const fullPath = path.join(baseDir, file);
    if (fs.existsSync(fullPath)) {
        if (fixAgentStructure(fullPath)) {
            fixedCount++;
        }
    } else {
        console.log(`File not found: ${fullPath}`);
    }
}

console.log(`\nFixed ${fixedCount} files.`);
console.log('\nStructure fix completed!');